import { useState } from "react";

import "./done.css";
import "./DoneStep.css";
import type { Tool } from "../../../../shared/catalog/catalog.schema";
import type { ToolStatus } from "../../../../shared/contracts/tools.types";
import { TOOL_NAMES } from "../../components/tool-names";
import { ToolMark } from "../../components/ToolMark";
import { displayPath } from "../../format/paths";
import { fileManagerName } from "../../format/platform";
import { plural } from "../../format/text";
import { Collapse } from "../../ui/Collapse";
import { ErrorAlert } from "../../ui/ErrorAlert";
import { installModel, restoreModel } from "./done.model";
import type { DoneOutcome } from "./done.types";
import { DoneHero } from "./DoneHero";
import { DoneSentence } from "./DoneSentence";
import { NextRow } from "./NextRow";
import { ResultFiles } from "./ResultFiles";

interface DoneStepProps {
  outcome: DoneOutcome;
  tools: ToolStatus[];
  homeDir: string;
  platform: NodeJS.Platform;
  now: Date;
  actionError: string | null;
  isBusy: boolean;
  onOpenApp: (tool: Tool) => void;
  onShowBackup: () => void;
  onRestore: () => void;
  onTryAgain: () => void;
}

export function DoneStep({
  outcome,
  tools,
  homeDir,
  platform,
  now,
  actionError,
  isBusy,
  onOpenApp,
  onShowBackup,
  onRestore,
  onTryAgain,
}: DoneStepProps) {
  const [isFilesOpen, setIsFilesOpen] = useState(false);

  const model =
    outcome.kind === "install"
      ? installModel(outcome.result, outcome.plan)
      : restoreModel(outcome.result);
  const failed = outcome.kind === "install" ? outcome.result.failed : null;
  const fileManager = fileManagerName(platform);
  const desktopApps = model.tools.flatMap((tool) => {
    const desktopApp = tools.find((status) => status.tool === tool)?.app;

    return desktopApp ? [{ tool, name: desktopApp.name }] : [];
  });

  return (
    <div className="pane-body done">
      <DoneHero
        tone={model.tone}
        title={doneTitle(outcome, model.doneCount, model.totalCount)}
        sentence={
          <DoneSentence
            outcome={outcome}
            doneCount={model.doneCount}
            now={now}
          />
        }
        toolCounts={model.toolCounts}
        errorDetails={outcome.result.error}
        isRestore={outcome.kind === "restore"}
        isFilesOpen={isFilesOpen}
        onFilesToggle={() => setIsFilesOpen(!isFilesOpen)}
      />

      <Collapse isOpen={isFilesOpen}>
        <ResultFiles
          files={model.files}
          homeDir={homeDir}
          platform={platform}
        />
      </Collapse>

      {actionError && (
        <ErrorAlert title="That did not work" details={actionError} />
      )}

      <h2 className="group-title">What's next</h2>
      <ul className="group next-steps">
        {failed && (
          <>
            <NextRow
              icon="restore"
              title="Restore last backup"
              subline={`Undoes the ${plural(model.doneCount, "finished change")}, so nothing is left half done`}
              isPrimary
            >
              <button
                type="button"
                className="button"
                data-small
                data-primary
                disabled={isBusy}
                onClick={onRestore}
              >
                Restore…
              </button>
            </NextRow>
            <NextRow
              icon="wand"
              title="Try again"
              subline={
                failed.reason === "disk-full"
                  ? "Free up disk space first. Then install again."
                  : "Fix the problem first. Then install again."
              }
            >
              <button
                type="button"
                className="button"
                data-small
                disabled={isBusy}
                onClick={onTryAgain}
              >
                Try again
              </button>
            </NextRow>
          </>
        )}

        {!failed &&
          desktopApps.map(({ tool, name }) => (
            <li key={tool} className="next-row">
              <ToolMark tool={tool} size="medium" />
              <div className="next-main">
                <b>Open {name}</b>
                <span>
                  Start a new {TOOL_NAMES[tool]} session there to use the
                  changes
                </span>
              </div>
              <button
                type="button"
                className="button"
                data-small
                onClick={() => onOpenApp(tool)}
              >
                Open
              </button>
            </li>
          ))}

        <NextRow
          icon="folder"
          title={`Show backup in ${fileManager}`}
          subline={
            <span className="path" title={outcome.result.runDir}>
              {displayPath(outcome.result.runDir, homeDir, platform)}
            </span>
          }
        >
          <button
            type="button"
            className="button"
            data-small
            onClick={onShowBackup}
          >
            Show in {fileManager}
          </button>
        </NextRow>

        {!failed && outcome.kind === "install" && (
          <NextRow
            icon="restore"
            title="Restore last backup"
            subline="If something looks wrong, undo this install"
          >
            <button
              type="button"
              className="button"
              data-small
              disabled={isBusy}
              onClick={onRestore}
            >
              Restore…
            </button>
          </NextRow>
        )}

        {outcome.kind === "restore" && (
          <NextRow
            icon="restore"
            title="Undo this restore"
            subline={`Changed your mind? This puts the ${outcome.undone?.kind ?? "install"} back.`}
          >
            <button
              type="button"
              className="button"
              data-small
              disabled={isBusy}
              onClick={onRestore}
            >
              Undo restore…
            </button>
          </NextRow>
        )}
      </ul>
    </div>
  );
}

function doneTitle(
  outcome: DoneOutcome,
  doneCount: number,
  totalCount: number,
) {
  if (outcome.kind === "install") {
    return outcome.result.failed
      ? `Install stopped after ${doneCount} of ${totalCount} changes`
      : `Installed ${plural(totalCount, "change")}`;
  }

  return outcome.result.skipped.length > 0
    ? `Restored ${doneCount} of ${totalCount} changes`
    : `Restored ${plural(totalCount, "change")}`;
}
