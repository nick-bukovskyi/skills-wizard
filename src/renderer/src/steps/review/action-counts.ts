import type { InstallAction } from "../../../../shared/contracts/plan.types";

export function countKinds(actions: readonly InstallAction[]) {
  const count = (kind: InstallAction["kind"]) =>
    actions.filter((action) => action.kind === kind).length;

  return {
    create: count("create"),
    replace: count("replace"),
    merge: count("merge"),
    copy: count("copy"),
    keep: count("keep"),
  };
}
