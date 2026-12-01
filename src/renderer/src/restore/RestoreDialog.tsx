import { motion } from "motion/react";
import { useEffect, useRef, type SyntheticEvent } from "react";

import "./RestoreDialog.css";
import type { LastRun } from "../../../shared/contracts/run.types";
import { plural } from "../format/text";
import { runTimeText } from "../format/time";
import { calm } from "../theme/motion";
import { ErrorAlert } from "../ui/ErrorAlert";
import { Icon } from "../ui/Icon";

interface RestoreDialogProps {
  lastRun: LastRun;
  now: Date;
  restoreError: string | null;
  isBusy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function RestoreDialog({
  lastRun,
  now,
  restoreError,
  isBusy,
  onCancel,
  onConfirm,
}: RestoreDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  const isUndo = lastRun.kind === "restore";
  const changes = isUndo
    ? "Puts your files back to how they were just before that restore"
    : installChanges(lastRun);

  function handleCancel(event: SyntheticEvent) {
    event.preventDefault();
    onCancel();
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    confirmRef.current?.focus();

    return () => {
      dialog?.close();

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, []);

  return (
    <>
      <motion.div
        className="scrim"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={calm}
      />
      <motion.dialog
        ref={dialogRef}
        className="dialog"
        aria-labelledby="restore-title"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={calm}
        onCancel={handleCancel}
      >
        <span className="dialog-icon">
          <Icon name="restore" />
        </span>
        <h2 id="restore-title">
          {isUndo ? "Undo the restore?" : "Restore last backup?"}
        </h2>
        <p>
          This undoes the {lastRun.kind} from{" "}
          {runTimeText(lastRun.startedAt, now)}
        </p>
        <ul>
          {changes && <li>{changes}</li>}
          <li>Backs up your current files first, so you can undo this too</li>
        </ul>
        {restoreError && (
          <ErrorAlert
            title="The restore could not start"
            details={restoreError}
          />
        )}
        <div className="buttons">
          <button
            type="button"
            className="button"
            disabled={isBusy}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="button"
            data-primary
            ref={confirmRef}
            disabled={isBusy}
            onClick={onConfirm}
          >
            {isUndo ? "Undo restore" : "Restore"}
          </button>
        </div>
      </motion.dialog>
    </>
  );
}

function installChanges({ added, replaced }: LastRun): string | null {
  const removed = `${plural(added, "file")} it added`;
  const putBack = `${plural(replaced, "file")} it replaced`;

  if (added > 0 && replaced > 0) {
    return `Removes ${removed}, puts back ${putBack}`;
  }

  if (added > 0) {
    return `Removes ${removed}`;
  }

  return replaced > 0 ? `Puts back ${putBack}` : null;
}
