import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

import { z } from "zod";

import { resolveHomes } from "../../src/engine/locations/homes";
import { collectSnapshot } from "./collect";
import { manifest } from "./manifest";

const packageSchema = z.object({ version: z.string() });

const projectDir = path.resolve(import.meta.dirname, "../..");
const { version } = packageSchema.parse(
  JSON.parse(readFileSync(path.join(projectDir, "package.json"), "utf8")),
);
const outDir = path.join(projectDir, "snapshot");

try {
  const report = await collectSnapshot({
    manifest,
    homes: resolveHomes(homedir(), process.env),
    outDir,
    version,
    buildDate: new Date().toLocaleDateString("en-CA"),
  });

  for (const warning of report.warnings) {
    console.warn(`Warning: ${warning}`);
  }

  console.log(`Snapshot written to ${outDir}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
