import { app } from "electron";

import { loginShellPath } from "./environment";
import { registerIpcHandlers } from "./ipc-handlers";
import { createWindow } from "./window";

app.on("window-all-closed", () => app.quit());

// Electron fires "ready" only after the ESM entry finishes evaluating, so a top-level await on it never resolves
app.whenReady().then(startWizard, (error: unknown) => {
  console.error(error);
  app.exit(1);
});

async function startWizard(): Promise<void> {
  const searchPath = await loginShellPath();

  registerIpcHandlers(searchPath);

  await createWindow();
}
