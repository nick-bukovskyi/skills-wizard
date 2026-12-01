import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { Homes } from "../locations/homes";
import { LAST_RUN_FILE } from "./runs.constants";
import { runLogSchema } from "./runs.schema";
import type { Run } from "./runs.types";

const LOG_FILE = "log.json";

export async function readLastRun(homes: Homes): Promise<Run | null> {
  const pointer = path.join(homes.wizard, LAST_RUN_FILE);

  if (!existsSync(pointer)) {
    return null;
  }

  const dir = (await readFile(pointer, "utf8")).trim();
  const log = runLogSchema.parse(
    JSON.parse(await readFile(path.join(dir, LOG_FILE), "utf8")),
  );

  return { dir, log };
}

export function saveLog(run: Run): Promise<void> {
  return writeFile(
    path.join(run.dir, LOG_FILE),
    JSON.stringify(run.log, null, 2),
  );
}
