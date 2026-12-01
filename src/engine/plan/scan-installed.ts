import { existsSync } from "node:fs";

import { isAvailableFor } from "../../shared/catalog/availability";
import { tools } from "../../shared/catalog/catalog.constants";
import type { Catalog } from "../../shared/catalog/catalog.schema";
import type { InstalledItems } from "../../shared/selection/selection.types";
import type { Homes } from "../locations/homes";
import { targetPath } from "../locations/target-paths";

export function scanInstalled(catalog: Catalog, homes: Homes): InstalledItems {
  const installed: InstalledItems = { claude: [], codex: [] };

  for (const tool of tools) {
    for (const item of catalog.items) {
      if (
        isAvailableFor(item, tool) &&
        existsSync(targetPath(item, tool, homes))
      ) {
        installed[tool].push(item.id);
      }
    }
  }

  return installed;
}
