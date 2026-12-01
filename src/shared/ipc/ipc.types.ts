import type { Catalog, Tool } from "../catalog/catalog.schema";
import type { Conflict, InstallPlan } from "../contracts/plan.types";
import type {
  InstallProgress,
  InstallResult,
  LastRun,
  RestoreResult,
} from "../contracts/run.types";
import type { ToolStatus } from "../contracts/tools.types";
import type { InstalledItems } from "../selection/selection.types";
import type { PlanRequest, SelectionRequest } from "./ipc.schema";

export interface WizardState {
  catalog: Catalog;
  tools: ToolStatus[];
  installed: InstalledItems;
  lastRun: LastRun | null;
  homeDir: string;
}

export interface WizardApi {
  platform: NodeJS.Platform;
  load: () => Promise<WizardState>;
  listConflicts: (request: SelectionRequest) => Promise<Conflict[]>;
  plan: (request: PlanRequest) => Promise<InstallPlan>;
  install: () => Promise<InstallResult>;
  restore: () => Promise<RestoreResult>;
  openApp: (tool: Tool) => Promise<void>;
  showBackup: () => Promise<void>;
  quit: () => Promise<void>;
  onProgress: (listener: (progress: InstallProgress) => void) => () => void;
}
