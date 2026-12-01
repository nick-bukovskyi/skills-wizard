import { existsSync } from "node:fs";
import { rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  createSandbox,
  install,
  put,
  read,
  type Sandbox,
} from "../engine.test-support";
import { readLastRunSummary } from "./last-run-summary";
import { restoreLastRun } from "./restore";

let sandbox: Sandbox;

beforeEach(async () => {
  sandbox = await createSandbox();
});

afterEach(async () => {
  await rm(sandbox.root, { recursive: true, force: true });
});

describe("restoreLastRun", () => {
  it("restore skips an item whose backup is missing and restores the rest", async () => {
    const skillDir = path.join(sandbox.homes.claude, "skills/orchestrate");
    const rulesFile = path.join(sandbox.homes.claude, "CLAUDE.md");

    await put(path.join(skillDir, "SKILL.md"), "user skill");
    await put(rulesFile, "user rules");

    const installRun = await install(
      sandbox,
      ["orchestrate", "global-rules"],
      { "claude:orchestrate": "replace", "claude:global-rules": "replace" },
      ["claude"],
    );
    const skillBackup = installRun.entries.find(
      (runEntry) => runEntry.target === skillDir,
    )?.before;

    await rm(skillBackup ?? "", { recursive: true });

    const restore = await restoreLastRun(
      sandbox.homes,
      new Date("2026-11-30T12:00:01Z"),
    );

    expect(restore).toMatchObject({
      kind: "restore",
      skipped: [{ target: skillDir, tool: "claude", reason: "missing" }],
    });
    expect(restore.error).toContain(skillDir);
    expect(await read(rulesFile)).toBe("user rules");
    expect(await read(path.join(skillDir, "SKILL.md"))).toContain("v2");
  });

  it("restore undoes the last run, keeps later edits in its own backup, and can be undone", async () => {
    const skillFile = path.join(
      sandbox.homes.claude,
      "skills/orchestrate/SKILL.md",
    );
    const agentFile = path.join(sandbox.homes.claude, "agents/implementer.md");

    await put(skillFile, "user version");
    await install(
      sandbox,
      ["orchestrate", "implementer"],
      { "claude:orchestrate": "replace" },
      ["claude"],
    );
    await writeFile(skillFile, "edited after install");

    expect(await readLastRunSummary(sandbox.homes)).toMatchObject({
      kind: "install",
      added: 1,
      replaced: 1,
    });

    const restore = await restoreLastRun(
      sandbox.homes,
      new Date("2026-11-30T12:00:01Z"),
    );

    expect(restore.error).toBeNull();
    expect(await read(skillFile)).toBe("user version");
    expect(existsSync(agentFile)).toBe(false);

    await restoreLastRun(sandbox.homes, new Date("2026-11-30T12:00:02Z"));

    expect(await read(skillFile)).toBe("edited after install");
    expect(existsSync(agentFile)).toBe(true);
  });
});
