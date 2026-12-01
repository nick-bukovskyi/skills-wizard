import { rm } from "node:fs/promises";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { allIds, catalog } from "../../shared/catalog/catalog.test-support";
import { createSandbox, put, type Sandbox } from "../engine.test-support";
import { listConflicts } from "./conflicts";
import { scanInstalled } from "./scan-installed";

let sandbox: Sandbox;

beforeEach(async () => {
  sandbox = await createSandbox();
});

afterEach(async () => {
  await rm(sandbox.root, { recursive: true, force: true });
});

describe("listConflicts", () => {
  it("only the coding standard offers keep, only rules offer merge, and each type starts from its recommended choice", async () => {
    await put(
      path.join(sandbox.homes.claude, "skills/orchestrate/SKILL.md"),
      "user",
    );
    await put(path.join(sandbox.homes.claude, "CLAUDE.md"), "user");
    await put(
      path.join(sandbox.homes.claude, "rules/coding-standard.md"),
      "user",
    );

    const installed = scanInstalled(catalog, sandbox.homes);
    const conflicts = listConflicts(
      catalog,
      allIds(),
      ["claude"],
      installed,
      sandbox.homes,
    );
    const choicesById = Object.fromEntries(
      conflicts.map((conflict) => [
        conflict.itemId,
        { choices: conflict.choices, recommended: conflict.recommended },
      ]),
    );

    expect(choicesById).toEqual({
      orchestrate: { choices: ["replace", "copy"], recommended: "replace" },
      "global-rules": {
        choices: ["replace", "copy", "merge"],
        recommended: "merge",
      },
      "coding-standard": { choices: ["replace", "keep"], recommended: "keep" },
    });
  });
});
