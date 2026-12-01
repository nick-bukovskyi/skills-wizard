import { existsSync } from "node:fs";
import { chmod, mkdir, rm } from "node:fs/promises";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { allIds, catalog } from "../../shared/catalog/catalog.test-support";
import type { InstallProgress } from "../../shared/contracts/run.types";
import {
  createSandbox,
  install,
  put,
  read,
  writeSnapshot,
  type Sandbox,
} from "../engine.test-support";
import { resolveHomes } from "../locations/homes";
import { planInstall } from "../plan/plan-install";
import { readLastRunSummary } from "../runs/last-run-summary";
import { restoreLastRun } from "../runs/restore";
import { applyPlan } from "./apply-plan";

let sandbox: Sandbox;

beforeEach(async () => {
  sandbox = await createSandbox();
});

afterEach(async () => {
  await rm(sandbox.root, { recursive: true, force: true });
});

describe("applyPlan", () => {
  it("installs each selected item at its tool location", async () => {
    sandbox.homes = resolveHomes(sandbox.homeDir, {
      CLAUDE_CONFIG_DIR: path.join(sandbox.root, "custom-claude"),
    });

    const result = await install(sandbox, allIds(), {});

    expect(result.error).toBeNull();
    expect(
      await read(
        path.join(sandbox.root, "custom-claude/skills/orchestrate/SKILL.md"),
      ),
    ).toContain("v2");
    expect(
      await read(
        path.join(sandbox.root, "custom-claude/agents/implementer.md"),
      ),
    ).toContain("v2");
    expect(
      await read(path.join(sandbox.root, "custom-claude/CLAUDE.md")),
    ).toContain("v2");
    expect(
      await read(
        path.join(sandbox.root, "custom-claude/rules/coding-standard.md"),
      ),
    ).toContain("v2");
    expect(
      await read(
        path.join(
          sandbox.homeDir,
          ".agents/skills/orchestrate/agents/openai.yaml",
        ),
      ),
    ).toContain("$orchestrate");
    expect(
      await read(path.join(sandbox.homeDir, ".codex/agents/implementer.toml")),
    ).toContain("v2");
    expect(
      await read(path.join(sandbox.homeDir, ".codex/AGENTS.md")),
    ).toContain("v2");
    expect(
      await read(
        path.join(sandbox.homeDir, ".codex/standards/coding-standard.md"),
      ),
    ).toContain("v2");
    expect(
      JSON.parse(
        await read(path.join(sandbox.homeDir, ".skills-wizard/installed.json")),
      ),
    ).toMatchObject({
      version: "1.2.3",
      buildDate: "2026-11-30",
    });
  });

  it("replace backs up the existing item before installing the new one", async () => {
    await put(
      path.join(sandbox.homes.claude, "skills/orchestrate/SKILL.md"),
      "user version",
    );

    const result = await install(
      sandbox,
      ["orchestrate"],
      { "claude:orchestrate": "replace" },
      ["claude"],
    );
    const entry = result.entries.find((runEntry) => runEntry.before !== null);

    expect(
      await read(
        path.join(sandbox.homes.claude, "skills/orchestrate/SKILL.md"),
      ),
    ).toContain("v2");
    expect(entry?.before).toBeDefined();
    expect(await read(path.join(entry?.before ?? "", "SKILL.md"))).toBe(
      "user version",
    );
  });

  it("copy installs the next free numbered name and renames it inside", async () => {
    await put(
      path.join(sandbox.homes.agents, "skills/orchestrate/SKILL.md"),
      "user version",
    );
    await put(
      path.join(sandbox.homes.agents, "skills/orchestrate-1/SKILL.md"),
      "older copy",
    );
    await put(
      path.join(sandbox.homes.codex, "agents/implementer.toml"),
      "user agent",
    );

    await install(
      sandbox,
      ["orchestrate", "implementer"],
      { "codex:orchestrate": "copy", "codex:implementer": "copy" },
      ["codex"],
    );

    const copiedSkill = path.join(sandbox.homes.agents, "skills/orchestrate-2");

    expect(await read(path.join(copiedSkill, "SKILL.md"))).toMatch(
      /^name: orchestrate-2$/m,
    );
    expect(await read(path.join(copiedSkill, "agents/openai.yaml"))).toContain(
      "Use $orchestrate-2 to",
    );
    expect(
      await read(path.join(sandbox.homes.codex, "agents/implementer-1.toml")),
    ).toMatch(/^name = "implementer-1"$/m);
    expect(
      await read(
        path.join(sandbox.homes.agents, "skills/orchestrate/SKILL.md"),
      ),
    ).toBe("user version");
    expect(
      await read(path.join(sandbox.homes.codex, "agents/implementer.toml")),
    ).toBe("user agent");
  });

  it("merge keeps the user rules and updates only the managed block", async () => {
    const rulesPath = path.join(sandbox.homes.claude, "CLAUDE.md");

    await put(rulesPath, "# My rules\n");
    await install(
      sandbox,
      ["global-rules"],
      { "claude:global-rules": "merge" },
      ["claude"],
    );
    await writeSnapshot(sandbox.snapshotDir, "v3");
    await install(
      sandbox,
      ["global-rules"],
      { "claude:global-rules": "merge" },
      ["claude"],
    );

    const merged = await read(rulesPath);

    expect(merged.startsWith("# My rules\n")).toBe(true);
    expect(merged.match(/<!-- skills-wizard:start -->/g)).toHaveLength(1);
    expect(merged).toContain("rules v3");
    expect(merged).not.toContain("rules v2");
    expect(merged).toContain("1.2.3");
  });

  it("a rules copy is saved beside the original, a kept standard is not touched, and progress counts only written changes", async () => {
    await put(path.join(sandbox.homes.codex, "AGENTS.md"), "user rules");
    await put(
      path.join(sandbox.homes.codex, "standards/coding-standard.md"),
      "user standard",
    );

    const progress: InstallProgress[] = [];
    const plan = planInstall({
      catalog,
      selection: ["global-rules", "coding-standard"],
      targets: ["codex"],
      resolutions: {
        "codex:global-rules": "copy",
        "codex:coding-standard": "keep",
      },
      homes: sandbox.homes,
      snapshotDir: sandbox.snapshotDir,
    });

    await applyPlan(plan, sandbox.homes, new Date(), (update) =>
      progress.push(update),
    );

    expect(progress).toEqual([
      { done: 0, total: 1, current: { itemId: "global-rules", tool: "codex" } },
      { done: 1, total: 1, current: null },
    ]);
    expect(await read(path.join(sandbox.homes.codex, "AGENTS.md"))).toBe(
      "user rules",
    );
    expect(await read(path.join(sandbox.homes.codex, "AGENTS-1.md"))).toContain(
      "v2",
    );
    expect(
      await read(
        path.join(sandbox.homes.codex, "standards/coding-standard.md"),
      ),
    ).toBe("user standard");
  });

  it("a failed write stops the run with a structured reason, counts only finished changes, and restore removes them", async () => {
    await mkdir(sandbox.homes.codex, { recursive: true });
    await chmod(sandbox.homes.codex, 0o500);

    try {
      const result = await install(sandbox, ["implementer"], {}, [
        "claude",
        "codex",
      ]);

      expect(result).toMatchObject({
        kind: "install",
        failed: {
          target: path.join(sandbox.homes.codex, "agents/implementer.toml"),
          tool: "codex",
          reason: "no-permission",
        },
      });
      expect(await readLastRunSummary(sandbox.homes)).toMatchObject({
        added: 1,
        replaced: 0,
      });
      expect(
        existsSync(path.join(sandbox.homes.claude, "agents/implementer.md")),
      ).toBe(true);
      expect(
        existsSync(path.join(sandbox.homes.codex, "agents/implementer.toml")),
      ).toBe(false);

      await restoreLastRun(sandbox.homes, new Date("2026-11-30T12:00:01Z"));

      expect(
        existsSync(path.join(sandbox.homes.claude, "agents/implementer.md")),
      ).toBe(false);
    } finally {
      await chmod(sandbox.homes.codex, 0o700);
    }
  });

  it("a failed copy leaves no staged folder behind", async () => {
    await put(
      path.join(sandbox.homes.claude, "skills/orchestrate/SKILL.md"),
      "user",
    );
    await put(
      path.join(sandbox.snapshotDir, "claude/skills/orchestrate/SKILL.md"),
      "---\ndescription: no name\n---\n",
    );

    const result = await install(
      sandbox,
      ["orchestrate"],
      { "claude:orchestrate": "copy" },
      ["claude"],
    );

    expect(result.error).not.toBeNull();
    expect(
      existsSync(path.join(sandbox.homes.claude, "skills/orchestrate-1")),
    ).toBe(false);
    expect(
      existsSync(
        path.join(
          sandbox.homes.claude,
          "skills/orchestrate-1.skills-wizard-tmp",
        ),
      ),
    ).toBe(false);
  });
});
