import { readFile } from "node:fs/promises";
import path from "node:path";

import { CATALOG_FILE } from "../shared/catalog/catalog.constants";
import { catalogSchema, type Catalog } from "../shared/catalog/catalog.schema";
import { snapshotDir } from "./main.constants";

let catalog: Catalog | null = null;

export async function loadCatalog(): Promise<Catalog> {
  if (catalog) {
    return catalog;
  }

  const catalogPath = path.join(snapshotDir, CATALOG_FILE);

  try {
    catalog = catalogSchema.parse(
      JSON.parse(await readFile(catalogPath, "utf8")),
    );
  } catch (error) {
    throw new Error(
      `${catalogPath} could not be read: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error },
    );
  }

  return catalog;
}
