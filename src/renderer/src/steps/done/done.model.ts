import { tools } from "../../../../shared/catalog/catalog.constants";
import type { Tool } from "../../../../shared/catalog/catalog.schema";
import type {
  InstallAction,
  InstallPlan,
} from "../../../../shared/contracts/plan.types";
import type {
  InstallResult,
  RestoreResult,
  RunProblem,
} from "../../../../shared/contracts/run.types";
import { copyName } from "../../components/copy-name";
import { fileName } from "../../format/paths";
import { REASON_TEXT } from "./done.constants";
import type { DoneCount, DoneTone, FileResult, ToolCounts } from "./done.types";

interface DoneModel {
  tone: DoneTone;
  tools: Tool[];
  toolCounts: ToolCounts[];
  files: FileResult[];
  doneCount: number;
  totalCount: number;
}

export function installModel(
  result: InstallResult,
  plan: InstallPlan,
): DoneModel {
  const writes = plan.actions.filter((action) => action.kind !== "keep");
  const doneTargets = new Set(
    result.entries
      .filter((entry) => entry.status === "done")
      .map((entry) => entry.target),
  );
  const files = writes.map((action): FileResult => {
    const status = installStatus(action, doneTargets, result.failed);

    return {
      key: `${action.tool}:${action.target}`,
      name: action.kind === "copy" ? copyName(action) : action.itemId,
      tool: action.tool,
      target: action.target,
      status,
      note: installNote(status, result.failed),
      action,
    };
  });
  const usedTools = tools.filter((tool) =>
    writes.some((action) => action.tool === tool),
  );

  return {
    tone: result.failed ? "failure" : "success",
    tools: usedTools,
    toolCounts: usedTools.map((tool) => {
      const toolFiles = files.filter((file) => file.tool === tool);

      if (result.failed) {
        return {
          tool,
          counts: [
            plain("Done", countStatus(toolFiles, "done")),
            {
              label: "Failed",
              value: countStatus(toolFiles, "failed"),
              tone: "red",
            },
            plain("Not attempted", countStatus(toolFiles, "not-attempted")),
          ],
        };
      }

      return {
        tool,
        counts: [
          plain("Added", countKind(toolFiles, "create")),
          plain("Replaced", countKind(toolFiles, "replace")),
          plain("Merged", countKind(toolFiles, "merge")),
          plain("Copies", countKind(toolFiles, "copy")),
        ],
      };
    }),
    files,
    doneCount: countStatus(files, "done"),
    totalCount: files.length,
  };
}

export function restoreModel(result: RestoreResult): DoneModel {
  const files = [
    ...result.skipped.map((problem): FileResult => ({
      key: `skipped:${problem.target}`,
      name: fileName(problem.target),
      tool: problem.tool,
      target: problem.target,
      status: "skipped",
      note: `Skipped: ${REASON_TEXT[problem.reason].short.toLowerCase()}`,
      action: null,
    })),
    ...result.entries
      .filter((entry) => entry.status === "done")
      .map((entry): FileResult => ({
        key: `done:${entry.target}`,
        name: fileName(entry.target),
        tool: entry.tool,
        target: entry.target,
        status: "done",
        note: null,
        action: null,
      })),
  ];
  const usedTools = tools.filter((tool) =>
    files.some((file) => file.tool === tool),
  );

  return {
    tone: result.skipped.length > 0 ? "warning" : "success",
    tools: usedTools,
    toolCounts: usedTools.map((tool) => {
      const toolFiles = files.filter((file) => file.tool === tool);

      return {
        tool,
        counts: [
          plain("Restored", countStatus(toolFiles, "done")),
          {
            label: "Skipped",
            value: countStatus(toolFiles, "skipped"),
            tone: "amber",
          },
        ],
      };
    }),
    files,
    doneCount: countStatus(files, "done"),
    totalCount: files.length,
  };
}

function installStatus(
  action: InstallAction,
  doneTargets: ReadonlySet<string>,
  failed: RunProblem | null,
): FileResult["status"] {
  if (doneTargets.has(action.target)) {
    return "done";
  }

  return failed?.target === action.target ? "failed" : "not-attempted";
}

function installNote(
  status: FileResult["status"],
  failed: RunProblem | null,
): string | null {
  if (status === "failed" && failed) {
    return REASON_TEXT[failed.reason].short;
  }

  return status === "not-attempted" ? "Not attempted" : null;
}

function plain(label: string, value: number): DoneCount {
  return { label, value, tone: null };
}

function countStatus(
  files: readonly FileResult[],
  status: FileResult["status"],
) {
  return files.filter((file) => file.status === status).length;
}

function countKind(files: readonly FileResult[], kind: InstallAction["kind"]) {
  return files.filter((file) => file.action?.kind === kind).length;
}
