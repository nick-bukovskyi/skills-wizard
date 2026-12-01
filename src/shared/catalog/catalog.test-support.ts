import type { Catalog } from "./catalog.schema";

export const catalog: Catalog = {
  version: "1.2.3",
  buildDate: "2026-11-30",
  items: [
    {
      id: "orchestrate",
      title: "Orchestrate tasks",
      type: "skill",
      summary: "Runs tasks",
      requires: ["implement-task", "implementer"],
      suggests: [],
      variants: { claude: {}, codex: {} },
    },
    {
      id: "implement-task",
      title: "Implement a task",
      type: "skill",
      summary: "Implements a task",
      requires: [],
      suggests: [],
      variants: { claude: {}, codex: {} },
    },
    {
      id: "implementer",
      title: "Implementer",
      type: "agent",
      summary: "Implementer agent",
      requires: ["implement-task"],
      suggests: [],
      variants: { claude: {}, codex: {} },
    },
    {
      id: "global-rules",
      title: "Global rules",
      type: "rules",
      summary: "Global rules",
      requires: [],
      suggests: [],
      variants: { claude: {}, codex: {} },
    },
    {
      id: "coding-standard",
      title: "Coding standard",
      type: "standard",
      summary: "Coding standard",
      requires: [],
      suggests: [],
      variants: { claude: {}, codex: {} },
    },
  ],
};

export function allIds(): string[] {
  return catalog.items.map((catalogItem) => catalogItem.id);
}
