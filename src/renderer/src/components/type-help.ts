import type { ItemType } from "../../../shared/catalog/catalog.schema";

export const TYPE_HELP: Record<ItemType, { name: string; meaning: string }> = {
  skill: {
    name: "Skill",
    meaning:
      "instructions the tool follows for one kind of task, such as committing or reviewing code",
  },
  agent: {
    name: "Subagent",
    meaning: "a helper the tool hands a piece of work to, such as the reviewer",
  },
  rules: { name: "Global rules", meaning: "rules loaded in every session" },
  standard: {
    name: "Coding standard",
    meaning: "the coding rules that code changes and reviews follow",
  },
};
