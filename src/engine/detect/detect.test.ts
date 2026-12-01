import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, expect, it } from "vitest";

import { detectTools, type DetectContext } from "./detect";
import type { DesktopApp } from "../../shared/contracts/tools.types";
import { resolveHomes } from "../locations/homes";

let root: string;

beforeEach(async () => {
  root = await mkdtemp(path.join(tmpdir(), "skills-wizard-detect-"));
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

it("reports a binary on PATH as installed, a config folder alone as config only, and nothing as not found", async () => {
  const homeDir = path.join(root, "home");
  const binDir = path.join(root, "bin");
  const homes = resolveHomes(homeDir, {});

  await mkdir(binDir, { recursive: true });
  await writeFile(path.join(binDir, "claude"), "");
  await mkdir(homes.codex, { recursive: true });

  const context: DetectContext = {
    homeDir,
    homes,
    platform: "darwin",
    searchPath: binDir,
    apps: { claude: null, codex: null },
  };

  expect(detectTools(context).map((status) => status.state)).toEqual([
    "installed",
    "config-only",
  ]);

  await rm(binDir, { recursive: true });
  await rm(homes.codex, { recursive: true });

  expect(detectTools(context).map((status) => status.state)).toEqual([
    "not-found",
    "not-found",
  ]);
});

it("reports a registered desktop app as installed and returns it, with no app for a CLI alone", async () => {
  const homeDir = path.join(root, "home");
  const binDir = path.join(root, "bin");
  const claudeApp = {
    kind: "installed",
    name: "Claude",
    path: "/Applications/Claude.app",
  } satisfies DesktopApp;

  await mkdir(binDir, { recursive: true });
  await writeFile(path.join(binDir, "codex"), "");

  const statuses = detectTools({
    homeDir,
    homes: resolveHomes(homeDir, {}),
    platform: "darwin",
    searchPath: binDir,
    apps: { claude: claudeApp, codex: null },
  });

  expect(statuses.map(({ state, app }) => ({ state, app }))).toEqual([
    { state: "installed", app: claudeApp },
    { state: "installed", app: null },
  ]);
});
