import { tools } from "../../../../shared/catalog/catalog.constants";
import type { InstallPlan } from "../../../../shared/contracts/plan.types";
import { ActionBar } from "../../components/ActionBar";
import { plural } from "../../format/text";
import { ErrorAlert } from "../../ui/ErrorAlert";
import { ReviewTree } from "./ReviewTree";

interface ReviewStepProps {
  plan: InstallPlan;
  homeDir: string;
  platform: NodeJS.Platform;
  installError: string | null;
  isSkipped: boolean;
  isBusy: boolean;
  onBack: () => void;
  onInstall: () => void;
}

export function ReviewStep({
  plan,
  homeDir,
  platform,
  installError,
  isSkipped,
  isBusy,
  onBack,
  onInstall,
}: ReviewStepProps) {
  const writeCount = plan.actions.filter(
    (action) => action.kind !== "keep",
  ).length;

  return (
    <>
      <header className="pane-head">
        <h1>Review the changes</h1>
        <p>
          {isSkipped
            ? "No existing files were found, so there was nothing to decide. Nothing is written until you click Install."
            : "Nothing is written until you click Install"}
        </p>
      </header>

      <div className="pane-body">
        {installError && (
          <ErrorAlert
            title="The install could not start. Nothing was changed."
            details={installError}
          />
        )}

        {tools.map((tool) => {
          const toolActions = plan.actions.filter(
            (action) => action.tool === tool,
          );

          return (
            toolActions.length > 0 && (
              <ReviewTree
                key={tool}
                tool={tool}
                actions={toolActions}
                homeDir={homeDir}
                platform={platform}
              />
            )
          );
        })}
      </div>

      <ActionBar>
        <button
          type="button"
          className="button"
          disabled={isBusy}
          onClick={onBack}
        >
          Back
        </button>
        <button
          type="button"
          className="button"
          data-primary
          disabled={isBusy || writeCount === 0}
          onClick={onInstall}
        >
          {installError
            ? "Try again"
            : `Install ${plural(writeCount, "change")}`}
        </button>
      </ActionBar>
    </>
  );
}
