import { isAvailableFor } from "../catalog/availability";
import type { Catalog, CatalogItem, Tool } from "../catalog/catalog.schema";
import type { InstalledItems } from "./selection.types";

export interface ItemTarget {
  item: CatalogItem;
  tool: Tool;
}

export function installableItems(
  catalog: Catalog,
  selection: readonly string[],
  targets: readonly Tool[],
): CatalogItem[] {
  return catalog.items.filter(
    (item) =>
      selection.includes(item.id) &&
      targets.some((tool) => isAvailableFor(item, tool)),
  );
}

export function selectedTargets(
  catalog: Catalog,
  selection: readonly string[],
  targets: readonly Tool[],
): ItemTarget[] {
  return installableItems(catalog, selection, targets).flatMap((item) =>
    targets
      .filter((tool) => isAvailableFor(item, tool))
      .map((tool) => ({ item, tool })),
  );
}

export function existingTargets(
  catalog: Catalog,
  selection: readonly string[],
  targets: readonly Tool[],
  installed: InstalledItems,
): ItemTarget[] {
  return selectedTargets(catalog, selection, targets).filter(({ item, tool }) =>
    installed[tool].includes(item.id),
  );
}
