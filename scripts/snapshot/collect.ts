import { existsSync } from "node:fs";
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { parse as parseToml } from "smol-toml";
import { parse as parseYaml } from "yaml";
import { z } from "zod";

import {
  snapshotPath,
  targetPath,
  type Homes,
} from "../../src/engine/locations";
import {
  CATALOG_FILE,
  type Catalog,
  type CatalogItem,
  type Tool,
} from "../../src/shared/catalog";
import { splitFrontmatter } from "../../src/shared/frontmatter";
import type { ManifestItem } from "./manifest";

export interface CollectOptions {
  manifest: readonly ManifestItem[];
  homes: Homes;
  outDir: string;
  version: string;
  buildDate: string;
}

export interface CollectReport {
  warnings: string[];
}

interface Source {
  item: ManifestItem;
  tool: Tool;
  path: string;
}

const JUNK_FILES = new Set([".DS_Store", "Thumbs.db", "desktop.ini"]);

const skillFrontmatterSchema = z.object({
  name: z.string().min(1),
  "disable-model-invocation": z.boolean().optional(),
});
const agentFrontmatterSchema = z.object({ name: z.string().min(1) });
const codexAgentSchema = z.object({ name: z.string().min(1) });
const openaiConfigSchema = z.object({
  policy: z
    .object({ allow_implicit_invocation: z.boolean().optional() })
    .optional(),
});

export async function collectSnapshot(
  options: CollectOptions,
): Promise<CollectReport> {
  const { manifest, homes, outDir, version, buildDate } = options;

  const sources = manifest.flatMap((item) =>
    item.tools.map((tool): Source => ({
      item,
      tool,
      path: targetPath(item, tool, homes),
    })),
  );
  const problems = [
    ...validateManifest(manifest),
    ...(await validateSources(sources)),
  ];

  if (problems.length > 0) {
    throw new Error(
      `The snapshot cannot be built:\n- ${problems.join("\n- ")}`,
    );
  }

  await rm(outDir, { recursive: true, force: true });

  const variants = new Map<string, CatalogItem["variants"]>();

  for (const source of sources) {
    const destination = snapshotPath(source.item, source.tool, outDir);

    await mkdir(path.dirname(destination), { recursive: true });
    await cp(source.path, destination, {
      recursive: true,
      filter: (file) => !JUNK_FILES.has(path.basename(file)),
    });

    if (source.item.type === "agent" && source.tool === "claude") {
      await writeFile(
        destination,
        removeHooks(await readFile(destination, "utf8")),
      );
    }

    const itemVariants = variants.get(source.item.id) ?? {};

    itemVariants[source.tool] =
      source.item.type === "skill"
        ? { manualOnly: await isManualOnly(source) }
        : {};
    variants.set(source.item.id, itemVariants);
  }

  const catalog: Catalog = {
    version,
    buildDate,
    items: manifest.map((item) => ({
      id: item.id,
      type: item.type,
      summary: item.summary,
      requires: item.requires ?? [],
      suggests: item.suggests ?? [],
      variants: variants.get(item.id) ?? {},
    })),
  };

  await writeFile(
    path.join(outDir, CATALOG_FILE),
    JSON.stringify(catalog, null, 2),
  );

  return { warnings: await findUnlisted(manifest, homes) };
}

function validateManifest(manifest: readonly ManifestItem[]): string[] {
  const ids = new Set(manifest.map((item) => item.id));
  const problems: string[] = [];

  if (ids.size !== manifest.length) {
    problems.push("the manifest lists the same id more than once");
  }

  for (const item of manifest) {
    if (item.summary.trim() === "") {
      problems.push(`${item.id}: the summary is empty`);
    }

    if (item.tools.length === 0) {
      problems.push(`${item.id}: no tool is listed`);
    }

    for (const dependencyId of [
      ...(item.requires ?? []),
      ...(item.suggests ?? []),
    ]) {
      if (!ids.has(dependencyId)) {
        problems.push(
          `${item.id}: depends on "${dependencyId}", which is not in the manifest`,
        );
      }
    }
  }

  return problems;
}

