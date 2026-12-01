import type { Tool } from "../catalog/catalog.schema";

export type ToolState = "installed" | "config-only" | "not-found";

export interface DesktopApp {
  name: string;
  path: string;
}

export interface ToolStatus {
  tool: Tool;
  state: ToolState;
  home: string;
  app: DesktopApp | null;
}
