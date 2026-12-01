import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, expect, it } from "vitest";

import { detectTools, type DetectContext } from "./detect";
import { resolveHomes } from "./locations";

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
    applicationsDir: path.join(root, "Applications"),
    localAppData: undefined,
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
