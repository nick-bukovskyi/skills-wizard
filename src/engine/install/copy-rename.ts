import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { ItemType, Tool } from "../../shared/catalog/catalog.schema";
import { splitFrontmatter } from "../markdown/frontmatter";

export async function renameCopy(
  type: ItemType,
  tool: Tool,
  copyPath: string,
  originalName: string,
  copyName: string,
): Promise<void> {
  if (type === "skill") {
    await rewrite(path.join(copyPath, "SKILL.md"), (text) =>
      renameFrontmatter(text, copyName),
    );

    const openaiConfig = path.join(copyPath, "agents", "openai.yaml");

    if (tool === "codex" && existsSync(openaiConfig)) {
      const skillReference = new RegExp(
        `\\$${escapeRegExp(originalName)}(?![\\w-])`,
        "g",
      );

      await rewrite(openaiConfig, (text) =>
        text.replace(skillReference, () => `$${copyName}`),
      );
    }

    return;
  }

  if (type === "agent" && tool === "claude") {
    await rewrite(copyPath, (text) => renameFrontmatter(text, copyName));

    return;
  }

  if (type === "agent") {
    await rewrite(copyPath, (text) =>
      replaceRequired(text, /^name\s*=\s*".*"$/m, `name = "${copyName}"`),
    );
  }
}

function renameFrontmatter(text: string, copyName: string): string {
  const frontmatter = splitFrontmatter(text);

  if (!frontmatter) {
    throw new Error("The copied file has no frontmatter to rename");
  }

  return (
    replaceRequired(frontmatter.block, /^name:.*$/m, `name: ${copyName}`) +
    frontmatter.body
  );
}

function replaceRequired(
  text: string,
  pattern: RegExp,
  replacement: string,
): string {
  if (!pattern.test(text)) {
    throw new Error("The copied file has no name field to rename");
  }

  return text.replace(pattern, () => replacement);
}

async function rewrite(
  filePath: string,
  change: (text: string) => string,
): Promise<void> {
  await writeFile(filePath, change(await readFile(filePath, "utf8")));
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
