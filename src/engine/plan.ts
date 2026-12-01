import { existsSync } from "node:fs";
import path from "node:path";

import {
  isAvailableFor,
  tools,
  type Catalog,
  type ItemType,
  type Tool,
} from "../shared/catalog";
import type { InstalledItems } from "./dependencies";
import { snapshotPath, targetPath, type Homes } from "./locations";

export type ConflictChoice = "replace" | "copy" | "merge" | "keep";

export interface Conflict {
  key: string;
  itemId: string;
  tool: Tool;
  target: string;
  choices: ConflictChoice[];
}

interface ActionBase {
  itemId: string;
  type: ItemType;
  tool: Tool;
  source: string;
  target: string;
}

export type InstallAction =
  | (ActionBase & { kind: "create" | "replace" | "merge" | "keep" })
  | (ActionBase & { kind: "copy"; copyName: string });

export interface InstallPlan {
  version: string;
  buildDate: string;
  actions: InstallAction[];
}

export interface InstallRequest {
  catalog: Catalog;
  selection: readonly string[];
  targets: readonly Tool[];
  resolutions: Readonly<Record<string, ConflictChoice>>;
  homes: Homes;
  snapshotDir: string;
}

export function conflictKey(tool: Tool, itemId: string): string {
  return `${tool}:${itemId}`;
}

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

export function listConflicts(
  catalog: Catalog,
  selection: readonly string[],
  targets: readonly Tool[],
  installed: InstalledItems,
  homes: Homes,
): Conflict[] {
  return selectedPairs(catalog, selection, targets)
    .filter(({ item, tool }) => installed[tool].includes(item.id))
    .map(({ item, tool }) => ({
      key: conflictKey(tool, item.id),
      itemId: item.id,
      tool,
      target: targetPath(item, tool, homes),
      choices: conflictChoices(item.type),
    }));
}

export function planInstall(request: InstallRequest): InstallPlan {
  const { catalog, selection, targets, resolutions, homes, snapshotDir } =
    request;

  const actions = selectedPairs(catalog, selection, targets).map(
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

function conflictChoices(type: ItemType): ConflictChoice[] {
  switch (type) {
    case "skill":
    case "agent":
      return ["replace", "copy"];
    case "rules":
      return ["replace", "copy", "merge"];
    case "standard":
      return ["replace", "keep"];
  }
}

function selectedPairs(
  catalog: Catalog,
  selection: readonly string[],
  targets: readonly Tool[],
) {
  return catalog.items
    .filter((item) => selection.includes(item.id))
    .flatMap((item) =>
      targets
        .filter((tool) => isAvailableFor(item, tool))
        .map((tool) => ({ item, tool })),
    );
}

function firstFreeNumber(target: string): number {
  let copyNumber = 1;

  while (existsSync(numberedPath(target, copyNumber))) {
    copyNumber += 1;
  }

  return copyNumber;
}

function numberedPath(target: string, copyNumber: number): string {
  const extension = path.extname(target);

  return path.join(
    path.dirname(target),
    `${path.basename(target, extension)}-${copyNumber}${extension}`,
  );
}
