import { rm, writeFile } from "node:fs/promises";
import path from "node:path";

import type { Homes } from "../../src/engine/locations/homes";
import { targetPath } from "../../src/engine/locations/target-paths";
import { CATALOG_FILE } from "../../src/shared/catalog/catalog.constants";
import type {
  Catalog,
  CatalogItem,
} from "../../src/shared/catalog/catalog.schema";
import { copySource } from "./copy-source";
import type { ManifestItem } from "./manifest";
import { validateManifest } from "./manifest-validation";
import { isManualOnly } from "./manual-only";
import type { Source } from "./snapshot.types";
import { validateSources } from "./source-validation";
import { findUnlisted } from "./unlisted-warnings";

export interface CollectOptions {
  manifest: readonly ManifestItem[];
  homes: Homes;
  outDir: string;
  version: string;
  buildDate: string;
}

export interface CollectReport {
  warnings: string[];
}

export async function collectSnapshot(
  options: CollectOptions,
): Promise<CollectReport> {
  const { manifest, homes, outDir, version, buildDate } = options;

  const sources = manifest.flatMap((item) =>
    item.tools.map((tool): Source => ({
      item,
      tool,
      path: targetPath(item, tool, homes),
    })),
  );
  const problems = [
    ...validateManifest(manifest),
    ...(await validateSources(sources)),
  ];

  if (problems.length > 0) {
    throw new Error(
      `The snapshot cannot be built:\n- ${problems.join("\n- ")}`,
    );
  }

  await rm(outDir, { recursive: true, force: true });

  const variants = new Map<string, CatalogItem["variants"]>();

  for (const source of sources) {
    await copySource(source, outDir);

    const itemVariants = variants.get(source.item.id) ?? {};

    itemVariants[source.tool] =
      source.item.type === "skill"
        ? { manualOnly: await isManualOnly(source) }
        : {};
    variants.set(source.item.id, itemVariants);
  }

  const catalog: Catalog = {
    version,
    buildDate,
    items: manifest.map((item) => ({
      id: item.id,
      title: item.title,
      type: item.type,
      summary: item.summary,
      requires: item.requires ?? [],
      suggests: item.suggests ?? [],
      variants: variants.get(item.id) ?? {},
    })),
  };

  await writeFile(
    path.join(outDir, CATALOG_FILE),
    JSON.stringify(catalog, null, 2),
  );

  return { warnings: await findUnlisted(manifest, homes) };
}
