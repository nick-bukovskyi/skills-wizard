import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { resolveHomes, type Homes } from "../../src/engine/locations/homes";
import { catalogSchema } from "../../src/shared/catalog/catalog.schema";
import { collectSnapshot } from "./collect";
import type { ManifestItem } from "./manifest";

const AGENT_WITH_HOOKS = `---
name: helper
description: Helps
hooks:
  PreToolUse:
    - matcher: "Bash"
      hooks:
        - type: command

          command: "$HOME/.claude/hooks/block.sh"
model: opus
---

Helper body
`;

const alpha: ManifestItem = {
  id: "alpha",
  title: "Alpha",
  type: "skill",
  tools: ["claude", "codex"],
  summary: "Alpha skill",
  requires: ["helper"],
};
const helper: ManifestItem = {
  id: "helper",
  title: "Helper",
  type: "agent",
  tools: ["claude", "codex"],
  summary: "Helper agent",
};
const manifest = [alpha, helper];

let root: string;
let homes: Homes;
let outDir: string;

beforeEach(async () => {
  root = await mkdtemp(path.join(tmpdir(), "skills-wizard-collect-"));
  homes = resolveHomes(path.join(root, "home"), {});
  outDir = path.join(root, "snapshot");

  await put(
    path.join(homes.claude, "skills/alpha/SKILL.md"),
    "---\nname: alpha\ndescription: Alpha\ndisable-model-invocation: true\n---\n\nbody\n",
  );
  await put(path.join(homes.claude, "skills/alpha/.DS_Store"), "junk");
  await put(
    path.join(homes.claude, "skills/stray/SKILL.md"),
    "---\nname: stray\n---\n",
  );
  await put(path.join(homes.claude, "agents/helper.md"), AGENT_WITH_HOOKS);
  await put(
    path.join(homes.agents, "skills/alpha/SKILL.md"),
    "---\nname: alpha\ndescription: Alpha\n---\n",
  );
  await put(
    path.join(homes.agents, "skills/alpha/agents/openai.yaml"),
    'interface:\n  display_name: "Alpha"\npolicy:\n  allow_implicit_invocation: false\n',
  );
  await put(
    path.join(homes.codex, "agents/helper.toml"),
    'name = "helper"\ndescription = "Helps"\n',
  );
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe("collectSnapshot", () => {
  it("bundles listed items per tool without hooks or junk files and leaves the sources unchanged", async () => {
    const report = await collectSnapshot({
      manifest,
      homes,
      outDir,
      version: "1.0.0",
      buildDate: "2026-11-30",
    });

    const agent = await read(path.join(outDir, "claude/agents/helper.md"));
    const catalog = catalogSchema.parse(
      JSON.parse(await read(path.join(outDir, "catalog.json"))),
    );

    expect(agent).not.toContain("hooks");
    expect(agent).toContain("model: opus");
    expect(agent).toContain("Helper body");
    expect(await read(path.join(homes.claude, "agents/helper.md"))).toBe(
      AGENT_WITH_HOOKS,
    );
    expect(existsSync(path.join(outDir, "claude/skills/alpha/SKILL.md"))).toBe(
      true,
    );
    expect(existsSync(path.join(outDir, "claude/skills/alpha/.DS_Store"))).toBe(
      false,
    );
    expect(
      existsSync(path.join(outDir, "codex/skills/alpha/agents/openai.yaml")),
    ).toBe(true);
    expect(existsSync(path.join(outDir, "codex/agents/helper.toml"))).toBe(
      true,
    );
    expect(catalog.items.find((item) => item.id === "alpha")?.variants).toEqual(
      {
        claude: { manualOnly: true },
        codex: { manualOnly: true },
      },
    );
    expect(report.warnings).toEqual([expect.stringContaining("stray")]);
  });

  it.each([
    {
      problem: "a listed source is missing",
      change: () => rm(path.join(homes.codex, "agents/helper.toml")),
      items: manifest,
      error: /helper.*codex.*missing/,
    },
    {
      problem: "a title is empty",
      change: async () => {},
      items: [{ ...alpha, title: " " }, helper],
      error: /alpha.*title/,
    },
    {
      problem: "a summary is empty",
      change: async () => {},
      items: [{ ...alpha, summary: " " }, helper],
      error: /alpha.*summary/,
    },
    {
      problem: "a dependency is unknown",
      change: async () => {},
      items: [{ ...alpha, requires: ["ghost"] }, helper],
      error: /alpha.*ghost/,
    },
    {
      problem: "frontmatter cannot be parsed",
      change: () =>
        put(
          path.join(homes.claude, "agents/helper.md"),
          "---\nname: [broken\n---\n",
        ),
      items: manifest,
      error: /helper.*claude/,
    },
  ])("fails when $problem", async ({ change, items, error }) => {
    await change();

    await expect(
      collectSnapshot({
        manifest: items,
        homes,
        outDir,
        version: "1.0.0",
        buildDate: "2026-11-30",
      }),
    ).rejects.toThrow(error);
  });
});

async function put(filePath: string, contents: string) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, contents);
}

function read(filePath: string): Promise<string> {
  return readFile(filePath, "utf8");
}
