import { cp, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type {
  InstallAction,
  InstallPlan,
} from "../../shared/contracts/plan.types";
import type {
  InstallProgress,
  InstallResult,
} from "../../shared/contracts/run.types";
import type { Homes } from "../locations/homes";
import { problemOf } from "../runs/run-problems";
import { finishRun, recordChange, startRun } from "../runs/run-recorder";
import { writeStaged } from "../staged-write";
import { renameCopy } from "./copy-rename";
import { mergeManagedBlock } from "./managed-block";

const INSTALLED_FILE = "installed.json";

export async function applyPlan(
  plan: InstallPlan,
  homes: Homes,
  now: Date,
  onProgress: (progress: InstallProgress) => void,
): Promise<InstallResult> {
  const run = await startRun(homes, "install", now);
  const stamp = `skills-wizard version ${plan.version}, built ${plan.buildDate}`;
  const writes = plan.actions.filter((action) => action.kind !== "keep");

  for (const [index, action] of writes.entries()) {
    onProgress({
      done: index,
      total: writes.length,
      current: { itemId: action.itemId, tool: action.tool },
    });

    try {
      await recordChange(run, action.target, () => writeAction(action, stamp));
    } catch (error) {
      const failed = problemOf(action.target, action.tool, error);

      return {
        ...(await finishRun(run, homes, failed.message)),
        kind: "install",
        failed,
      };
    }
  }

  onProgress({ done: writes.length, total: writes.length, current: null });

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

  return {
    ...(await finishRun(run, homes, null)),
    kind: "install",
    failed: null,
  };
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
