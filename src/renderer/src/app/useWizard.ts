import { useEffect, useState } from "react";

import type { Tool } from "../../../shared/catalog/catalog.schema";
import type { ConflictChoice } from "../../../shared/contracts/plan.schema";
import type {
  Conflict,
  InstallPlan,
} from "../../../shared/contracts/plan.types";
import type { InstallProgress } from "../../../shared/contracts/run.types";
import type { WizardState } from "../../../shared/ipc/ipc.types";
import { STEP_INDEX } from "./app.constants";
import type { Screen } from "./app.types";

interface View {
  screen: Screen;
  direction: number;
}

export function useWizard() {
  const [wizardState, setWizardState] = useState<WizardState | null>(null);
  const [loadedAt, setLoadedAt] = useState(() => new Date());
  const [targets, setTargets] = useState<Tool[]>([]);
  const [selection, setSelection] = useState<string[]>([]);
  const [overrides, setOverrides] = useState<Record<string, ConflictChoice>>(
    {},
  );
  const [view, setView] = useState<View>({
    screen: { name: "loading" },
    direction: 0,
  });
  const [progress, setProgress] = useState<InstallProgress | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isRestoreOpen, setIsRestoreOpen] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  const { screen } = view;

  function go(next: Screen) {
    setActionError(null);
    setView((current) => ({
      screen: next,
      direction: Math.sign(
        STEP_INDEX[next.name] - STEP_INDEX[current.screen.name],
      ),
    }));
  }

  function startWizard(state: WizardState) {
    setWizardState(state);
    setLoadedAt(new Date());
    setTargets(
      state.tools
        .filter((status) => status.state !== "not-found")
        .map((status) => status.tool),
    );
    setSelection(state.catalog.items.map((item) => item.id));
    setOverrides({});
    go({ name: "tools" });
  }

  function showLoadError(error: unknown) {
    go({ name: "load-error", message: errorText(error) });
  }

  function handleLoadRetry() {
    go({ name: "loading" });
    window.wizard.load().then(startWizard, showLoadError);
  }

  async function refreshState() {
    setWizardState(await window.wizard.load());
    setLoadedAt(new Date());
  }

  async function runTask(task: () => Promise<void>) {
    setIsBusy(true);
    setActionError(null);

    try {
      await task();
    } catch (error) {
      setActionError(errorText(error));
    } finally {
      setIsBusy(false);
    }
  }

  function resolutionsFor(conflicts: readonly Conflict[]) {
    return Object.fromEntries(
      conflicts.map((conflict) => [
        conflict.key,
        overrides[conflict.key] ?? conflict.recommended,
      ]),
    );
  }

  async function showReview(conflicts: Conflict[]) {
    const plan = await window.wizard.plan({
      selection,
      targets,
      resolutions: resolutionsFor(conflicts),
    });

    go({ name: "review", plan, conflicts, installError: null });
  }

  async function continueFromItems() {
    const conflicts = await window.wizard.listConflicts({ selection, targets });

    if (conflicts.length === 0) {
      await showReview(conflicts);
    } else {
      go({ name: "files", conflicts });
    }
  }

  async function runInstall(plan: InstallPlan, conflicts: Conflict[]) {
    setProgress(null);
    go({ name: "installing", plan, conflicts });

    const unsubscribe = window.wizard.onProgress(setProgress);

    try {
      const result = await window.wizard.install();

      go({
        name: "done",
        outcome: { kind: "install", result, plan },
        conflicts,
      });
    } catch (error) {
      go({ name: "review", plan, conflicts, installError: errorText(error) });
      return;
    } finally {
      unsubscribe();
    }

    await runTask(refreshState);
  }

  async function handleRetryInstall(plan: InstallPlan, conflicts: Conflict[]) {
    setIsBusy(true);

    try {
      const freshPlan = await window.wizard.plan({
        selection,
        targets,
        resolutions: resolutionsFor(conflicts),
      });

      await runInstall(freshPlan, conflicts);
    } catch (error) {
      go({ name: "review", plan, conflicts, installError: errorText(error) });
    } finally {
      setIsBusy(false);
    }
  }

  function handleInstall(
    plan: InstallPlan,
    conflicts: Conflict[],
    installError: string | null,
  ) {
    return installError
      ? handleRetryInstall(plan, conflicts)
      : runInstall(plan, conflicts);
  }

  function handleItemsNext() {
    return runTask(continueFromItems);
  }

  function handleFilesNext(conflicts: Conflict[]) {
    return runTask(() => showReview(conflicts));
  }

  function handleOpenApp(tool: Tool) {
    return runTask(() => window.wizard.openApp(tool));
  }

  function handleShowBackup() {
    return runTask(() => window.wizard.showBackup());
  }

  function handleQuit() {
    return window.wizard.quit();
  }

  function handleTryAgain() {
    return runTask(async () => {
      await refreshState();
      await continueFromItems();
    });
  }

  function handleRestoreOpen() {
    setRestoreError(null);
    setIsRestoreOpen(true);
  }

  async function handleRestoreConfirm() {
    const undone = wizardState?.lastRun ?? null;

    setIsBusy(true);
    setRestoreError(null);

    try {
      const result = await window.wizard.restore();

      setIsRestoreOpen(false);
      go({
        name: "done",
        outcome: { kind: "restore", result, undone },
        conflicts: null,
      });
    } catch (error) {
      setRestoreError(errorText(error));
      return;
    } finally {
      setIsBusy(false);
    }

    await runTask(refreshState);
  }

  function handleNavigate(index: number) {
    if (index === 0) {
      go({ name: "tools" });
    } else if (index === 1) {
      go({ name: "items" });
    } else if (index === 2 && screen.name === "review") {
      go({ name: "files", conflicts: screen.conflicts });
    }
  }

  useEffect(() => {
    let isCurrent = true;

    window.wizard.load().then(
      (state) => isCurrent && startWizard(state),
      (error: unknown) => isCurrent && showLoadError(error),
    );

    return () => {
      isCurrent = false;
    };
  }, []);

  return {
    wizardState,
    loadedAt,
    targets,
    selection,
    overrides,
    view,
    progress,
    isBusy,
    actionError,
    isRestoreOpen,
    restoreError,
    setTargets,
    setSelection,
    setOverrides,
    setIsRestoreOpen,
    go,
    handleLoadRetry,
    handleQuit,
    handleItemsNext,
    handleFilesNext,
    handleInstall,
    handleOpenApp,
    handleShowBackup,
    handleTryAgain,
    handleRestoreOpen,
    handleRestoreConfirm,
    handleNavigate,
  };
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
