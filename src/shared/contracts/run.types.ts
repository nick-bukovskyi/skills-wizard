import type { Tool } from "../catalog/catalog.schema";

export type RunKind = "install" | "restore";

export interface RunEntry {
  target: string;
  before: string | null;
  status: "started" | "done";
}

export type FailureReason =
  "disk-full" | "no-permission" | "in-use" | "missing" | "unknown";

export interface RunProblem {
  target: string;
  tool: Tool;
  reason: FailureReason;
  message: string;
}

export interface ResultEntry extends RunEntry {
  tool: Tool;
}

export interface FinishedRun {
  runDir: string;
  startedAt: string;
  entries: ResultEntry[];
  error: string | null;
}

export interface InstallResult extends FinishedRun {
  kind: "install";
  failed: RunProblem | null;
}

export interface RestoreResult extends FinishedRun {
  kind: "restore";
  skipped: RunProblem[];
}

export interface InstallProgress {
  done: number;
  total: number;
  current: { itemId: string; tool: Tool } | null;
}

export interface LastRun {
  kind: RunKind;
  startedAt: string;
  added: number;
  replaced: number;
  dir: string;
}
