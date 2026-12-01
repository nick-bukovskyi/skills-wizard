import type { InstallAction, InstallPlan } from "../../engine/plan";
import { tools } from "../../shared/catalog";
import { fileName, TOOL_NAMES } from "./labels";

interface ReviewStepProps {
  plan: InstallPlan;
  isBusy: boolean;
  onBack: () => void;
  onInstall: () => void;
}

export function ReviewStep({
  plan,
  isBusy,
  onBack,
  onInstall,
}: ReviewStepProps) {
  return (
    <section aria-labelledby="review-title">
      <h2 id="review-title">Review the changes</h2>
      <p className="lead">Nothing is written until you click Install.</p>

      {tools.map((tool) => {
        const toolActions = plan.actions.filter(
          (action) => action.tool === tool,
        );

        return (
          toolActions.length > 0 && (
            <section key={tool} aria-label={TOOL_NAMES[tool]}>
              <h3>{TOOL_NAMES[tool]}</h3>
              <table className="review-table">
                <thead>
                  <tr>
                    <th scope="col">Item</th>
                    <th scope="col">Change</th>
                    <th scope="col">Location</th>
                  </tr>
                </thead>
                <tbody>
                  {toolActions.map((action) => (
                    <tr key={action.target}>
                      <td className="item-name">{action.itemId}</td>
                      <td>{actionText(action)}</td>
                      <td className="mono muted">{action.target}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )
        );
      })}

      <footer className="step-actions">
        <button
          type="button"
          className="secondary"
          disabled={isBusy}
          onClick={onBack}
        >
          Back
        </button>
        <button type="button" disabled={isBusy} onClick={onInstall}>
          {isBusy ? "Installing…" : "Install"}
        </button>
      </footer>
    </section>
  );
}

function actionText(action: InstallAction): string {
  switch (action.kind) {
    case "create":
      return "Add";
    case "replace":
      return "Replace (backed up first)";
    case "copy":
      return action.type === "rules"
        ? `Save as ${fileName(action.target)} (saved, not loaded)`
        : `Add as copy ${fileName(action.target)}`;
    case "merge":
      return "Merge into a marked block (backed up first)";
    case "keep":
      return "Keep existing";
  }
}
