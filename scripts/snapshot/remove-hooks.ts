import { splitFrontmatter } from "../../src/engine/markdown/frontmatter";

export function removeHooks(text: string): string {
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
