import { existsSync } from "node:fs";
import path from "node:path";

import { tools, type Tool } from "../shared/catalog";
import type { Homes } from "./locations";

export type ToolState = "installed" | "config-only" | "not-found";

export interface ToolStatus {
  tool: Tool;
  state: ToolState;
  home: string;
}

export interface DetectContext {
  homeDir: string;
  homes: Homes;
  platform: NodeJS.Platform;
  searchPath: string;
  applicationsDir: string;
  localAppData: string | undefined;
}

const APP_NAMES: Record<Tool, string> = { claude: "Claude", codex: "Codex" };

export function detectTools(context: DetectContext): ToolStatus[] {
  return tools.map((tool) => {
    const home = tool === "claude" ? context.homes.claude : context.homes.codex;

    if (hasApp(tool, context) || hasBinary(tool, context)) {
      return { tool, state: "installed", home };
    }

    return {
      tool,
      state: existsSync(home) ? "config-only" : "not-found",
      home,
    };
  });
}

function hasApp(tool: Tool, context: DetectContext): boolean {
  if (context.platform === "darwin") {
    return [
      context.applicationsDir,
      path.join(context.homeDir, "Applications"),
    ].some((dir) => existsSync(path.join(dir, `${APP_NAMES[tool]}.app`)));
  }

  // Unverified: Claude Desktop's per-user install folder on Windows, and no known folder for Codex
  return (
    context.platform === "win32" &&
    tool === "claude" &&
    context.localAppData !== undefined &&
    existsSync(path.join(context.localAppData, "AnthropicClaude"))
  );
}

function hasBinary(tool: Tool, context: DetectContext): boolean {
  const extensions = context.platform === "win32" ? [".exe", ".cmd"] : [""];
  const dirs = [
    ...context.searchPath.split(path.delimiter).filter(Boolean),
    path.join(context.homeDir, ".local", "bin"),
    path.join(context.homes.claude, "local"),
  ];

  return dirs.some((dir) =>
    extensions.some((extension) =>
      existsSync(path.join(dir, `${tool}${extension}`)),
    ),
  );
}
