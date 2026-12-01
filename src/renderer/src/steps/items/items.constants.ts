import type { ItemType } from "../../../../shared/catalog/catalog.schema";
import type { ItemFilter } from "./items.types";

export const GROUPS: Array<{
  filter: Exclude<ItemFilter, "all">;
  title: string;
  types: ItemType[];
}> = [
  { filter: "rules", title: "Rules", types: ["rules", "standard"] },
  { filter: "skills", title: "Skills", types: ["skill"] },
  { filter: "agents", title: "Subagents", types: ["agent"] },
];
