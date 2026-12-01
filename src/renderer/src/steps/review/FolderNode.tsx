import { motion } from "motion/react";
import { useState } from "react";

import "./FolderNode.css";
import type { InstallAction } from "../../../../shared/contracts/plan.types";
import { ActionPill } from "../../components/ActionPill";
import { TypeIcon } from "../../components/TypeIcon";
import { fileName } from "../../format/paths";
import { plural } from "../../format/text";
import { quick } from "../../theme/motion";
import { Collapse } from "../../ui/Collapse";
import { Icon } from "../../ui/Icon";
import { Tooltip } from "../../ui/Tooltip";
import { countKinds } from "./action-counts";

interface FolderNodeProps {
  folder: string;
  actions: InstallAction[];
}

const SINGLE_FILE_WORDS: Record<InstallAction["kind"], string> = {
  create: "new",
  replace: "replaces yours",
  merge: "merged into yours",
  copy: "saved as a copy",
  keep: "kept as is",
};

export function FolderNode({ folder, actions }: FolderNodeProps) {
  const [isOpen, setIsOpen] = useState(
    actions.some((action) => action.kind !== "create"),
  );

  return (
    <li className="tree-node">
      <button
        type="button"
        className="tree-folder"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <motion.span
          className="tree-chevron"
          initial={false}
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={quick}
        >
          <Icon name="chevron" />
        </motion.span>
        <span className="tree-folder-icon">
          <Icon name="folder" />
        </span>
        <span className="tree-path">{folder}</span>
        <span className="count">{folderWords(actions)}</span>
      </button>
      <Collapse isOpen={isOpen}>
        <ul className="tree-files">
          {actions.map((action) => (
            <li key={action.target} className="tree-file">
              <TypeIcon type={action.type} />
              <Tooltip text={action.target} placement="below">
                <span className="tree-file-name">
                  {fileName(action.target)}
                </span>
              </Tooltip>
              <span className="grow" />
              <ActionPill action={action} />
            </li>
          ))}
        </ul>
      </Collapse>
    </li>
  );
}

function folderWords(actions: readonly InstallAction[]): string {
  const counts = countKinds(actions);
  const [onlyAction] = actions;

  if (counts.create === actions.length) {
    return plural(actions.length, "new file");
  }

  if (actions.length === 1 && onlyAction) {
    return `1 file, ${SINGLE_FILE_WORDS[onlyAction.kind]}`;
  }

  const parts = [
    { total: counts.create, words: `${counts.create} new` },
    {
      total: counts.replace,
      words: `${counts.replace} ${counts.replace === 1 ? "replaces" : "replace"} yours`,
    },
    { total: counts.merge, words: `${counts.merge} merged into yours` },
    {
      total: counts.copy,
      words: `${counts.copy} saved as ${counts.copy === 1 ? "a copy" : "copies"}`,
    },
    { total: counts.keep, words: `${counts.keep} kept as is` },
  ]
    .filter(({ total }) => total > 0)
    .map(({ words }) => words);

  return `${plural(actions.length, "file")}: ${parts.join(", ")}`;
}
