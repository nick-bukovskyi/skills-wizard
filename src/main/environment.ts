import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";

import { app } from "electron";
import { z } from "zod";

import type { DesktopApp } from "../shared/contracts/tools.types";

const startAppSchema = z.object({ Name: z.string(), AppID: z.string() });

export async function findDesktopApp(
  protocol: string,
): Promise<DesktopApp | null> {
  try {
    const { name, path: appPath } =
      await app.getApplicationInfoForProtocol(protocol);

    return {
      kind: "installed",
      name: name.replace(/\.(app|exe)$/i, ""),
      path: appPath,
    };
  } catch {
    return null;
  }
}

// Electron's protocol lookup only reads HKEY_CLASSES_ROOT, where Microsoft Store apps register no protocols, so they are found by package name
export async function findStoreApp(
  packageName: string,
): Promise<DesktopApp | null> {
  if (process.platform !== "win32") {
    return null;
  }

  try {
    const { stdout } = await promisify(execFile)(
      "powershell.exe",
      [
        "-NoProfile",
        "-NonInteractive",
        "-Command",
        `Get-StartApps | Where-Object AppID -like '${packageName}_*' | Select-Object -First 1 Name, AppID | ConvertTo-Json`,
      ],
      { timeout: 10000 },
    );

    if (!stdout.trim()) {
      return null;
    }

    const startApp = startAppSchema.parse(JSON.parse(stdout));

    return { kind: "store", name: startApp.Name, appId: startApp.AppID };
  } catch {
    return null;
  }
}

export function openStoreApp(appId: string): void {
  // explorer.exe exits with code 1 even when the app opens, so its result says nothing
  execFile("explorer.exe", [`shell:AppsFolder\\${appId}`], () => {});
}

export async function loginShellPath(): Promise<string> {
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
