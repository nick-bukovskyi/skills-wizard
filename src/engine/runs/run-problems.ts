import type { Tool } from "../../shared/catalog/catalog.schema";
import type {
  FailureReason,
  RunProblem,
} from "../../shared/contracts/run.types";

export function problemOf(
  target: string,
  tool: Tool,
  error: unknown,
): RunProblem {
  return {
    target,
    tool,
    reason: failureReason(error),
    message: errorMessage(error),
  };
}

function failureReason(error: unknown): FailureReason {
  const code = error instanceof Error && "code" in error ? error.code : null;

  switch (code) {
    case "ENOSPC":
      return "disk-full";
    case "EACCES":
    case "EPERM":
    case "EROFS":
      return "no-permission";
    case "EBUSY":
      return "in-use";
    case "ENOENT":
      return "missing";
    default:
      return "unknown";
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
