import { useEffect, useState } from "react";

import type { RunResult } from "../../engine/apply";
import type { Conflict, ConflictChoice, InstallPlan } from "../../engine/plan";
import type { WizardState } from "../../preload";
import type { Tool } from "../../shared/catalog";
import { ConflictsStep } from "./ConflictsStep";
import { DoneStep } from "./DoneStep";
import { PickStep } from "./PickStep";
import { ReviewStep } from "./ReviewStep";
import { ToolsStep } from "./ToolsStep";

type Step =
  | { name: "tools" }
  | { name: "pick" }
  | { name: "conflicts"; conflicts: Conflict[] }
  | { name: "review"; plan: InstallPlan }
  | { name: "done"; result: RunResult; plan: InstallPlan | null };

const STEP_TITLES: Record<Step["name"], string> = {
  tools: "Tools",
  pick: "Items",
  conflicts: "Existing files",
  review: "Review",
  done: "Done",
};

export function App() {
  const [wizardState, setWizardState] = useState<WizardState | null>(null);
  const [targets, setTargets] = useState<Tool[]>([]);
  const [selection, setSelection] = useState<string[]>([]);
  const [resolutions, setResolutions] = useState<
    Record<string, ConflictChoice>
  >({});
  const [step, setStep] = useState<Step>({ name: "tools" });
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runTask(task: () => Promise<void>) {
    setIsBusy(true);
    setError(null);

    try {
      await task();
    } catch (taskError) {
      setError(
        taskError instanceof Error ? taskError.message : String(taskError),
      );
    } finally {
      setIsBusy(false);
    }
  }

  async function loadWizard() {
    const state = await window.wizard.load();

    setWizardState(state);
    setTargets(
      state.tools
        .filter((status) => status.state !== "not-found")
        .map((status) => status.tool),
    );
    setSelection(state.catalog.items.map((catalogItem) => catalogItem.id));
    setResolutions({});
    setStep({ name: "tools" });
  }

  async function showPlan() {
    setStep({
      name: "review",
      plan: await window.wizard.plan({ selection, targets, resolutions }),
    });
  }

  function handleContinueFromPick() {
    return runTask(async () => {
      const conflicts = await window.wizard.listConflicts({
        selection,
        targets,
      });

      if (conflicts.length === 0) {
        await showPlan();
      } else {
        setStep({ name: "conflicts", conflicts });
      }
    });
  }

  function handleInstall(plan: InstallPlan) {
    return runTask(async () => {
      setStep({ name: "done", result: await window.wizard.install(), plan });
    });
  }

  function handleRestore() {
    return runTask(async () => {
      setStep({
        name: "done",
        result: await window.wizard.restore(),
        plan: null,
      });
    });
  }

  useEffect(() => {
    runTask(loadWizard);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Skills Wizard</h1>
        <ol className="steps" aria-label="Steps">
          {Object.entries(STEP_TITLES).map(([name, title]) => (
            <li
              key={name}
              aria-current={name === step.name ? "step" : undefined}
            >
              {title}
            </li>
          ))}
        </ol>
      </header>

      <main className="app-main">
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        {!wizardState && !error && <p role="status">Loading…</p>}

        {wizardState && step.name === "tools" && (
          <ToolsStep
            tools={wizardState.tools}
            targets={targets}
            canRestore={wizardState.canRestore}
            isBusy={isBusy}
            onTargetsChange={setTargets}
            onRestore={handleRestore}
            onNext={() => setStep({ name: "pick" })}
          />
        )}

        {wizardState && step.name === "pick" && (
          <PickStep
            catalog={wizardState.catalog}
            installed={wizardState.installed}
            selection={selection}
            targets={targets}
            isBusy={isBusy}
            onSelectionChange={setSelection}
            onBack={() => setStep({ name: "tools" })}
            onNext={handleContinueFromPick}
          />
        )}

        {wizardState && step.name === "conflicts" && (
          <ConflictsStep
            catalog={wizardState.catalog}
            conflicts={step.conflicts}
            resolutions={resolutions}
            isBusy={isBusy}
            onResolutionsChange={setResolutions}
            onBack={() => setStep({ name: "pick" })}
            onNext={() => runTask(showPlan)}
          />
        )}

        {step.name === "review" && (
          <ReviewStep
            plan={step.plan}
            isBusy={isBusy}
            onBack={() => setStep({ name: "pick" })}
            onInstall={() => handleInstall(step.plan)}
          />
        )}

        {step.name === "done" && (
          <DoneStep
            result={step.result}
            plan={step.plan}
            isBusy={isBusy}
            onRestore={handleRestore}
            onStartOver={() => runTask(loadWizard)}
          />
        )}
      </main>
    </div>
  );
}
