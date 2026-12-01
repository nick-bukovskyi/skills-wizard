import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { cp, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { z } from "zod";

import { renameCopy } from "./copy-rename";
import type { Homes } from "./locations";
import { mergeManagedBlock } from "./managed-block";
import type { InstallAction, InstallPlan } from "./plan";

const runEntrySchema = z.object({
  target: z.string(),
  before: z.string().nullable(),
  status: z.enum(["started", "done"]),
});
export type RunEntry = z.infer<typeof runEntrySchema>;

const runLogSchema = z.object({
  kind: z.enum(["install", "restore"]),
  startedAt: z.string(),
  entries: z.array(runEntrySchema),
  error: z.string().nullable(),
});
type RunLog = z.infer<typeof runLogSchema>;

export interface RunResult {
  runDir: string;
  entries: RunEntry[];
  error: string | null;
}

interface Run {
  dir: string;
  log: RunLog;
}

const BACKUPS_DIR = "backups";
const LAST_RUN_FILE = "last-run";
const LOG_FILE = "log.json";
const INSTALLED_FILE = "installed.json";

export async function applyPlan(
  plan: InstallPlan,
  homes: Homes,
  now: Date,
): Promise<RunResult> {
  const run = await startRun(homes, "install", now);
  const stamp = `skills-wizard version ${plan.version}, built ${plan.buildDate}`;

  try {
    for (const action of plan.actions) {
      if (action.kind !== "keep") {
        await recordChange(run, action.target, () =>
          writeAction(action, stamp),
        );
      }
    }
  } catch (error) {
    return finishRun(run, error);
  }

  await writeFile(
    path.join(homes.wizard, INSTALLED_FILE),
    JSON.stringify(
      {
        version: plan.version,
        buildDate: plan.buildDate,
        installedAt: now.toISOString(),
        runDir: run.dir,
        items: plan.actions.map(({ itemId, tool, kind, target }) => ({
          itemId,
          tool,
          kind,
          target,
        })),
      },
      null,
      2,
    ),
  );

  return finishRun(run, null);
}

export async function restoreLastRun(
  homes: Homes,
  now: Date,
): Promise<RunResult> {
  const lastRun = await readLastRun(homes);

  if (!lastRun) {
    throw new Error("There is no previous run to restore");
  }

  const run = await startRun(homes, "restore", now);
  const skipped: string[] = [];

  for (const entry of [...lastRun.log.entries].reverse()) {
    try {
      await recordChange(run, entry.target, async () => {
        const { before } = entry;

        if (before === null) {
          await rm(entry.target, { recursive: true, force: true });
        } else {
          await writeStaged(entry.target, (staged) =>
            cp(before, staged, { recursive: true }),
          );
        }
      });
    } catch (error) {
      skipped.push(`${entry.target} (${errorMessage(error)})`);
    }
  }

  return finishRun(
    run,
    skipped.length > 0
      ? new Error(
          `These items could not be restored and were skipped: ${skipped.join("; ")}`,
        )
      : null,
  );
}

export async function hasRestorableRun(homes: Homes): Promise<boolean> {
  return (await readLastRun(homes)) !== null;
}

async function writeAction(
  action: InstallAction,
  stamp: string,
): Promise<void> {
  switch (action.kind) {
    case "create":
    case "replace":
      await writeStaged(action.target, (staged) =>
        cp(action.source, staged, { recursive: true }),
      );
      return;
    case "copy":
      await writeStaged(action.target, async (staged) => {
        await cp(action.source, staged, { recursive: true });
        await renameCopy(
          action.type,
          action.tool,
          staged,
          action.itemId,
          action.copyName,
        );
      });
      return;
    case "merge": {
      const merged = mergeManagedBlock(
        await readFile(action.target, "utf8"),
        await readFile(action.source, "utf8"),
        stamp,
      );

      await writeStaged(action.target, (staged) => writeFile(staged, merged));
      return;
    }
    case "keep":
      return;
  }
}

async function startRun(
  homes: Homes,
  kind: RunLog["kind"],
  now: Date,
): Promise<Run> {
  const name = `${now.toISOString().replace(/[:.]/g, "-")}-${randomBytes(3).toString("hex")}`;
  const run: Run = {
    dir: path.join(homes.wizard, BACKUPS_DIR, name),
    log: { kind, startedAt: now.toISOString(), entries: [], error: null },
  };

  await mkdir(path.join(run.dir, "files"), { recursive: true });
  await saveLog(run);
  await writeFile(path.join(homes.wizard, LAST_RUN_FILE), run.dir);

  return run;
}

async function recordChange(
  run: Run,
  target: string,
  change: () => Promise<void>,
): Promise<void> {
  const backup = path.join(
    run.dir,
    "files",
    `${run.log.entries.length}-${path.basename(target)}`,
  );
  const entry: RunEntry = {
    target,
    before: existsSync(target) ? backup : null,
    status: "started",
  };

  if (entry.before !== null) {
    await cp(target, entry.before, { recursive: true });
  }

  run.log.entries.push(entry);
  await saveLog(run);

  await change();

  entry.status = "done";
  await saveLog(run);
}

async function finishRun(run: Run, error: unknown): Promise<RunResult> {
  if (error !== null) {
    run.log.error = errorMessage(error);
    await saveLog(run);
  }

  return { runDir: run.dir, entries: run.log.entries, error: run.log.error };
}

async function writeStaged(
  target: string,
  build: (staged: string) => Promise<void>,
): Promise<void> {
  const staged = `${target}.skills-wizard-tmp`;

  await rm(staged, { recursive: true, force: true });
  await mkdir(path.dirname(target), { recursive: true });

  try {
    await build(staged);
  } catch (error) {
    await rm(staged, { recursive: true, force: true });
    throw error;
  }

  await rm(target, { recursive: true, force: true });
  await rename(staged, target);
}

async function readLastRun(homes: Homes): Promise<Run | null> {
  const pointer = path.join(homes.wizard, LAST_RUN_FILE);

  if (!existsSync(pointer)) {
    return null;
  }

  const dir = (await readFile(pointer, "utf8")).trim();
  const log = runLogSchema.parse(
    JSON.parse(await readFile(path.join(dir, LOG_FILE), "utf8")),
  );

  return { dir, log };
}

function saveLog(run: Run): Promise<void> {
  return writeFile(
    path.join(run.dir, LOG_FILE),
    JSON.stringify(run.log, null, 2),
  );
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
