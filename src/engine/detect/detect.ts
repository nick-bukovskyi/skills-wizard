import { existsSync } from "node:fs";
import path from "node:path";

import { tools } from "../../shared/catalog/catalog.constants";
import type { Tool } from "../../shared/catalog/catalog.schema";
import type {
  DesktopApp,
  ToolStatus,
} from "../../shared/contracts/tools.types";
import type { Homes } from "../locations/homes";

export interface DetectContext {
  homeDir: string;
  homes: Homes;
  platform: NodeJS.Platform;
  searchPath: string;
  apps: Record<Tool, DesktopApp | null>;
}

export function detectTools(context: DetectContext): ToolStatus[] {
  return tools.map((tool) => {
    const home = tool === "claude" ? context.homes.claude : context.homes.codex;
    const app = context.apps[tool];

    if (app || hasBinary(tool, context)) {
      return { tool, state: "installed", home, app };
    }

    return {
      tool,
      state: existsSync(home) ? "config-only" : "not-found",
      home,
      app: null,
    };
  });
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
