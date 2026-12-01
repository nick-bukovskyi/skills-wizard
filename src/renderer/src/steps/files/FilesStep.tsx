import "./FilesStep.css";
import { tools } from "../../../../shared/catalog/catalog.constants";
import type { Catalog, Tool } from "../../../../shared/catalog/catalog.schema";
import type { ConflictChoice } from "../../../../shared/contracts/plan.schema";
import type { Conflict } from "../../../../shared/contracts/plan.types";
import { findItem } from "../../../../shared/selection/dependencies";
import { ActionBar } from "../../components/ActionBar";
import { TOOL_NAMES } from "../../components/tool-names";
import { ToolMark } from "../../components/ToolMark";
import { TypeIcon } from "../../components/TypeIcon";
import { deviceName } from "../../format/platform";
import { plural } from "../../format/text";
import { ErrorAlert } from "../../ui/ErrorAlert";
import { Icon } from "../../ui/Icon";
import { Tooltip } from "../../ui/Tooltip";
import { ChoiceMenu } from "./ChoiceMenu";
import { ChoiceResult } from "./ChoiceResult";
import { IconLegend } from "./IconLegend";

interface FilesStepProps {
  catalog: Catalog;
  conflicts: Conflict[];
  choices: Record<string, ConflictChoice>;
  platform: NodeJS.Platform;
  actionError: string | null;
  isBusy: boolean;
  onChoicesChange: (choices: Record<string, ConflictChoice>) => void;
  onBack: () => void;
  onNext: () => void;
}

const CHOICE_ORDER: ConflictChoice[] = ["replace", "merge", "keep", "copy"];

const CHOICE_LABELS: Record<ConflictChoice, string> = {
  replace: "Replace",
  merge: "Merge",
  keep: "Keep mine",
  copy: "Copy",
};

const SET_ALL_CHOICES: Record<ConflictChoice, { title: string; help: string }> =
  {
    replace: { title: "Replace", help: "Yours is backed up, then replaced" },
    merge: {
      title: "Merge",
      help: "Added to the end of your rules file in a marked section. Your own text stays.",
    },
    keep: {
      title: "Keep mine",
      help: "Your file stays as it is. Nothing is written.",
    },
    copy: {
      title: "Save a copy",
      help: "Installed next to yours under a new name, such as orchestrate-1",
    },
  };

export function FilesStep({
  catalog,
  conflicts,
  choices,
  platform,
  actionError,
  isBusy,
  onChoicesChange,
  onBack,
  onNext,
}: FilesStepProps) {
  const choiceOf = (conflict: Conflict) =>
    choices[conflict.key] ?? conflict.recommended;
  const outcomes = outcomeWords(conflicts.map(choiceOf));

  function handleSetAll(tool: Tool, choice: ConflictChoice) {
    const next = { ...choices };

    for (const conflict of conflicts) {
      if (conflict.tool === tool && conflict.choices.includes(choice)) {
        next[conflict.key] = choice;
      }
    }

    onChoicesChange(next);
  }

  return (
    <>
      <header className="pane-head">
        <h1>Some of these are already on your {deviceName(platform)}</h1>
        <p>Recommended choices are already picked. Change any of them below.</p>
      </header>

      <div className="pane-body">
        {actionError && (
          <ErrorAlert
            title="The changes could not be prepared. Nothing was changed."
            details={actionError}
          />
        )}

        <div className="files-summary">
          <Icon name="shield" />
          <span>
            {plural(conflicts.length, "file")} already{" "}
            {conflicts.length === 1 ? "exists" : "exist"}. We'll back them up
            and update them: {outcomes}.
          </span>
          <IconLegend />
        </div>

        {tools.map((tool) => {
          const toolConflicts = conflicts.filter(
            (conflict) => conflict.tool === tool,
          );

          return (
            toolConflicts.length > 0 && (
              <section
                key={tool}
                className="file-group"
                aria-label={TOOL_NAMES[tool]}
              >
                <div className="file-group-head">
                  <ToolMark tool={tool} size="small" />
                  <h2>{TOOL_NAMES[tool]}</h2>
                  <span className="count">
                    {plural(toolConflicts.length, "file")}
                  </span>
                  <span className="grow" />
                  <ChoiceMenu
                    label="Set all"
                    menuLabel={`Set all ${TOOL_NAMES[tool]} files`}
                    options={CHOICE_ORDER.filter((choice) =>
                      toolConflicts.some((conflict) =>
                        conflict.choices.includes(choice),
                      ),
                    ).map((choice) => ({
                      choice,
                      title: SET_ALL_CHOICES[choice].title,
                      detail: SET_ALL_CHOICES[choice].help,
                      isChecked: false,
                    }))}
                    isSmall
                    onSelect={(choice) => handleSetAll(tool, choice)}
                  />
                </div>
                <ul className="group">
                  {toolConflicts.map((conflict) => {
                    const item = findItem(catalog, conflict.itemId);
                    const choice = choiceOf(conflict);

                    return (
                      <li key={conflict.key} className="file-row">
                        <TypeIcon type={item.type} />
                        <span className="file-title" title={item.title}>
                          {item.title}
                        </span>
                        <Tooltip text={conflict.target} placement="below">
                          <span className="file-id">{item.id}</span>
                        </Tooltip>
                        {choice !== conflict.recommended && (
                          <span className="tag">Changed</span>
                        )}
                        <span className="grow" />
                        <ChoiceMenu
                          label={CHOICE_LABELS[choice]}
                          menuLabel={`What to do with ${item.title} for ${TOOL_NAMES[tool]}`}
                          options={conflict.choices.map((option) => ({
                            choice: option,
                            title: CHOICE_LABELS[option],
                            detail: (
                              <ChoiceResult
                                choice={option}
                                conflict={conflict}
                                type={item.type}
                              />
                            ),
                            isChecked: option === choice,
                          }))}
                          onSelect={(option) =>
                            onChoicesChange({
                              ...choices,
                              [conflict.key]: option,
                            })
                          }
                        />
                      </li>
                    );
                  })}
                </ul>
              </section>
            )
          );
        })}
      </div>

      <ActionBar>
        <button type="button" className="button" onClick={onBack}>
          Back
        </button>
        <button
          type="button"
          className="button"
          data-primary
          disabled={isBusy}
          onClick={onNext}
        >
          Review changes
        </button>
      </ActionBar>
    </>
  );
}

function outcomeWords(choices: readonly ConflictChoice[]): string {
  const count = (choice: ConflictChoice) =>
    choices.filter((candidate) => candidate === choice).length;
  const copies = count("copy");

  return [
    { total: count("replace"), word: "replaced" },
    { total: count("merge"), word: "merged" },
    { total: copies, word: copies === 1 ? "copy" : "copies" },
    { total: count("keep"), word: "kept" },
  ]
    .filter(({ total }) => total > 0)
    .map(({ total, word }) => `${total} ${word}`)
    .join(", ");
}
