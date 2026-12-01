import {
  findMissingRequired,
  selectItem,
  type InstalledItems,
} from "../../engine/dependencies";
import {
  isAvailableFor,
  tools,
  type Catalog,
  type CatalogItem,
  type ItemType,
  type Tool,
} from "../../shared/catalog";
import { TOOL_NAMES } from "./labels";

interface PickStepProps {
  catalog: Catalog;
  installed: InstalledItems;
  selection: string[];
  targets: Tool[];
  isBusy: boolean;
  onSelectionChange: (selection: string[]) => void;
  onBack: () => void;
  onNext: () => void;
}

const GROUPS: Array<{ title: string; types: ItemType[] }> = [
  { title: "Rules", types: ["rules", "standard"] },
  { title: "Skills", types: ["skill"] },
  { title: "Subagents", types: ["agent"] },
];

export function PickStep({
  catalog,
  installed,
  selection,
  targets,
  isBusy,
  onSelectionChange,
  onBack,
  onNext,
}: PickStepProps) {
  const missing = findMissingRequired(catalog, selection, targets, installed);
  const hasInstallableSelection = catalog.items.some(
    (catalogItem) =>
      selection.includes(catalogItem.id) &&
      targets.some((tool) => isAvailableFor(catalogItem, tool)),
  );

  function handleToggle(itemId: string, isChecked: boolean) {
    onSelectionChange(
      isChecked
        ? selectItem(catalog, selection, itemId)
        : selection.filter((selectedId) => selectedId !== itemId),
    );
  }

  return (
    <section aria-labelledby="pick-title">
      <h2 id="pick-title">What should be installed?</h2>
      <p className="lead">
        Everything starts selected. Picking an item also picks the items it
        needs.
      </p>

      <div className="toolbar">
        <button
          type="button"
          className="secondary"
          onClick={() =>
            onSelectionChange(
              catalog.items.map((catalogItem) => catalogItem.id),
            )
          }
        >
          Select all
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => onSelectionChange([])}
        >
          Clear
        </button>
      </div>

      <div role="status">
        {missing.length > 0 && (
          <ul className="warning">
            {missing.map((requirement) => (
              <li
                key={`${requirement.tool}:${requirement.itemId}:${requirement.dependencyId}`}
              >
                <strong>{requirement.itemId}</strong> might not work properly
                without <strong>{requirement.dependencyId}</strong> (
                {TOOL_NAMES[requirement.tool]})
              </li>
            ))}
          </ul>
        )}
      </div>

      {GROUPS.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <h3>{group.title}</h3>
          <ul className="card-list">
            {catalog.items
              .filter((catalogItem) => group.types.includes(catalogItem.type))
              .map((catalogItem) => (
                <ItemRow
                  key={catalogItem.id}
                  catalog={catalog}
                  item={catalogItem}
                  selection={selection}
                  targets={targets}
                  onToggle={handleToggle}
                />
              ))}
          </ul>
        </section>
      ))}

      <footer className="step-actions">
        <button type="button" className="secondary" onClick={onBack}>
          Back
        </button>
        <button
          type="button"
          disabled={isBusy || !hasInstallableSelection}
          onClick={onNext}
        >
          Next
        </button>
      </footer>
    </section>
  );
}

interface ItemRowProps {
  catalog: Catalog;
  item: CatalogItem;
  selection: string[];
  targets: Tool[];
  onToggle: (itemId: string, isChecked: boolean) => void;
}

function ItemRow({
  catalog,
  item,
  selection,
  targets,
  onToggle,
}: ItemRowProps) {
  const isForSelectedTools = targets.some((tool) => isAvailableFor(item, tool));
  const availableTools = tools.filter((tool) => isAvailableFor(item, tool));
  const usedBy = catalog.items.filter((catalogItem) =>
    catalogItem.requires.includes(item.id),
  );
  const unselectedSuggestions = item.suggests.filter(
    (suggestedId) => !selection.includes(suggestedId),
  );

  return (
    <li className="card" aria-disabled={!isForSelectedTools}>
      <label className="check-row">
        <input
          type="checkbox"
          checked={selection.includes(item.id)}
          disabled={!isForSelectedTools}
          onChange={(event) => onToggle(item.id, event.target.checked)}
        />
        <span className="item-name">{item.id}</span>
        {availableTools.length === 1 && availableTools[0] && (
          <span className="badge">{TOOL_NAMES[availableTools[0]]} only</span>
        )}
        {item.type === "skill" && (
          <span className="badge">{invocationText(item)}</span>
        )}
      </label>
      <p>{item.summary}</p>
      {!isForSelectedTools && (
        <p className="muted">Not available for the selected tools</p>
      )}
      {usedBy.length > 0 && (
        <p className="muted">
          Used by {usedBy.map((catalogItem) => catalogItem.id).join(", ")}
        </p>
      )}
      {unselectedSuggestions.length > 0 && (
        <p className="muted">
          Works well with {unselectedSuggestions.join(", ")}
        </p>
      )}
    </li>
  );
}

function invocationText(item: CatalogItem): string {
  const claudeText = invocationLabel(item.variants.claude?.manualOnly);
  const codexText = invocationLabel(item.variants.codex?.manualOnly);

  if (!item.variants.claude) {
    return codexText;
  }

  if (!item.variants.codex || claudeText === codexText) {
    return claudeText;
  }

  return `Claude Code: ${claudeText} · Codex: ${codexText}`;
}

function invocationLabel(manualOnly: boolean | undefined): string {
  return manualOnly ? "Manual only" : "Runs automatically";
}
