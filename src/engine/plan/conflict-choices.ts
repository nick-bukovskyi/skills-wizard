import type { ItemType } from "../../shared/catalog/catalog.schema";
import type { ConflictChoice } from "../../shared/contracts/plan.schema";

export function recommendedChoice(type: ItemType): ConflictChoice {
  switch (type) {
    case "rules":
      return "merge";
    case "standard":
      return "keep";
    case "skill":
    case "agent":
      return "replace";
  }
}

export function conflictChoices(type: ItemType): ConflictChoice[] {
  switch (type) {
    case "skill":
    case "agent":
      return ["replace", "copy"];
    case "rules":
      return ["replace", "copy", "merge"];
    case "standard":
      return ["replace", "keep"];
  }
}
