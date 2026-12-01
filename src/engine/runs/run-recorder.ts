import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { cp, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import type { FinishedRun, RunEntry } from "../../shared/contracts/run.types";
import type { Homes } from "../locations/homes";
import { toolForTarget } from "../locations/target-paths";
import { saveLog } from "./run-log";
import { LAST_RUN_FILE } from "./runs.constants";
import type { RunLog } from "./runs.schema";
import type { Run } from "./runs.types";

const BACKUPS_DIR = "backups";

export async function startRun(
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

export async function recordChange(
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

export async function finishRun(
  run: Run,
  homes: Homes,
  error: string | null,
): Promise<FinishedRun> {
  if (error !== null) {
    run.log.error = error;
    await saveLog(run);
  }

  return {
    runDir: run.dir,
    startedAt: run.log.startedAt,
    entries: run.log.entries.map((entry) => ({
      ...entry,
      tool: toolForTarget(entry.target, homes),
    })),
    error: run.log.error,
  };
}
