import type { ItemType, Tool } from "../catalog/catalog.schema";
import type { ConflictChoice } from "./plan.schema";

export interface Conflict {
  key: string;
  itemId: string;
  tool: Tool;
  target: string;
  choices: ConflictChoice[];
  recommended: ConflictChoice;
}

interface ActionBase {
  itemId: string;
  type: ItemType;
  tool: Tool;
  source: string;
  target: string;
}

export type InstallAction =
  | (ActionBase & { kind: "create" | "replace" | "merge" | "keep" })
  | (ActionBase & { kind: "copy"; copyName: string });

export interface InstallPlan {
  version: string;
  buildDate: string;
  actions: InstallAction[];
}
