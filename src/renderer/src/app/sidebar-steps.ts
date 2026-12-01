import type { Tool } from "../../../shared/catalog/catalog.schema";
import type {
  Conflict,
  InstallPlan,
} from "../../../shared/contracts/plan.types";
import type { WizardState } from "../../../shared/ipc/ipc.types";
import {
  existingTargets,
  installableItems,
} from "../../../shared/selection/selection";
import { TOOL_NAMES } from "../components/tool-names";
import { plural } from "../format/text";
import { STEP_INDEX } from "./app.constants";
import type { Screen, SidebarStep } from "./app.types";

interface SidebarInput {
  screen: Screen;
  wizardState: WizardState | null;
  selection: string[];
  targets: Tool[];
}

export function sidebarSteps({
  screen,
  wizardState,
  selection,
  targets,
}: SidebarInput): SidebarStep[] {
  const currentIndex = STEP_INDEX[screen.name];
  const installableCount = wizardState
    ? installableItems(wizardState.catalog, selection, targets).length
    : 0;
  const foundCount = wizardState
    ? existingTargets(
        wizardState.catalog,
        selection,
        targets,
        wizardState.installed,
      ).length
    : 0;
  const existingCount = conflictsOf(screen)?.length ?? foundCount;
  const isInstallFlow = !(
    screen.name === "done" && screen.outcome.kind === "restore"
  );
  const isNavigationOpen = currentIndex >= 1 && currentIndex <= 3;
  const reviewedPlan = planOf(screen);

  return [
    {
      name: "Tools",
      icon: "tools",
      status: toolsStatus(currentIndex, targets),
      isWarning: targets.length === 0,
      isComplete: currentIndex > 0 && isInstallFlow,
      isNavigable: isNavigationOpen,
    },
    {
      name: "Items",
      icon: "items",
      status: currentIndex >= 1 ? `${installableCount} selected` : null,
      isWarning: currentIndex === 1 && installableCount === 0,
      isComplete: currentIndex > 1 && isInstallFlow,
      isNavigable: isNavigationOpen && currentIndex > 1,
    },
    {
      name: "Existing files",
      icon: "files",
      status: existingStatus(currentIndex, existingCount),
      isWarning: false,
      isComplete: currentIndex > 2 && existingCount > 0 && isInstallFlow,
      isNavigable: screen.name === "review" && screen.conflicts.length > 0,
    },
    {
      name: "Review",
      icon: "review",
      status:
        reviewedPlan &&
        plural(
          reviewedPlan.actions.filter((action) => action.kind !== "keep")
            .length,
          "change",
        ),
      isWarning: false,
      isComplete: currentIndex > 3 && isInstallFlow,
      isNavigable: false,
    },
    {
      name: "Done",
      icon: "done",
      status: doneStatus(screen),
      isWarning: isDoneWarning(screen),
      isComplete: false,
      isNavigable: false,
    },
  ];
}

function toolsStatus(currentIndex: number, targets: Tool[]): string | null {
  if (currentIndex < 0) {
    return null;
  }

  return targets.length > 0
    ? targets.map((tool) => TOOL_NAMES[tool]).join(", ")
    : "None picked";
}

function conflictsOf(screen: Screen): Conflict[] | null {
  switch (screen.name) {
    case "files":
    case "review":
    case "installing":
    case "done":
      return screen.conflicts;
    default:
      return null;
  }
}

function planOf(screen: Screen): InstallPlan | null {
  switch (screen.name) {
    case "review":
    case "installing":
      return screen.plan;
    case "done":
      return screen.outcome.kind === "install" ? screen.outcome.plan : null;
    default:
      return null;
  }
}

function existingStatus(
  currentIndex: number,
  existingCount: number,
): string | null {
  if (currentIndex < 1) {
    return null;
  }

  if (existingCount === 0) {
    return currentIndex >= 3 ? "None found, skipped" : "None found";
  }

  return currentIndex === 1
    ? `${existingCount} found`
    : plural(existingCount, "file");
}

function doneStatus(screen: Screen): string | null {
  if (screen.name === "installing") {
    return "Installing…";
  }

  if (screen.name !== "done") {
    return null;
  }

  const { outcome } = screen;

  if (outcome.kind === "install") {
    return outcome.result.failed ? "Stopped" : "Installed";
  }

  return outcome.result.skipped.length > 0
    ? "Restored, some skipped"
    : "Restored";
}

function isDoneWarning(screen: Screen): boolean {
  if (screen.name !== "done") {
    return false;
  }

  return screen.outcome.kind === "install"
    ? screen.outcome.result.failed !== null
    : screen.outcome.result.skipped.length > 0;
}
