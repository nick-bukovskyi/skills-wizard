import { isAvailableFor } from "../catalog/availability";
import type { Catalog, Tool } from "../catalog/catalog.schema";
import type { InstalledItems } from "./selection.types";

export interface MissingRequirement {
  itemId: string;
  dependencyId: string;
  tool: Tool;
}

export function selectItem(
  catalog: Catalog,
  selection: readonly string[],
  itemId: string,
): string[] {
  const selected = new Set(selection);
  const pending = [itemId];

  while (pending.length > 0) {
    const nextId = pending.pop();

    if (nextId === undefined || selected.has(nextId)) {
      continue;
    }

    selected.add(nextId);
    pending.push(...findItem(catalog, nextId).requires);
  }

  return [...selected];
}

export function findMissingRequired(
  catalog: Catalog,
  selection: readonly string[],
  targets: readonly Tool[],
  installed: InstalledItems,
): MissingRequirement[] {
  const missing: MissingRequirement[] = [];

  for (const itemId of selection) {
    const item = findItem(catalog, itemId);

    for (const tool of targets) {
      if (!isAvailableFor(item, tool)) {
        continue;
      }

      for (const dependencyId of item.requires) {
        const dependencyApplies = isAvailableFor(
          findItem(catalog, dependencyId),
          tool,
        );
        const dependencyPresent =
          selection.includes(dependencyId) ||
          installed[tool].includes(dependencyId);

        if (dependencyApplies && !dependencyPresent) {
          missing.push({ itemId, dependencyId, tool });
        }
      }
    }
  }

  return missing;
}

export function findItem(catalog: Catalog, itemId: string) {
  const item = catalog.items.find((catalogItem) => catalogItem.id === itemId);

  if (!item) {
    throw new Error(`Unknown item "${itemId}"`);
  }

  return item;
}
