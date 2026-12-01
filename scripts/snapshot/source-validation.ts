import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { parse as parseToml } from "smol-toml";
import { z } from "zod";

import { readFrontmatter } from "./read-frontmatter";
import { skillFrontmatterSchema } from "./snapshot.schema";
import type { Source } from "./snapshot.types";

const agentFrontmatterSchema = z.object({ name: z.string().min(1) });
const codexAgentSchema = z.object({ name: z.string().min(1) });

export async function validateSources(
  sources: readonly Source[],
): Promise<string[]> {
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
