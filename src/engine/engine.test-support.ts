import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { catalog } from "../shared/catalog/catalog.test-support";
import type { ConflictChoice } from "../shared/contracts/plan.schema";
import { applyPlan } from "./install/apply-plan";
import { resolveHomes, type Homes } from "./locations/homes";
import { planInstall } from "./plan/plan-install";

export interface Sandbox {
  root: string;
  homeDir: string;
  snapshotDir: string;
  homes: Homes;
}

export async function createSandbox(): Promise<Sandbox> {
  const root = await mkdtemp(path.join(tmpdir(), "skills-wizard-"));
  const homeDir = path.join(root, "home");
  const snapshotDir = path.join(root, "snapshot");
  const homes = resolveHomes(homeDir, {});

  await mkdir(homeDir);
  await writeSnapshot(snapshotDir, "v2");

  return { root, homeDir, snapshotDir, homes };
}

export async function install(
  sandbox: Sandbox,
  selection: string[],
  resolutions: Record<string, ConflictChoice>,
  targets: Array<"claude" | "codex"> = ["claude", "codex"],
) {
  const plan = planInstall({
    catalog,
    selection,
    targets,
    resolutions,
    homes: sandbox.homes,
    snapshotDir: sandbox.snapshotDir,
  });

  return applyPlan(plan, sandbox.homes, new Date(), () => {});
}

export async function writeSnapshot(snapshotDir: string, version: string) {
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

export async function put(filePath: string, contents: string) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, contents);
}

export function read(filePath: string): Promise<string> {
  return readFile(filePath, "utf8");
}
