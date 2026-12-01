import type { Catalog, Tool } from "../../shared/catalog/catalog.schema";
import type { Conflict } from "../../shared/contracts/plan.types";
import { existingTargets } from "../../shared/selection/selection";
import type { InstalledItems } from "../../shared/selection/selection.types";
import type { Homes } from "../locations/homes";
import { targetPath } from "../locations/target-paths";
import { conflictChoices, recommendedChoice } from "./conflict-choices";

export function conflictKey(tool: Tool, itemId: string): string {
  return `${tool}:${itemId}`;
}

export function listConflicts(
  catalog: Catalog,
  selection: readonly string[],
  targets: readonly Tool[],
  installed: InstalledItems,
  homes: Homes,
): Conflict[] {
  return existingTargets(catalog, selection, targets, installed).map(
    ({ item, tool }) => ({
      key: conflictKey(tool, item.id),
      itemId: item.id,
      tool,
      target: targetPath(item, tool, homes),
      choices: conflictChoices(item.type),
      recommended: recommendedChoice(item.type),
    }),
  );
}
