import "./ActionPill.css";
import type { InstallAction } from "../../../shared/contracts/plan.types";
import { copyName } from "./copy-name";

interface ActionPillProps {
  action: InstallAction;
}

export function ActionPill({ action }: ActionPillProps) {
  switch (action.kind) {
    case "create":
      return (
        <span className="action-pill" data-kind="create">
          New
        </span>
      );
    case "replace":
      return (
        <span className="action-pill" data-kind="replace">
          Replace
        </span>
      );
    case "merge":
      return (
        <span className="action-pill" data-kind="merge">
          Merge
        </span>
      );
    case "keep":
      return (
        <span className="action-pill" data-kind="keep">
          Keep
        </span>
      );
    case "copy":
      return (
        <span className="action-pill" data-kind="copy">
          Copy as {copyName(action)}
        </span>
      );
  }
}
