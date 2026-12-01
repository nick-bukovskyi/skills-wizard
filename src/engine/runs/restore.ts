import { cp, rm } from "node:fs/promises";

import type {
  RestoreResult,
  RunProblem,
} from "../../shared/contracts/run.types";
import type { Homes } from "../locations/homes";
import { toolForTarget } from "../locations/target-paths";
import { writeStaged } from "../staged-write";
import { readLastRun } from "./run-log";
import { problemOf } from "./run-problems";
import { finishRun, recordChange, startRun } from "./run-recorder";

export async function restoreLastRun(
  homes: Homes,
  now: Date,
): Promise<RestoreResult> {
  const lastRun = await readLastRun(homes);

  if (!lastRun) {
    throw new Error("There is no previous run to restore");
  }

  const run = await startRun(homes, "restore", now);
  const skipped: RunProblem[] = [];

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
      skipped.push(
        problemOf(entry.target, toolForTarget(entry.target, homes), error),
      );
    }
  }

  const error =
    skipped.length > 0
      ? `These items could not be restored and were skipped: ${skipped
          .map((problem) => `${problem.target} (${problem.message})`)
          .join("; ")}`
      : null;

  return { ...(await finishRun(run, homes, error)), kind: "restore", skipped };
}
