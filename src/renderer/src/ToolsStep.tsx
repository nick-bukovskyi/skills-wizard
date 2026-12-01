import type { ToolState, ToolStatus } from "../../engine/detect";
import type { Tool } from "../../shared/catalog";
import { TOOL_NAMES } from "./labels";

interface ToolsStepProps {
  tools: ToolStatus[];
  targets: Tool[];
  canRestore: boolean;
  isBusy: boolean;
  onTargetsChange: (targets: Tool[]) => void;
  onRestore: () => void;
  onNext: () => void;
}

const STATE_TEXT: Record<ToolState, string> = {
  installed: "Installed",
  "config-only": "Settings folder found, but the app or CLI was not found",
  "not-found":
    "Not installed. You can still add the files, and they will work once you install it",
};

export function ToolsStep({
  tools,
  targets,
  canRestore,
  isBusy,
  onTargetsChange,
  onRestore,
  onNext,
}: ToolsStepProps) {
  function handleToggle(tool: Tool, isChecked: boolean) {
    onTargetsChange(
      isChecked
        ? [...targets, tool]
        : targets.filter((target) => target !== tool),
    );
  }

  return (
    <section aria-labelledby="tools-title">
      <h2 id="tools-title">Where should the files go?</h2>
      <p className="lead">
        Pick the tools to install into. Detected tools are already selected.
      </p>

      <ul className="card-list">
        {tools.map((status) => (
          <li key={status.tool} className="card">
            <label className="check-row">
              <input
                type="checkbox"
                checked={targets.includes(status.tool)}
                onChange={(event) =>
                  handleToggle(status.tool, event.target.checked)
                }
              />
              <span className="item-name">{TOOL_NAMES[status.tool]}</span>
              <span className={`badge badge-${status.state}`}>
                {STATE_TEXT[status.state]}
              </span>
            </label>
            <p className="muted mono">{status.home}</p>
          </li>
        ))}
      </ul>

      <footer className="step-actions">
        {canRestore && (
          <button
            type="button"
            className="secondary"
            disabled={isBusy}
            onClick={onRestore}
          >
            Restore last backup
          </button>
        )}
        <button
          type="button"
          disabled={isBusy || targets.length === 0}
          onClick={onNext}
        >
          Next
        </button>
      </footer>
    </section>
  );
}
