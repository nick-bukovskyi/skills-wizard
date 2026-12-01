import path from "node:path";

import { app } from "electron";

export const snapshotDir = app.isPackaged
  ? path.join(process.resourcesPath, "snapshot")
  : path.join(app.getAppPath(), "snapshot");
