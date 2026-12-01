import { AnimatePresence, motion } from "motion/react";

import "./App.css";
import { RestoreDialog } from "../restore/RestoreDialog";
import { DoneStep } from "../steps/done/DoneStep";
import { FilesStep } from "../steps/files/FilesStep";
import { InstallingStep } from "../steps/installing/InstallingStep";
import { ItemsStep } from "../steps/items/ItemsStep";
import { ReviewStep } from "../steps/review/ReviewStep";
import { LoadErrorScreen } from "../steps/startup/LoadErrorScreen";
import { LoadingScreen } from "../steps/startup/LoadingScreen";
import { ToolsStep } from "../steps/tools/ToolsStep";
import { calm, stepOffset } from "../theme/motion";
import { STEP_INDEX } from "./app.constants";
import type { Screen } from "./app.types";
import { Sidebar } from "./Sidebar";
import { sidebarSteps } from "./sidebar-steps";
import { useWizard } from "./useWizard";

const platform = window.wizard.platform;

export function App() {
  const {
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
  } = useWizard();

  const { screen } = view;

  return (
    <div className="app" data-platform={platform}>
      {platform === "darwin" && <div className="titlebar" />}

      <Sidebar
        steps={sidebarSteps({ screen, wizardState, selection, targets })}
        currentIndex={STEP_INDEX[screen.name]}
        about={
          wizardState && {
            version: wizardState.catalog.version,
            buildDate: wizardState.catalog.buildDate,
          }
        }
        onNavigate={handleNavigate}
      />

      <main className="pane">
        <AnimatePresence mode="wait" custom={view.direction} initial={false}>
          <motion.div
            key={screenKey(screen)}
            className="pane-content"
            custom={view.direction}
            variants={{
              enter: (direction: number) => ({
                opacity: 0,
                x: direction * stepOffset,
              }),
              center: { opacity: 1, x: 0 },
              exit: (direction: number) => ({
                opacity: 0,
                x: direction * -stepOffset,
              }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={calm}
          >
            {screen.name === "loading" && <LoadingScreen />}

            {screen.name === "load-error" && (
              <LoadErrorScreen
                message={screen.message}
                onQuit={handleQuit}
                onRetry={handleLoadRetry}
              />
            )}

            {wizardState && screen.name === "tools" && (
              <ToolsStep
                tools={wizardState.tools}
                targets={targets}
                lastRun={wizardState.lastRun}
                loadedAt={loadedAt}
                homeDir={wizardState.homeDir}
                platform={platform}
                onTargetsChange={setTargets}
                onRestore={handleRestoreOpen}
                onNext={() => go({ name: "items" })}
              />
            )}

            {wizardState && screen.name === "items" && (
              <ItemsStep
                catalog={wizardState.catalog}
                installed={wizardState.installed}
                selection={selection}
                targets={targets}
                actionError={actionError}
                isBusy={isBusy}
                onSelectionChange={setSelection}
                onBack={() => go({ name: "tools" })}
                onNext={handleItemsNext}
              />
            )}

            {wizardState && screen.name === "files" && (
              <FilesStep
                catalog={wizardState.catalog}
                conflicts={screen.conflicts}
                choices={overrides}
                platform={platform}
                actionError={actionError}
                isBusy={isBusy}
                onChoicesChange={setOverrides}
                onBack={() => go({ name: "items" })}
                onNext={() => handleFilesNext(screen.conflicts)}
              />
            )}

            {wizardState && screen.name === "review" && (
              <ReviewStep
                plan={screen.plan}
                homeDir={wizardState.homeDir}
                platform={platform}
                installError={screen.installError}
                isSkipped={screen.conflicts.length === 0}
                isBusy={isBusy}
                onBack={() =>
                  go(
                    screen.conflicts.length > 0
                      ? { name: "files", conflicts: screen.conflicts }
                      : { name: "items" },
                  )
                }
                onInstall={() =>
                  handleInstall(
                    screen.plan,
                    screen.conflicts,
                    screen.installError,
                  )
                }
              />
            )}

            {screen.name === "installing" && (
              <InstallingStep progress={progress} />
            )}

            {wizardState && screen.name === "done" && (
              <DoneStep
                outcome={screen.outcome}
                tools={wizardState.tools}
                homeDir={wizardState.homeDir}
                platform={platform}
                now={loadedAt}
                actionError={actionError}
                isBusy={isBusy}
                onOpenApp={handleOpenApp}
                onShowBackup={handleShowBackup}
                onRestore={handleRestoreOpen}
                onTryAgain={handleTryAgain}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {isRestoreOpen && wizardState?.lastRun && (
          <RestoreDialog
            key="restore"
            lastRun={wizardState.lastRun}
            now={loadedAt}
            restoreError={restoreError}
            isBusy={isBusy}
            onCancel={() => setIsRestoreOpen(false)}
            onConfirm={handleRestoreConfirm}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function screenKey(screen: Screen): string {
  return screen.name === "done"
    ? `done:${screen.outcome.result.runDir}`
    : screen.name;
}
