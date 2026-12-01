import type { InstallAction } from "../../../shared/contracts/plan.types";
import { fileName } from "../format/paths";

export function copyName(action: Extract<InstallAction, { kind: "copy" }>) {
  return action.type === "rules" ? fileName(action.target) : action.copyName;
}
