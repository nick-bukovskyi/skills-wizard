import "./ReviewTree.css";
import type { Tool } from "../../../../shared/catalog/catalog.schema";
import type { InstallAction } from "../../../../shared/contracts/plan.types";
import { TOOL_NAMES } from "../../components/tool-names";
import { ToolMark } from "../../components/ToolMark";
import { displayPath, folderOf } from "../../format/paths";
import { countKinds } from "./action-counts";
import { FolderNode } from "./FolderNode";

interface ReviewTreeProps {
  tool: Tool;
  actions: InstallAction[];
  homeDir: string;
  platform: NodeJS.Platform;
}

export function ReviewTree({
  tool,
  actions,
  homeDir,
  platform,
}: ReviewTreeProps) {
  const folders = [
    ...new Set(actions.map((action) => folderOf(action.target))),
  ].sort();

  return (
    <section className="tree-card" aria-label={TOOL_NAMES[tool]}>
      <div className="tree-card-head">
        <ToolMark tool={tool} size="small" />
        <h2>{TOOL_NAMES[tool]}</h2>
        <span className="tree-card-words">{toolWords(actions)}</span>
      </div>
      <ul className="group">
        {folders.map((folder) => (
          <FolderNode
            key={folder}
            folder={displayPath(folder, homeDir, platform)}
            actions={actions.filter(
              (action) => folderOf(action.target) === folder,
            )}
          />
        ))}
      </ul>
    </section>
  );
}

function toolWords(actions: readonly InstallAction[]): string {
  const counts = countKinds(actions);

  return [
    { total: counts.create, word: "new" },
    { total: counts.replace, word: "replaced" },
    { total: counts.merge, word: "merged" },
    { total: counts.copy, word: counts.copy === 1 ? "copy" : "copies" },
    { total: counts.keep, word: "kept" },
  ]
    .filter(({ total }) => total > 0)
    .map(({ total, word }) => `${total} ${word}`)
    .join(" · ");
}
