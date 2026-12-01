import { findItem } from "../../engine/dependencies";
import type { Conflict, ConflictChoice } from "../../engine/plan";
import type { Catalog, ItemType, Tool } from "../../shared/catalog";
import { TOOL_NAMES } from "./labels";

interface ConflictsStepProps {
  catalog: Catalog;
  conflicts: Conflict[];
  resolutions: Record<string, ConflictChoice>;
  isBusy: boolean;
  onResolutionsChange: (resolutions: Record<string, ConflictChoice>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function ConflictsStep({
  catalog,
  conflicts,
  resolutions,
  isBusy,
  onResolutionsChange,
  onBack,
  onNext,
}: ConflictsStepProps) {
  const isComplete = conflicts.every(
    (conflict) => resolutions[conflict.key] !== undefined,
  );

  function handleSetAll(choice: ConflictChoice) {
    const next = { ...resolutions };

    for (const conflict of conflicts) {
      if (conflict.choices.includes(choice)) {
        next[conflict.key] = choice;
      }
    }

    onResolutionsChange(next);
  }

  return (
    <section aria-labelledby="conflicts-title">
      <h2 id="conflicts-title">These items already exist</h2>
      <p className="lead">
        Choose what to do with each one. Anything you replace or merge is backed
        up first.
      </p>

      <div className="toolbar">
        <button
          type="button"
          className="secondary"
          onClick={() => handleSetAll("replace")}
        >
          Replace all
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => handleSetAll("copy")}
        >
          Copy all
        </button>
      </div>

      <ul className="card-list">
        {conflicts.map((conflict) => (
          <li key={conflict.key} className="card">
            <fieldset>
              <legend>
                <span className="item-name">{conflict.itemId}</span> ·{" "}
                {TOOL_NAMES[conflict.tool]}
              </legend>
              <p className="muted mono">{conflict.target}</p>
              {conflict.choices.map((choice) => (
                <label key={choice} className="choice">
                  <input
                    type="radio"
                    name={conflict.key}
                    checked={resolutions[conflict.key] === choice}
                    onChange={() =>
                      onResolutionsChange({
                        ...resolutions,
                        [conflict.key]: choice,
                      })
                    }
                  />
                  <span>
                    <strong>{choiceTitle(choice)}</strong>
                    <span className="muted">
                      {" "}
                      {choiceHelp(
                        choice,
                        findItem(catalog, conflict.itemId).type,
                        conflict.tool,
                      )}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>
          </li>
        ))}
      </ul>

      <footer className="step-actions">
        <button type="button" className="secondary" onClick={onBack}>
          Back
        </button>
        <button type="button" disabled={isBusy || !isComplete} onClick={onNext}>
          Review changes
        </button>
      </footer>
    </section>
  );
}

function choiceTitle(choice: ConflictChoice): string {
  switch (choice) {
    case "replace":
      return "Replace";
    case "copy":
      return "Add as copy";
    case "merge":
      return "Merge";
    case "keep":
      return "Keep existing";
  }
}

function choiceHelp(
  choice: ConflictChoice,
  type: ItemType,
  tool: Tool,
): string {
  switch (choice) {
    case "replace":
      return "Back up the existing one, then install the new one";
    case "copy":
      return type === "rules"
        ? `Save it next to the original. ${TOOL_NAMES[tool]} does not load the copy`
        : "Install it under a numbered name. Other skills and agents still use the original";
    case "merge":
      return "Add these rules in a marked block. Your own rules stay as they are";
    case "keep":
      return "Leave the current file as it is";
  }
}
