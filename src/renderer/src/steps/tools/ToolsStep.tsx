import "./ToolsStep.css";
import { tools as allTools } from "../../../../shared/catalog/catalog.constants";
import type { Tool } from "../../../../shared/catalog/catalog.schema";
import type { LastRun } from "../../../../shared/contracts/run.types";
import type { ToolStatus } from "../../../../shared/contracts/tools.types";
import { ActionBar } from "../../components/ActionBar";
import { Reason } from "../../components/Reason";
import { TOOL_NAMES } from "../../components/tool-names";
import { ToolMark } from "../../components/ToolMark";
import { displayPath } from "../../format/paths";
import { deviceName } from "../../format/platform";
import { runTimeText } from "../../format/time";
import { Icon } from "../../ui/Icon";
import { Switch } from "../../ui/Switch";

interface ToolsStepProps {
  tools: ToolStatus[];
  targets: Tool[];
  lastRun: LastRun | null;
  loadedAt: Date;
  homeDir: string;
  platform: NodeJS.Platform;
  onTargetsChange: (targets: Tool[]) => void;
  onRestore: () => void;
  onNext: () => void;
}

export function ToolsStep({
  tools,
  targets,
  lastRun,
  loadedAt,
  homeDir,
  platform,
  onTargetsChange,
  onRestore,
  onNext,
}: ToolsStepProps) {
  const device = deviceName(platform);
  const isNoneInstalled = tools.every((status) => status.state !== "installed");

  function handleToggle(tool: Tool) {
    onTargetsChange(
      targets.includes(tool)
        ? targets.filter((target) => target !== tool)
        : allTools.filter(
            (candidate) => candidate === tool || targets.includes(candidate),
          ),
    );
  }

  return (
    <>
      <header className="pane-head">
        <h1>Where should the files go?</h1>
        <p>
          {isNoneInstalled
            ? `Neither tool is installed on this ${device}. You can still turn one on: files go in place and work once you install it.`
            : `Turn on the tools to install into. Tools found on this ${device} are already on.`}
        </p>
      </header>

      <div className="pane-body">
        <h2 className="group-title">Tools</h2>
        <ul className="group">
          {tools.map((status) => (
            <li key={status.tool} className="row">
              <ToolMark tool={status.tool} size="large" />
              <div className="row-main">
                <div className="row-title">{TOOL_NAMES[status.tool]}</div>
                <div className="row-sub status-line">
                  <span className="dot" data-state={status.state} />
                  {status.state === "installed" && "Installed"}
                  {status.state === "config-only" && (
                    <span title="The app was not found. Files still go in place.">
                      Settings folder only
                    </span>
                  )}
                  {status.state === "not-found" &&
                    `Not found on this ${device}`}
                  <span className="separator" />
                  <span className="path" title={status.home}>
                    {displayPath(status.home, homeDir, platform)}
                  </span>
                </div>
                {status.state !== "installed" &&
                  targets.includes(status.tool) && (
                    <div className="row-sub warning-text">
                      {TOOL_NAMES[status.tool]} is not installed. The files go
                      in place and start to work once you install it.
                    </div>
                  )}
              </div>
              <Switch
                isOn={targets.includes(status.tool)}
                label={`Install into ${TOOL_NAMES[status.tool]}`}
                onToggle={() => handleToggle(status.tool)}
              />
            </li>
          ))}
        </ul>

        <h2 className="group-title">Backup</h2>
        <div className="group">
          <div className="row" data-muted={!lastRun || undefined}>
            <span className="row-icon">
              <Icon name="restore" />
            </span>
            <div className="row-main">
              <div className="row-title">
                {lastRun ? "Restore last backup" : "No backup yet"}
              </div>
              <div className="row-sub">
                {lastRun
                  ? `Undo the last ${lastRun.kind}, ${runTimeText(lastRun.startedAt, loadedAt)}`
                  : "Every install makes one first, so you can undo it here"}
              </div>
            </div>
            <button
              type="button"
              className="button"
              data-small
              disabled={!lastRun}
              onClick={onRestore}
            >
              Restore…
            </button>
          </div>
        </div>
      </div>

      <ActionBar
        notice={
          targets.length === 0 && (
            <Reason key="no-tool" text="Turn on at least one tool" />
          )
        }
      >
        <button
          type="button"
          className="button"
          data-primary
          disabled={targets.length === 0}
          onClick={onNext}
        >
          Next
        </button>
      </ActionBar>
    </>
  );
}
