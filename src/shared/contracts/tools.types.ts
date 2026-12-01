import type { Tool } from "../catalog/catalog.schema";

export type ToolState = "installed" | "config-only" | "not-found";

export type DesktopApp = InstalledApp | StoreApp;

export interface ToolStatus {
  tool: Tool;
  state: ToolState;
  home: string;
  app: DesktopApp | null;
}

interface InstalledApp {
  kind: "installed";
  name: string;
  path: string;
}

interface StoreApp {
  kind: "store";
  name: string;
  appId: string;
}