async function validateSources(sources: readonly Source[]): Promise<string[]> {
  const problems: string[] = [];

  for (const source of sources) {
    const label = `${source.item.id} (${source.tool})`;

    if (!existsSync(source.path)) {
      problems.push(`${label}: ${source.path} is missing`);
      continue;
    }

    try {
      await parseNamedFile(source);
    } catch (error) {
      problems.push(
        `${label}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  return problems;
}

async function parseNamedFile(source: Source): Promise<void> {
  switch (source.item.type) {
    case "skill":
      skillFrontmatterSchema.parse(
        await readFrontmatter(path.join(source.path, "SKILL.md")),
      );
      return;
    case "agent":
      if (source.tool === "claude") {
        agentFrontmatterSchema.parse(await readFrontmatter(source.path));
      } else {
        codexAgentSchema.parse(parseToml(await readFile(source.path, "utf8")));
      }
      return;
    case "rules":
    case "standard":
      return;
  }
}

async function isManualOnly(source: Source): Promise<boolean> {
  if (source.tool === "claude") {
    const frontmatter = skillFrontmatterSchema.parse(
      await readFrontmatter(path.join(source.path, "SKILL.md")),
    );

    return frontmatter["disable-model-invocation"] === true;
  }

  const configPath = path.join(source.path, "agents", "openai.yaml");

  if (!existsSync(configPath)) {
    return false;
  }

  const config = openaiConfigSchema.parse(
    parseYaml(await readFile(configPath, "utf8")),
  );

  return config.policy?.allow_implicit_invocation === false;
}

async function readFrontmatter(filePath: string): Promise<unknown> {
  const frontmatter = splitFrontmatter(await readFile(filePath, "utf8"));

  if (!frontmatter) {
    throw new Error(`${path.basename(filePath)} has no frontmatter`);
  }

  return parseYaml(frontmatter.yaml);
}

function removeHooks(text: string): string {
  const frontmatter = splitFrontmatter(text);

  if (!frontmatter) {
    return text;
  }

  const kept: string[] = [];
  let insideHooks = false;

  for (const line of frontmatter.yaml.split(/\r?\n/)) {
    if (/^hooks:/.test(line)) {
      insideHooks = true;
      continue;
    }

    if (insideHooks && (line.trim() === "" || /^[\s-]/.test(line))) {
      continue;
    }

    insideHooks = false;
    kept.push(line);
  }

  return `---\n${kept.join("\n")}\n---${frontmatter.body}`;
}

async function findUnlisted(
  manifest: readonly ManifestItem[],
  homes: Homes,
): Promise<string[]> {
  const listed = (type: ManifestItem["type"], tool: Tool) =>
    new Set(
      manifest
        .filter((item) => item.type === type && item.tools.includes(tool))
        .map((item) => item.id),
    );

  const locations = [
    {
      dir: path.join(homes.claude, "skills"),
      extension: "",
      ids: listed("skill", "claude"),
      tool: "claude",
    },
    {
      dir: path.join(homes.agents, "skills"),
      extension: "",
      ids: listed("skill", "codex"),
      tool: "codex",
    },
    {
      dir: path.join(homes.claude, "agents"),
      extension: ".md",
      ids: listed("agent", "claude"),
      tool: "claude",
    },
    {
      dir: path.join(homes.codex, "agents"),
      extension: ".toml",
      ids: listed("agent", "codex"),
      tool: "codex",
    },
  ];
  const warnings: string[] = [];

  for (const location of locations) {
    if (!existsSync(location.dir)) {
      continue;
    }

    for (const entry of await readdir(location.dir)) {
      const id = path.basename(entry, location.extension);
      const isCandidate =
        !entry.startsWith(".") && entry.endsWith(location.extension);

      if (isCandidate && !location.ids.has(id)) {
        warnings.push(
          `${path.join(location.dir, entry)} is not in the manifest and was skipped (${location.tool})`,
        );
      }
    }
  }

  return warnings;
}
