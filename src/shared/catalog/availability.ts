import type { CatalogItem, Tool } from "./catalog.schema";

export function isAvailableFor(item: CatalogItem, tool: Tool): boolean {
  return item.variants[tool] !== undefined;
}
