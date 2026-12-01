import type { LastRun } from "../../shared/contracts/run.types";
import type { Homes } from "../locations/homes";
import { readLastRun } from "./run-log";

export async function readLastRunSummary(
  homes: Homes,
): Promise<LastRun | null> {
  const lastRun = await readLastRun(homes);

  if (!lastRun) {
    return null;
  }

  const { kind, startedAt, entries } = lastRun.log;
  const finished = entries.filter((entry) => entry.status === "done");
  const added = finished.filter((entry) => entry.before === null).length;

  return {
    kind,
    startedAt,
    added,
    replaced: finished.length - added,
    dir: lastRun.dir,
  };
}
