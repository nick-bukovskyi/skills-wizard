import type { Tool } from "../../shared/catalog";

export const TOOL_NAMES: Record<Tool, string> = {
  claude: "Claude Code",
  codex: "Codex",
};

export function fileName(filePath: string): string {
  return filePath.split(/[\\/]/).at(-1) ?? filePath;
}
