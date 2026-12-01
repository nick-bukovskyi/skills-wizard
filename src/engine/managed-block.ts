const BLOCK_START = "<!-- skills-wizard:start -->";
const BLOCK_END = "<!-- skills-wizard:end -->";

export function mergeManagedBlock(
  existing: string,
  rules: string,
  stamp: string,
): string {
  const block = `${BLOCK_START}\n<!-- ${stamp} -->\n${rules.trim()}\n${BLOCK_END}`;
  const startIndex = existing.indexOf(BLOCK_START);
  const endIndex = existing.indexOf(BLOCK_END);

  if (startIndex === -1 && endIndex === -1) {
    return existing.trim() === ""
      ? `${block}\n`
      : `${existing.trimEnd()}\n\n${block}\n`;
  }

  if (startIndex === -1 || endIndex < startIndex) {
    throw new Error(
      "The skills-wizard markers in this file are incomplete. Fix or remove them, then try again",
    );
  }

  return (
    existing.slice(0, startIndex) +
    block +
    existing.slice(endIndex + BLOCK_END.length)
  );
}
