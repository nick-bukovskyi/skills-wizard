import path from "node:path";

import type { CatalogItem, ItemType, Tool } from "../shared/catalog";

export interface Homes {
  claude: string;
  codex: string;
  agents: string;
  wizard: string;
}

export interface HomeEnv {
  CLAUDE_CONFIG_DIR?: string;
  CODEX_HOME?: string;
}

interface ItemLocation {
  root: "claude" | "codex" | "agents";
  relativePath: string;
}

export function resolveHomes(homeDir: string, env: HomeEnv): Homes {
  return {
    claude: env.CLAUDE_CONFIG_DIR || path.join(homeDir, ".claude"),
    codex: env.CODEX_HOME || path.join(homeDir, ".codex"),
    agents: path.join(homeDir, ".agents"),
    wizard: path.join(homeDir, ".skills-wizard"),
  };
}

export function targetPath(
  item: Pick<CatalogItem, "id" | "type">,
  tool: Tool,
  homes: Homes,
): string {
  const location = itemLocation(item.type, item.id, tool);

  return path.join(homes[location.root], location.relativePath);
}

export function snapshotPath(
  item: Pick<CatalogItem, "id" | "type">,
  tool: Tool,
  snapshotDir: string,
): string {
  return path.join(
    snapshotDir,
    tool,
    itemLocation(item.type, item.id, tool).relativePath,
  );
}

function itemLocation(type: ItemType, id: string, tool: Tool): ItemLocation {
  if (tool === "claude") {
    switch (type) {
      case "skill":
        return { root: "claude", relativePath: path.join("skills", id) };
      case "agent":
        return {
          root: "claude",
          relativePath: path.join("agents", `${id}.md`),
        };
      case "rules":
        return { root: "claude", relativePath: "CLAUDE.md" };
      case "standard":
        return {
          root: "claude",
          relativePath: path.join("rules", "coding-standard.md"),
        };
    }
  }

  switch (type) {
    case "skill":
      return { root: "agents", relativePath: path.join("skills", id) };
    case "agent":
      return { root: "codex", relativePath: path.join("agents", `${id}.toml`) };
    case "rules":
      return { root: "codex", relativePath: "AGENTS.md" };
    case "standard":
      return {
        root: "codex",
        relativePath: path.join("standards", "coding-standard.md"),
      };
  }
}
