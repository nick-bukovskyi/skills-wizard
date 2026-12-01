import { contextBridge, ipcRenderer } from "electron";

import type { RunResult } from "../engine/apply";
import type { ToolStatus } from "../engine/detect";
import type { InstalledItems } from "../engine/dependencies";
import type { Conflict, ConflictChoice, InstallPlan } from "../engine/plan";
import type { Catalog, Tool } from "../shared/catalog";

export interface WizardState {
  catalog: Catalog;
  tools: ToolStatus[];
  installed: InstalledItems;
  canRestore: boolean;
}

interface SelectionRequest {
  selection: string[];
  targets: Tool[];
}

const api = {
  load: (): Promise<WizardState> => ipcRenderer.invoke("wizard:load"),
  listConflicts: (request: SelectionRequest): Promise<Conflict[]> =>
    ipcRenderer.invoke("wizard:conflicts", request),
  plan: (
    request: SelectionRequest & { resolutions: Record<string, ConflictChoice> },
  ): Promise<InstallPlan> => ipcRenderer.invoke("wizard:plan", request),
  install: (): Promise<RunResult> => ipcRenderer.invoke("wizard:install"),
  restore: (): Promise<RunResult> => ipcRenderer.invoke("wizard:restore"),
};

export type WizardApi = typeof api;

contextBridge.exposeInMainWorld("wizard", api);
