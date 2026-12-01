import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

import { app, BrowserWindow, ipcMain } from "electron";
import { z } from "zod";

import { applyPlan, hasRestorableRun, restoreLastRun } from "../engine/apply";
import { detectTools } from "../engine/detect";
import { resolveHomes } from "../engine/locations";
import {
  listConflicts,
  planInstall,
  scanInstalled,
  type InstallPlan,
} from "../engine/plan";
import { CATALOG_FILE, catalogSchema, toolSchema } from "../shared/catalog";

const selectionSchema = z.object({
  selection: z.array(z.string()),
  targets: z.array(toolSchema),
});
const planRequestSchema = selectionSchema.extend({
  resolutions: z.record(
    z.string(),
    z.enum(["replace", "copy", "merge", "keep"]),
  ),
});

const snapshotDir = app.isPackaged
  ? path.join(process.resourcesPath, "snapshot")
  : path.join(app.getAppPath(), "snapshot");
const homes = resolveHomes(homedir(), process.env);

let reviewedPlan: InstallPlan | null = null;

app.on("window-all-closed", () => app.quit());

// Electron fires "ready" only after the ESM entry finishes evaluating, so a top-level await on it never resolves
app.whenReady().then(startWizard, (error: unknown) => {
  console.error(error);
  app.exit(1);
});

async function startWizard(): Promise<void> {
  const catalog = catalogSchema.parse(
    JSON.parse(await readFile(path.join(snapshotDir, CATALOG_FILE), "utf8")),
  );
  const searchPath = await loginShellPath();

  ipcMain.handle("wizard:load", async () => ({
    catalog,
    tools: detectTools({
      homeDir: homedir(),
      homes,
      platform: process.platform,
      searchPath,
      applicationsDir: "/Applications",
      localAppData: process.env.LOCALAPPDATA,
    }),
    installed: scanInstalled(catalog, homes),
    canRestore: await hasRestorableRun(homes),
  }));

  ipcMain.handle("wizard:conflicts", (_event, request: unknown) => {
    const { selection, targets } = selectionSchema.parse(request);

    return listConflicts(
      catalog,
      selection,
      targets,
      scanInstalled(catalog, homes),
      homes,
    );
  });

  ipcMain.handle("wizard:plan", (_event, request: unknown) => {
    const { selection, targets, resolutions } =
      planRequestSchema.parse(request);

    reviewedPlan = planInstall({
      catalog,
      selection,
      targets,
      resolutions,
      homes,
      snapshotDir,
    });

    return reviewedPlan;
  });

  ipcMain.handle("wizard:install", async () => {
    if (!reviewedPlan) {
      throw new Error("Review the changes before you install");
    }

    const plan = reviewedPlan;

    reviewedPlan = null;

    return applyPlan(plan, homes, new Date());
  });

  ipcMain.handle("wizard:restore", () => restoreLastRun(homes, new Date()));

  await createWindow();
}

async function createWindow(): Promise<void> {
  const window = new BrowserWindow({
    width: 900,
    height: 720,
    minWidth: 640,
    minHeight: 520,
    title: "Skills Wizard",
    webPreferences: {
      preload: path.join(import.meta.dirname, "../preload/index.cjs"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });

  if (process.env.ELECTRON_RENDERER_URL) {
    await window.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    await window.loadFile(
      path.join(import.meta.dirname, "../renderer/index.html"),
    );
  }
}

async function loginShellPath(): Promise<string> {
  const inheritedPath = process.env.PATH ?? "";

  if (process.platform === "win32") {
    return inheritedPath;
  }

  // Apps opened from Finder do not inherit the PATH that shell profiles set, such as nvm's bin folder
  try {
    const { stdout } = await promisify(execFile)(
      process.env.SHELL ?? "/bin/zsh",
      ["-ilc", 'printf "%s" "$PATH"'],
      {
        timeout: 5000,
      },
    );

    return [stdout.trim().split("\n").at(-1) ?? "", inheritedPath].join(
      path.delimiter,
    );
  } catch {
    return inheritedPath;
  }
}
