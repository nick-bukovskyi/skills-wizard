import { contextBridge, ipcRenderer, type IpcRendererEvent } from "electron";

import type { InstallProgress } from "../shared/contracts/run.types";
import { IPC_CHANNELS } from "../shared/ipc/ipc.constants";
import type { WizardApi } from "../shared/ipc/ipc.types";

const api: WizardApi = {
  platform: process.platform,
  load: () => ipcRenderer.invoke(IPC_CHANNELS.load),
  listConflicts: (request) =>
    ipcRenderer.invoke(IPC_CHANNELS.conflicts, request),
  plan: (request) => ipcRenderer.invoke(IPC_CHANNELS.plan, request),
  install: () => ipcRenderer.invoke(IPC_CHANNELS.install),
  restore: () => ipcRenderer.invoke(IPC_CHANNELS.restore),
  openApp: (tool) => ipcRenderer.invoke(IPC_CHANNELS.openApp, tool),
  showBackup: () => ipcRenderer.invoke(IPC_CHANNELS.showBackup),
  quit: () => ipcRenderer.invoke(IPC_CHANNELS.quit),
  onProgress: (listener) => {
    const forward = (_event: IpcRendererEvent, progress: InstallProgress) =>
      listener(progress);

    ipcRenderer.on(IPC_CHANNELS.progress, forward);

    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.progress, forward);
    };
  },
};

contextBridge.exposeInMainWorld("wizard", api);
