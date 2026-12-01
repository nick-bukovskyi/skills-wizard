import { homedir } from "node:os";

import { app, ipcMain, shell } from "electron";

import { detectTools } from "../engine/detect/detect";
import { applyPlan } from "../engine/install/apply-plan";
import { resolveHomes } from "../engine/locations/homes";
import { listConflicts } from "../engine/plan/conflicts";
import { planInstall } from "../engine/plan/plan-install";
import { scanInstalled } from "../engine/plan/scan-installed";
import { readLastRunSummary } from "../engine/runs/last-run-summary";
import { restoreLastRun } from "../engine/runs/restore";
import { toolSchema } from "../shared/catalog/catalog.schema";
import type { InstallPlan } from "../shared/contracts/plan.types";
import type { ToolStatus } from "../shared/contracts/tools.types";
import { IPC_CHANNELS } from "../shared/ipc/ipc.constants";
import {
  planRequestSchema,
  selectionRequestSchema,
} from "../shared/ipc/ipc.schema";
import type { WizardApi } from "../shared/ipc/ipc.types";
import { loadCatalog } from "./catalog-loader";
import { findDesktopApp, findStoreApp, openStoreApp } from "./environment";
import { snapshotDir } from "./main.constants";

const homes = resolveHomes(homedir(), process.env);

let detectedTools: ToolStatus[] = [];
let reviewedPlan: InstallPlan | null = null;

export function registerIpcHandlers(searchPath: string): void {
  ipcMain.handle(IPC_CHANNELS.load, async (): ReturnType<WizardApi["load"]> => {
    const loadedCatalog = await loadCatalog();

    detectedTools = detectTools({
      homeDir: homedir(),
      homes,
      platform: process.platform,
      searchPath,
      apps: {
        claude: await findDesktopApp("claude://"),
        // The ChatGPT app that replaced the Codex app kept the OpenAI.Codex package name
        codex:
          (await findDesktopApp("codex://")) ??
          (await findStoreApp("OpenAI.Codex")),
      },
    });

    return {
      catalog: loadedCatalog,
      tools: detectedTools,
      installed: scanInstalled(loadedCatalog, homes),
      lastRun: await readLastRunSummary(homes),
      homeDir: homedir(),
    };
  });

  ipcMain.handle(
    IPC_CHANNELS.conflicts,
    async (
      _event,
      request: unknown,
    ): ReturnType<WizardApi["listConflicts"]> => {
      const { selection, targets } = selectionRequestSchema.parse(request);
      const loadedCatalog = await loadCatalog();

      return listConflicts(
        loadedCatalog,
        selection,
        targets,
        scanInstalled(loadedCatalog, homes),
        homes,
      );
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.plan,
    async (_event, request: unknown): ReturnType<WizardApi["plan"]> => {
      const { selection, targets, resolutions } =
        planRequestSchema.parse(request);

      reviewedPlan = planInstall({
        catalog: await loadCatalog(),
        selection,
        targets,
        resolutions,
        homes,
        snapshotDir,
      });

      return reviewedPlan;
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.install,
    async (event): ReturnType<WizardApi["install"]> => {
      if (!reviewedPlan) {
        throw new Error("Review the changes before you install");
      }

      const plan = reviewedPlan;

      reviewedPlan = null;

      return applyPlan(plan, homes, new Date(), (progress) => {
        if (!event.sender.isDestroyed()) {
          event.sender.send(IPC_CHANNELS.progress, progress);
        }
      });
    },
  );

  ipcMain.handle(IPC_CHANNELS.restore, (): ReturnType<WizardApi["restore"]> =>
    restoreLastRun(homes, new Date()),
  );

  ipcMain.handle(
    IPC_CHANNELS.openApp,
    async (_event, request: unknown): ReturnType<WizardApi["openApp"]> => {
      const tool = toolSchema.parse(request);
      const desktopApp = detectedTools.find(
        (status) => status.tool === tool,
      )?.app;

      if (!desktopApp) {
        throw new Error(`No desktop app was found for ${tool}`);
      }

      if (desktopApp.kind === "store") {
        openStoreApp(desktopApp.appId);
        return;
      }

      const failure = await shell.openPath(desktopApp.path);

      if (failure) {
        throw new Error(failure);
      }
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.showBackup,
    async (): ReturnType<WizardApi["showBackup"]> => {
      const lastRun = await readLastRunSummary(homes);

      if (!lastRun) {
        throw new Error("There is no backup yet");
      }

      shell.showItemInFolder(lastRun.dir);
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.quit,
    (): Awaited<ReturnType<WizardApi["quit"]>> => app.quit(),
  );
}
