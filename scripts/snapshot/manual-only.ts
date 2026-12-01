import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { parse as parseYaml } from "yaml";
import { z } from "zod";

import { readFrontmatter } from "./read-frontmatter";
import { skillFrontmatterSchema } from "./snapshot.schema";
import type { Source } from "./snapshot.types";

const openaiConfigSchema = z.object({
  policy: z
    .object({ allow_implicit_invocation: z.boolean().optional() })
    .optional(),
});

export async function isManualOnly(source: Source): Promise<boolean> {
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
