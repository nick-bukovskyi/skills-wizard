import type { Tool } from "../../../../shared/catalog/catalog.schema";
import type {
  InstallAction,
  InstallPlan,
} from "../../../../shared/contracts/plan.types";
import type {
  InstallResult,
  LastRun,
  RestoreResult,
} from "../../../../shared/contracts/run.types";

export type DoneOutcome =
  | { kind: "install"; result: InstallResult; plan: InstallPlan }
  | { kind: "restore"; result: RestoreResult; undone: LastRun | null };

export type DoneTone = "success" | "failure" | "warning";

export interface DoneCount {
  label: string;
  value: number;
  tone: "red" | "amber" | null;
}

export interface ToolCounts {
  tool: Tool;
  counts: DoneCount[];
}

export interface FileResult {
  key: string;
  name: string;
  tool: Tool;
  target: string;
  status: "done" | "failed" | "not-attempted" | "skipped";
  note: string | null;
  action: InstallAction | null;
}
