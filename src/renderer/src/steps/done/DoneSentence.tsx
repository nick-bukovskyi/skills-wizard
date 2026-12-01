import { TOOL_NAMES } from "../../components/tool-names";
import { plural } from "../../format/text";
import { runTimeText } from "../../format/time";
import { REASON_TEXT } from "./done.constants";
import type { DoneOutcome } from "./done.types";

interface DoneSentenceProps {
  outcome: DoneOutcome;
  doneCount: number;
  now: Date;
}

export function DoneSentence({ outcome, doneCount, now }: DoneSentenceProps) {
  if (outcome.kind === "install") {
    const { failed } = outcome.result;

    if (!failed) {
      return (
        <>
          Start a new session to use them. Sessions already open keep the old
          files.
        </>
      );
    }

    const item = outcome.plan.actions.find(
      (action) => action.target === failed.target,
    );

    return (
      <>
        <b>{item?.itemId ?? failed.target}</b> for {TOOL_NAMES[failed.tool]}{" "}
        could not be written because {REASON_TEXT[failed.reason].because}.{" "}
        {doneCount > 0
          ? `The ${plural(doneCount, "finished change")} ${doneCount === 1 ? "is" : "are"} still in place.`
          : "Nothing else was changed."}
      </>
    );
  }

  const skippedCount = outcome.result.skipped.length;
  const undoneKind = outcome.undone?.kind ?? "install";

  if (skippedCount > 0) {
    return (
      <>
        {plural(skippedCount, "item")} could not be restored and{" "}
        {skippedCount === 1 ? "was left as it is" : "were left as they are"}.
        Everything else is back to how it was before the {undoneKind}.
      </>
    );
  }

  const when = outcome.undone
    ? ` ${runTimeText(outcome.undone.startedAt, now)}`
    : "";

  return (
    <>
      Your files are back to how they were before the {undoneKind}
      {when}. Start a new session to pick up the change.
    </>
  );
}
