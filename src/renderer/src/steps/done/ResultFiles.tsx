import "./ResultFiles.css";
import { ActionPill } from "../../components/ActionPill";
import { TOOL_NAMES } from "../../components/tool-names";
import { displayPath } from "../../format/paths";
import { Icon } from "../../ui/Icon";
import type { FileResult } from "./done.types";

interface ResultFilesProps {
  files: FileResult[];
  homeDir: string;
  platform: NodeJS.Platform;
}

export function ResultFiles({ files, homeDir, platform }: ResultFilesProps) {
  return (
    <ul className="group result-files">
      {files.map((file) => (
        <li key={file.key} className="result-row" data-status={file.status}>
          <span className="result-status">
            {file.status === "done" && <Icon name="check-circle" />}
            {file.status === "failed" && <Icon name="x-circle" />}
            {(file.status === "not-attempted" || file.status === "skipped") && (
              <Icon name="minus-circle" />
            )}
          </span>
          <span className="result-name">{file.name}</span>
          {file.action && <ActionPill action={file.action} />}
          <span className="tool-tag">{TOOL_NAMES[file.tool]}</span>
          {file.note && <span className="result-note">{file.note}</span>}
          <span className="path" title={file.target}>
            {displayPath(file.target, homeDir, platform)}
          </span>
        </li>
      ))}
    </ul>
  );
}
