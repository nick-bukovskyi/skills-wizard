import type { RunLog } from "./runs.schema";

export interface Run {
  dir: string;
  log: RunLog;
}
