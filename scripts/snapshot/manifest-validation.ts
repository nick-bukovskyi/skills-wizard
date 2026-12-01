import type { ManifestItem } from "./manifest";

export function validateManifest(manifest: readonly ManifestItem[]): string[] {
  const ids = new Set(manifest.map((item) => item.id));
  const problems: string[] = [];

  if (ids.size !== manifest.length) {
    problems.push("the manifest lists the same id more than once");
  }

  for (const item of manifest) {
    if (item.title.trim() === "") {
      problems.push(`${item.id}: the title is empty`);
    }

    if (item.summary.trim() === "") {
      problems.push(`${item.id}: the summary is empty`);
    }

    if (item.tools.length === 0) {
      problems.push(`${item.id}: no tool is listed`);
    }

    for (const dependencyId of [
      ...(item.requires ?? []),
      ...(item.suggests ?? []),
    ]) {
      if (!ids.has(dependencyId)) {
        problems.push(
          `${item.id}: depends on "${dependencyId}", which is not in the manifest`,
        );
      }
    }
  }

  return problems;
}
