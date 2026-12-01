import { motion } from "motion/react";

import "./InstallingStep.css";
import type { InstallProgress } from "../../../../shared/contracts/run.types";
import { ActionBar } from "../../components/ActionBar";
import { TOOL_NAMES } from "../../components/tool-names";
import { calm } from "../../theme/motion";

interface InstallingStepProps {
  progress: InstallProgress | null;
}

export function InstallingStep({ progress }: InstallingStepProps) {
  const share =
    progress && progress.total > 0 ? progress.done / progress.total : 0;

  return (
    <>
      <div className="center">
        <div className="spinner" />
        <h1>Installing…</h1>
        <p role="status">
          {progress?.current ? (
            <>
              Writing <b>{progress.current.itemId}</b> for{" "}
              {TOOL_NAMES[progress.current.tool]}. {progress.done} of{" "}
              {progress.total} done.
            </>
          ) : (
            "Getting the backup ready"
          )}
        </p>
        <div
          className="progress"
          role="progressbar"
          aria-label="Install progress"
          aria-valuemin={0}
          aria-valuemax={progress?.total ?? 0}
          aria-valuenow={progress?.done ?? 0}
        >
          <motion.span
            className="progress-fill"
            initial={false}
            animate={{ scaleX: share }}
            transition={calm}
          />
        </div>
      </div>
      <ActionBar>
        <button type="button" className="button" disabled>
          Back
        </button>
        <button type="button" className="button" data-primary disabled>
          Installing…
        </button>
      </ActionBar>
    </>
  );
}
