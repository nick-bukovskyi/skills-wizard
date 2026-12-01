import { describe, expect, it } from "vitest";

import { catalog } from "../catalog/catalog.test-support";
import { findMissingRequired, selectItem } from "./dependencies";

describe("dependencies", () => {
  it("selecting an item selects its required items", () => {
    expect(selectItem(catalog, [], "orchestrate").sort()).toEqual([
      "implement-task",
      "implementer",
      "orchestrate",
    ]);
  });

  it("warns only when a required item is neither selected nor installed at the target", () => {
    const missing = findMissingRequired(
      catalog,
      ["orchestrate"],
      ["claude", "codex"],
      {
        claude: [],
        codex: ["implement-task"],
      },
    );

    expect(missing).toEqual(
      expect.arrayContaining([
        {
          itemId: "orchestrate",
          dependencyId: "implement-task",
          tool: "claude",
        },
        { itemId: "orchestrate", dependencyId: "implementer", tool: "claude" },
        { itemId: "orchestrate", dependencyId: "implementer", tool: "codex" },
      ]),
    );
    expect(missing).toHaveLength(3);
  });
});
