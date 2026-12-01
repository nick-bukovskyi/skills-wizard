import { readFile } from "node:fs/promises";
import path from "node:path";

import { parse as parseYaml } from "yaml";

import { splitFrontmatter } from "../../src/engine/markdown/frontmatter";

export async function readFrontmatter(filePath: string): Promise<unknown> {
  const frontmatter = splitFrontmatter(await readFile(filePath, "utf8"));

  if (!frontmatter) {
    throw new Error(`${path.basename(filePath)} has no frontmatter`);
  }

  return parseYaml(frontmatter.yaml);
}
