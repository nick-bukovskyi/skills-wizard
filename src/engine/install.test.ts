import {
  chmod,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { Catalog } from "../shared/catalog";
import { applyPlan, restoreLastRun } from "./apply";
import { findMissingRequired, selectItem } from "./dependencies";
import { resolveHomes, type Homes } from "./locations";
import {
  listConflicts,
  planInstall,
  scanInstalled,
  type ConflictChoice,
} from "./plan";

const catalog: Catalog = {
  version: "1.2.3",
  buildDate: "2026-11-30",
  items: [
    {
      id: "orchestrate",
      type: "skill",
      summary: "Runs tasks",
      requires: ["implement-task", "implementer"],
      suggests: [],
      variants: { claude: {}, codex: {} },
    },
    {
      id: "implement-task",
      type: "skill",
      summary: "Implements a task",
      requires: [],
      suggests: [],
      variants: { claude: {}, codex: {} },
    },
    {
      id: "implementer",
      type: "agent",
      summary: "Implementer agent",
      requires: ["implement-task"],
      suggests: [],
      variants: { claude: {}, codex: {} },
    },
    {
      id: "global-rules",
      type: "rules",
      summary: "Global rules",
      requires: [],
      suggests: [],
      variants: { claude: {}, codex: {} },
    },
    {
      id: "coding-standard",
      type: "standard",
      summary: "Coding standard",
      requires: [],
      suggests: [],
      variants: { claude: {}, codex: {} },
    },
  ],
};

let root: string;
let homeDir: string;
let snapshotDir: string;
let homes: Homes;

beforeEach(async () => {
  root = await mkdtemp(path.join(tmpdir(), "skills-wizard-"));
  homeDir = path.join(root, "home");
  snapshotDir = path.join(root, "snapshot");
  homes = resolveHomes(homeDir, {});

  await mkdir(homeDir);
  await writeSnapshot("v2");
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe("install", () => {
  it("installs each selected item at its tool location", async () => {
    homes = resolveHomes(homeDir, {
      CLAUDE_CONFIG_DIR: path.join(root, "custom-claude"),
    });

    const result = await install(allIds(), {});

    expect(result.error).toBeNull();
    expect(
      await read(path.join(root, "custom-claude/skills/orchestrate/SKILL.md")),
    ).toContain("v2");
    expect(
      await read(path.join(root, "custom-claude/agents/implementer.md")),
    ).toContain("v2");
    expect(await read(path.join(root, "custom-claude/CLAUDE.md"))).toContain(
      "v2",
    );
    expect(
      await read(path.join(root, "custom-claude/rules/coding-standard.md")),
    ).toContain("v2");
    expect(
      await read(
        path.join(homeDir, ".agents/skills/orchestrate/agents/openai.yaml"),
      ),
    ).toContain("$orchestrate");
    expect(
      await read(path.join(homeDir, ".codex/agents/implementer.toml")),
    ).toContain("v2");
    expect(await read(path.join(homeDir, ".codex/AGENTS.md"))).toContain("v2");
    expect(
      await read(path.join(homeDir, ".codex/standards/coding-standard.md")),
    ).toContain("v2");
    expect(
      JSON.parse(
        await read(path.join(homeDir, ".skills-wizard/installed.json")),
      ),
    ).toMatchObject({
      version: "1.2.3",
      buildDate: "2026-11-30",
    });
  });

  it("replace backs up the existing item before installing the new one", async () => {
    await put(
      path.join(homes.claude, "skills/orchestrate/SKILL.md"),
      "user version",
    );

    const result = await install(
      ["orchestrate"],
      { "claude:orchestrate": "replace" },
      ["claude"],
    );
    const entry = result.entries.find((runEntry) => runEntry.before !== null);

    expect(
      await read(path.join(homes.claude, "skills/orchestrate/SKILL.md")),
    ).toContain("v2");
    expect(entry?.before).toBeDefined();
    expect(await read(path.join(entry?.before ?? "", "SKILL.md"))).toBe(
      "user version",
    );
  });

  it("copy installs the next free numbered name and renames it inside", async () => {
    await put(
      path.join(homes.agents, "skills/orchestrate/SKILL.md"),
      "user version",
    );
    await put(
      path.join(homes.agents, "skills/orchestrate-1/SKILL.md"),
      "older copy",
    );
    await put(path.join(homes.codex, "agents/implementer.toml"), "user agent");

    await install(
      ["orchestrate", "implementer"],
      { "codex:orchestrate": "copy", "codex:implementer": "copy" },
      ["codex"],
    );

    const copiedSkill = path.join(homes.agents, "skills/orchestrate-2");

    expect(await read(path.join(copiedSkill, "SKILL.md"))).toMatch(
      /^name: orchestrate-2$/m,
    );
    expect(await read(path.join(copiedSkill, "agents/openai.yaml"))).toContain(
      "Use $orchestrate-2 to",
    );
    expect(
      await read(path.join(homes.codex, "agents/implementer-1.toml")),
    ).toMatch(/^name = "implementer-1"$/m);
    expect(
      await read(path.join(homes.agents, "skills/orchestrate/SKILL.md")),
    ).toBe("user version");
    expect(await read(path.join(homes.codex, "agents/implementer.toml"))).toBe(
      "user agent",
    );
  });

  it("merge keeps the user rules and updates only the managed block", async () => {
    const rulesPath = path.join(homes.claude, "CLAUDE.md");

    await put(rulesPath, "# My rules\n");
    await install(["global-rules"], { "claude:global-rules": "merge" }, [
      "claude",
    ]);
    await writeSnapshot("v3");
    await install(["global-rules"], { "claude:global-rules": "merge" }, [
      "claude",
    ]);

    const merged = await read(rulesPath);

    expect(merged.startsWith("# My rules\n")).toBe(true);
    expect(merged.match(/<!-- skills-wizard:start -->/g)).toHaveLength(1);
    expect(merged).toContain("rules v3");
    expect(merged).not.toContain("rules v2");
    expect(merged).toContain("1.2.3");
  });

  it("a rules copy is saved beside the original and a kept standard is not touched", async () => {
    await put(path.join(homes.codex, "AGENTS.md"), "user rules");
    await put(
      path.join(homes.codex, "standards/coding-standard.md"),
      "user standard",
    );

    await install(
      ["global-rules", "coding-standard"],
      { "codex:global-rules": "copy", "codex:coding-standard": "keep" },
      ["codex"],
    );

    expect(await read(path.join(homes.codex, "AGENTS.md"))).toBe("user rules");
    expect(await read(path.join(homes.codex, "AGENTS-1.md"))).toContain("v2");
    expect(
      await read(path.join(homes.codex, "standards/coding-standard.md")),
    ).toBe("user standard");
  });

  it("only the coding standard offers keep, and only rules offer merge", async () => {
    await put(path.join(homes.claude, "skills/orchestrate/SKILL.md"), "user");
    await put(path.join(homes.claude, "CLAUDE.md"), "user");
    await put(path.join(homes.claude, "rules/coding-standard.md"), "user");

    const installed = scanInstalled(catalog, homes);
    const conflicts = listConflicts(
      catalog,
      allIds(),
      ["claude"],
      installed,
      homes,
    );
    const choicesById = Object.fromEntries(
      conflicts.map((conflict) => [conflict.itemId, conflict.choices]),
    );

    expect(choicesById).toEqual({
      orchestrate: ["replace", "copy"],
      "global-rules": ["replace", "copy", "merge"],
      "coding-standard": ["replace", "keep"],
    });
  });

  it("a failed write stops the run and restore removes what it finished", async () => {
    await mkdir(homes.codex, { recursive: true });
    await chmod(homes.codex, 0o500);

    try {
      const result = await install(["implementer"], {}, ["claude", "codex"]);

      expect(result.error).not.toBeNull();
      expect(existsSync(path.join(homes.claude, "agents/implementer.md"))).toBe(
        true,
      );
      expect(
        existsSync(path.join(homes.codex, "agents/implementer.toml")),
      ).toBe(false);

      await restoreLastRun(homes, new Date("2026-11-30T12:00:01Z"));

      expect(existsSync(path.join(homes.claude, "agents/implementer.md"))).toBe(
        false,
      );
    } finally {
      await chmod(homes.codex, 0o700);
    }
  });

  it("a failed copy leaves no staged folder behind", async () => {
    await put(path.join(homes.claude, "skills/orchestrate/SKILL.md"), "user");
    await put(
      path.join(snapshotDir, "claude/skills/orchestrate/SKILL.md"),
      "---\ndescription: no name\n---\n",
    );

    const result = await install(
      ["orchestrate"],
      { "claude:orchestrate": "copy" },
      ["claude"],
    );

    expect(result.error).not.toBeNull();
    expect(existsSync(path.join(homes.claude, "skills/orchestrate-1"))).toBe(
      false,
    );
    expect(
      existsSync(
        path.join(homes.claude, "skills/orchestrate-1.skills-wizard-tmp"),
      ),
    ).toBe(false);
  });

  it("restore skips an item whose backup is missing and restores the rest", async () => {
    const skillDir = path.join(homes.claude, "skills/orchestrate");
    const rulesFile = path.join(homes.claude, "CLAUDE.md");

    await put(path.join(skillDir, "SKILL.md"), "user skill");
    await put(rulesFile, "user rules");

    const installRun = await install(
      ["orchestrate", "global-rules"],
      { "claude:orchestrate": "replace", "claude:global-rules": "replace" },
      ["claude"],
    );
    const skillBackup = installRun.entries.find(
      (runEntry) => runEntry.target === skillDir,
    )?.before;

    await rm(skillBackup ?? "", { recursive: true });

    const restore = await restoreLastRun(
      homes,
      new Date("2026-11-30T12:00:01Z"),
    );

    expect(restore.error).toContain(skillDir);
    expect(await read(rulesFile)).toBe("user rules");
    expect(await read(path.join(skillDir, "SKILL.md"))).toContain("v2");
  });

  it("restore undoes the last run, keeps later edits in its own backup, and can be undone", async () => {
    const skillFile = path.join(homes.claude, "skills/orchestrate/SKILL.md");
    const agentFile = path.join(homes.claude, "agents/implementer.md");

    await put(skillFile, "user version");
    await install(
      ["orchestrate", "implementer"],
      { "claude:orchestrate": "replace" },
      ["claude"],
    );
    await writeFile(skillFile, "edited after install");

    const restore = await restoreLastRun(
      homes,
      new Date("2026-11-30T12:00:01Z"),
    );

    expect(restore.error).toBeNull();
    expect(await read(skillFile)).toBe("user version");
    expect(existsSync(agentFile)).toBe(false);

    await restoreLastRun(homes, new Date("2026-11-30T12:00:02Z"));

    expect(await read(skillFile)).toBe("edited after install");
    expect(existsSync(agentFile)).toBe(true);
  });
});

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

function allIds(): string[] {
  return catalog.items.map((catalogItem) => catalogItem.id);
}

async function install(
  selection: string[],
  resolutions: Record<string, ConflictChoice>,
  targets: Array<"claude" | "codex"> = ["claude", "codex"],
) {
  const plan = planInstall({
    catalog,
    selection,
    targets,
    resolutions,
    homes,
    snapshotDir,
  });

  return applyPlan(plan, homes, new Date());
}

async function writeSnapshot(version: string) {
  for (const tool of ["claude", "codex"]) {
    await put(
      path.join(snapshotDir, tool, "skills/implement-task/SKILL.md"),
      `---\nname: implement-task\ndescription: Implements\n---\n\nskill ${version}\n`,
    );
  }

  await put(
    path.join(snapshotDir, "claude/skills/orchestrate/SKILL.md"),
    `---\nname: orchestrate\ndescription: Runs tasks\n---\n\nskill ${version}\n`,
  );
  await put(
    path.join(snapshotDir, "codex/skills/orchestrate/SKILL.md"),
    `---\nname: orchestrate\ndescription: Runs tasks\n---\n\nskill ${version}\n`,
  );
  await put(
    path.join(snapshotDir, "codex/skills/orchestrate/agents/openai.yaml"),
    'interface:\n  default_prompt: "Use $orchestrate to run the next task."\n',
  );
  await put(
    path.join(snapshotDir, "claude/agents/implementer.md"),
    `---\nname: implementer\ndescription: Implements\n---\n\nagent ${version}\n`,
  );
  await put(
    path.join(snapshotDir, "codex/agents/implementer.toml"),
    `name = "implementer"\ndescription = "Implements"\ndeveloper_instructions = "agent ${version}"\n`,
  );
  await put(path.join(snapshotDir, "claude/CLAUDE.md"), `rules ${version}\n`);
  await put(path.join(snapshotDir, "codex/AGENTS.md"), `rules ${version}\n`);
  await put(
    path.join(snapshotDir, "claude/rules/coding-standard.md"),
    `standard ${version}\n`,
  );
  await put(
    path.join(snapshotDir, "codex/standards/coding-standard.md"),
    `standard ${version}\n`,
  );
}

async function put(filePath: string, contents: string) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, contents);
}

function read(filePath: string): Promise<string> {
  return readFile(filePath, "utf8");
}
