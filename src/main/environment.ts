import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";

import { app } from "electron";

import type { DesktopApp } from "../shared/contracts/tools.types";

export async function findDesktopApp(
  protocol: string,
): Promise<DesktopApp | null> {
  try {
    const { name, path: appPath } =
      await app.getApplicationInfoForProtocol(protocol);

    return { name: name.replace(/\.(app|exe)$/i, ""), path: appPath };
  } catch {
    return null;
  }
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
