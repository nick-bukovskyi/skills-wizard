const FRONTMATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---/;

export interface Frontmatter {
  block: string;
  yaml: string;
  body: string;
}

export function splitFrontmatter(text: string): Frontmatter | null {
  const match = FRONTMATTER_PATTERN.exec(text);

  if (!match?.[0] || match[1] === undefined) {
    return null;
  }

  return { block: match[0], yaml: match[1], body: text.slice(match[0].length) };
}
