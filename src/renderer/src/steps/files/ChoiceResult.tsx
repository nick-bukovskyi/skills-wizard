import type { ItemType } from "../../../../shared/catalog/catalog.schema";
import type { ConflictChoice } from "../../../../shared/contracts/plan.schema";
import type { Conflict } from "../../../../shared/contracts/plan.types";
import { TOOL_NAMES } from "../../components/tool-names";
import { fileName } from "../../format/paths";

interface ChoiceResultProps {
  choice: ConflictChoice;
  conflict: Conflict;
  type: ItemType;
}

export function ChoiceResult({ choice, conflict, type }: ChoiceResultProps) {
  switch (choice) {
    case "replace":
      return <>Yours is backed up, then replaced</>;
    case "keep":
      return <>Yours stays as it is. Nothing is written.</>;
    case "merge":
      return (
        <>
          Added to the end of <code>{fileName(conflict.target)}</code> in a
          marked section. Your own text stays.
        </>
      );
    case "copy":
      return type === "rules" ? (
        <>
          Saved as a numbered copy, such as{" "}
          <code>{numberedExample(fileName(conflict.target))}</code>.{" "}
          {TOOL_NAMES[conflict.tool]} does not read the copy.
        </>
      ) : (
        <>
          Installed next to yours under a numbered name, such as{" "}
          <code>{numberedExample(conflict.itemId)}</code>. Other items keep
          using yours.
        </>
      );
  }
}

function numberedExample(name: string): string {
  const dot = name.lastIndexOf(".");

  if (dot <= 0) {
    return `${name}-1`;
  }

  return `${name.slice(0, dot)}-1${name.slice(dot)}`;
}
