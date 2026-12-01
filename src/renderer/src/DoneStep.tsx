import type { RunResult } from "../../engine/apply";
import type { InstallPlan } from "../../engine/plan";
import { fileName, TOOL_NAMES } from "./labels";

interface DoneStepProps {
  result: RunResult;
  plan: InstallPlan | null;
  isBusy: boolean;
  onRestore: () => void;
  onStartOver: () => void;
}

export function DoneStep({
  result,
  plan,
  isBusy,
  onRestore,
  onStartOver,
}: DoneStepProps) {
  const finishedTargets = new Set(
    result.entries
      .filter((entry) => entry.status === "done")
      .map((entry) => entry.target),
  );
  const writtenActions =
    plan?.actions.filter((action) => action.kind !== "keep") ?? [];

  return (
    <section aria-labelledby="done-title">
      <h2 id="done-title">{doneTitle(result, plan)}</h2>

      {result.error ? (
        <div className="error" role="alert">
          <p>{result.error}</p>
          <p>
            Finished {finishedTargets.size} of{" "}
            {plan ? writtenActions.length : result.entries.length} changes. Use
            Restore last backup to undo the finished part.
          </p>
        </div>
      ) : (
        <p className="lead" role="status">
          Start a new Claude Code or Codex session to load the changes.
        </p>
      )}

      {plan && (
        <ul className="card-list compact">
          {writtenActions.map((action) => (
            <li key={action.target} className="card">
              <span className="item-name">
                {action.kind === "copy"
                  ? fileName(action.target)
                  : action.itemId}
              </span>{" "}
              · {TOOL_NAMES[action.tool]} ·{" "}
              {finishedTargets.has(action.target) ? "Done" : "Not done"}
            </li>
          ))}
        </ul>
      )}

      <p className="muted">
        Backup and log: <span className="mono">{result.runDir}</span>
      </p>

      <footer className="step-actions">
        <button
          type="button"
          className="secondary"
          disabled={isBusy}
          onClick={onRestore}
        >
          Restore last backup
        </button>
        <button type="button" disabled={isBusy} onClick={onStartOver}>
          Start over
        </button>
      </footer>
    </section>
  );
}

function doneTitle(result: RunResult, plan: InstallPlan | null): string {
  if (result.error) {
    return plan ? "Install stopped" : "Restored with skipped items";
  }

  return plan ? "Installed" : "Restored";
}
