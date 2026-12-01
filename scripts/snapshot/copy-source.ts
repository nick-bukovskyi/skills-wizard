import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { snapshotPath } from "../../src/engine/locations/target-paths";
import { removeHooks } from "./remove-hooks";
import type { Source } from "./snapshot.types";

const JUNK_FILES = new Set([".DS_Store", "Thumbs.db", "desktop.ini"]);

export async function copySource(
  source: Source,
  outDir: string,
): Promise<void> {
  const destination = snapshotPath(source.item, source.tool, outDir);

  await mkdir(path.dirname(destination), { recursive: true });
  await cp(source.path, destination, {
    recursive: true,
    filter: (file) => !JUNK_FILES.has(path.basename(file)),
  });

  if (source.item.type === "agent" && source.tool === "claude") {
    await writeFile(
      destination,
      removeHooks(await readFile(destination, "utf8")),
    );
  }
}
