import type {
  Conflict,
  InstallPlan,
} from "../../../shared/contracts/plan.types";
import type { DoneOutcome } from "../steps/done/done.types";
import type { IconName } from "../ui/Icon";

export type Screen =
  | { name: "loading" }
  | { name: "load-error"; message: string }
  | { name: "tools" }
  | { name: "items" }
  | { name: "files"; conflicts: Conflict[] }
  | {
      name: "review";
      plan: InstallPlan;
      conflicts: Conflict[];
      installError: string | null;
    }
  | { name: "installing"; plan: InstallPlan; conflicts: Conflict[] }
  | { name: "done"; outcome: DoneOutcome; conflicts: Conflict[] | null };

export interface SidebarStep {
  name: string;
  icon: IconName;
  status: string | null;
  isWarning: boolean;
  isComplete: boolean;
  isNavigable: boolean;
}
