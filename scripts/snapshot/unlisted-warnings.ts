import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import path from "node:path";

import type { Homes } from "../../src/engine/locations/homes";
import type { Tool } from "../../src/shared/catalog/catalog.schema";
import type { ManifestItem } from "./manifest";

export async function findUnlisted(
  manifest: readonly ManifestItem[],
  homes: Homes,
): Promise<string[]> {
  const listed = (type: ManifestItem["type"], tool: Tool) =>
    new Set(
      manifest
        .filter((item) => item.type === type && item.tools.includes(tool))
        .map((item) => item.id),
    );

  const locations = [
    {
      dir: path.join(homes.claude, "skills"),
      extension: "",
      ids: listed("skill", "claude"),
      tool: "claude",
    },
    {
      dir: path.join(homes.agents, "skills"),
      extension: "",
      ids: listed("skill", "codex"),
      tool: "codex",
    },
    {
      dir: path.join(homes.claude, "agents"),
      extension: ".md",
      ids: listed("agent", "claude"),
      tool: "claude",
    },
    {
      dir: path.join(homes.codex, "agents"),
      extension: ".toml",
      ids: listed("agent", "codex"),
      tool: "codex",
    },
  ];
  const warnings: string[] = [];

  for (const location of locations) {
    if (!existsSync(location.dir)) {
      continue;
    }

    for (const entry of await readdir(location.dir)) {
      const id = path.basename(entry, location.extension);
      const isCandidate =
        !entry.startsWith(".") && entry.endsWith(location.extension);

      if (isCandidate && !location.ids.has(id)) {
        warnings.push(
          `${path.join(location.dir, entry)} is not in the manifest and was skipped (${location.tool})`,
        );
      }
    }
  }

  return warnings;
}
