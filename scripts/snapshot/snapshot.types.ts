import type { Tool } from "../../src/shared/catalog/catalog.schema";
import type { ManifestItem } from "./manifest";

export interface Source {
  item: ManifestItem;
  tool: Tool;
  path: string;
}
