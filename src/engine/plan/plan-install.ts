import { existsSync } from "node:fs";

import type { Catalog, Tool } from "../../shared/catalog/catalog.schema";
import type { ConflictChoice } from "../../shared/contracts/plan.schema";
import type {
  InstallAction,
  InstallPlan,
} from "../../shared/contracts/plan.types";
import { selectedTargets } from "../../shared/selection/selection";
import type { Homes } from "../locations/homes";
import { snapshotPath, targetPath } from "../locations/target-paths";
import { conflictChoices } from "./conflict-choices";
import { conflictKey } from "./conflicts";
import { firstFreeNumber, numberedPath } from "./copy-numbering";

export interface InstallRequest {
  catalog: Catalog;
  selection: readonly string[];
  targets: readonly Tool[];
  resolutions: Readonly<Record<string, ConflictChoice>>;
  homes: Homes;
  snapshotDir: string;
}

export function planInstall(request: InstallRequest): InstallPlan {
  const { catalog, selection, targets, resolutions, homes, snapshotDir } =
    request;

  const actions = selectedTargets(catalog, selection, targets).map(
    ({ item, tool }): InstallAction => {
      const base = {
        itemId: item.id,
        type: item.type,
        tool,
        source: snapshotPath(item, tool, snapshotDir),
        target: targetPath(item, tool, homes),
      };

      if (!existsSync(base.target)) {
        return { ...base, kind: "create" };
      }

      const choice = resolutions[conflictKey(tool, item.id)];

      if (!choice || !conflictChoices(item.type).includes(choice)) {
        throw new Error(
          `Choose what to do with the existing ${item.id} for ${tool}`,
        );
      }

      if (choice !== "copy") {
        return { ...base, kind: choice };
      }

      const copyNumber = firstFreeNumber(base.target);

      return {
        ...base,
        kind: "copy",
        target: numberedPath(base.target, copyNumber),
        copyName: `${item.id}-${copyNumber}`,
      };
    },
  );

  return { version: catalog.version, buildDate: catalog.buildDate, actions };
}
