import { useState } from "react";
import { flushSync } from "react-dom";

import "./ItemsStep.css";
import { isAvailableFor } from "../../../../shared/catalog/availability";
import type {
  Catalog,
  CatalogItem,
  Tool,
} from "../../../../shared/catalog/catalog.schema";
import {
  findMissingRequired,
  selectItem,
} from "../../../../shared/selection/dependencies";
import { installableItems } from "../../../../shared/selection/selection";
import type { InstalledItems } from "../../../../shared/selection/selection.types";
import { ActionBar } from "../../components/ActionBar";
import { Reason } from "../../components/Reason";
import { Checkbox } from "../../ui/Checkbox";
import { ErrorAlert } from "../../ui/ErrorAlert";
import { Icon } from "../../ui/Icon";
import { ItemRow } from "./ItemRow";
import { GROUPS } from "./items.constants";
import type { ItemFilter } from "./items.types";
import { ItemsToolbar } from "./ItemsToolbar";
import { MissingLink } from "./MissingLink";

interface ItemsStepProps {
  catalog: Catalog;
  installed: InstalledItems;
  selection: string[];
  targets: Tool[];
  actionError: string | null;
  isBusy: boolean;
  onSelectionChange: (selection: string[]) => void;
  onBack: () => void;
  onNext: () => void;
}

export function ItemsStep({
  catalog,
  installed,
  selection,
  targets,
  actionError,
  isBusy,
  onSelectionChange,
  onBack,
  onNext,
}: ItemsStepProps) {
  const [filter, setFilter] = useState<ItemFilter>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const isEnabled = (item: CatalogItem) =>
    targets.some((tool) => isAvailableFor(item, tool));
  const missingById = new Map<string, string[]>();

  for (const requirement of findMissingRequired(
    catalog,
    selection,
    targets,
    installed,
  )) {
    const missingIds = missingById.get(requirement.itemId) ?? [];

    if (!missingIds.includes(requirement.dependencyId)) {
      missingById.set(requirement.itemId, [
        ...missingIds,
        requirement.dependencyId,
      ]);
    }
  }

  const installableCount = installableItems(catalog, selection, targets).length;
  const normalizedQuery = query.trim().toLowerCase();
  const visibleGroups = GROUPS.filter(
    (group) => filter === "all" || filter === group.filter,
  )
    .map((group) => {
      const items = catalog.items.filter((item) =>
        group.types.includes(item.type),
      );
      const visibleItems = items.filter(
        (item) =>
          normalizedQuery === "" ||
          [item.id, item.title, item.summary].some((text) =>
            text.toLowerCase().includes(normalizedQuery),
          ),
      );

      return { ...group, items, visibleItems };
    })
    .filter((group) => group.visibleItems.length > 0);

  function handleToggle(itemId: string, isChecked: boolean) {
    onSelectionChange(
      isChecked
        ? selectItem(catalog, selection, itemId)
        : selection.filter((selectedId) => selectedId !== itemId),
    );
  }

  function handleAdd(itemIds: string[]) {
    onSelectionChange(
      itemIds.reduce(
        (nextSelection, itemId) => selectItem(catalog, nextSelection, itemId),
        selection,
      ),
    );
  }

  function handleGroupToggle(groupItems: CatalogItem[]) {
    const enabledItems = groupItems.filter(isEnabled);
    const isAllSelected = enabledItems.every((item) =>
      selection.includes(item.id),
    );

    if (isAllSelected) {
      onSelectionChange(
        selection.filter(
          (selectedId) => !enabledItems.some((item) => item.id === selectedId),
        ),
      );
    } else {
      handleAdd(enabledItems.map((item) => item.id));
    }
  }

  function revealItem(itemId: string) {
    flushSync(() => {
      setFilter("all");
      setQuery("");
    });

    const row = document.getElementById(`item-${itemId}`);

    row?.scrollIntoView({ block: "center", behavior: "smooth" });
    row?.querySelector<HTMLButtonElement>(".chevron-button")?.focus({
      preventScroll: true,
    });
  }

  function handleOpen(itemId: string) {
    setOpenId(itemId);
    revealItem(itemId);
  }

  function handleShowMissing() {
    const [firstId] = catalog.items
      .map((item) => item.id)
      .filter((itemId) => missingById.has(itemId));

    if (firstId) {
      revealItem(firstId);
    }
  }

  return (
    <>
      <header className="pane-head">
        <h1>Choose what to install</h1>
        <p>
          Everything starts selected. Picking an item also picks the items it
          needs.
        </p>
      </header>

      <ItemsToolbar
        catalog={catalog}
        filter={filter}
        query={query}
        onFilterChange={setFilter}
        onQueryChange={setQuery}
        onSelectionChange={onSelectionChange}
      />

      <div className="pane-body">
        {actionError && (
          <ErrorAlert
            title="Your existing files could not be checked. Nothing was changed."
            details={actionError}
          />
        )}

        {catalog.items.length === 0 && (
          <div className="empty">
            <Icon name="box" />
            <b>Nothing to install</b>
            This copy of Skills Wizard came with an empty list. Download the app
            again to get the full list.
          </div>
        )}

        {catalog.items.length > 0 && visibleGroups.length === 0 && (
          <div className="empty">
            <b>No matches</b>
            No item matches “{query}”
          </div>
        )}

        {visibleGroups.map((group) => {
          const enabledItems = group.items.filter(isEnabled);
          const selectedCount = enabledItems.filter((item) =>
            selection.includes(item.id),
          ).length;

          return (
            <section
              key={group.filter}
              className="item-group"
              aria-label={group.title}
            >
              <div className="item-group-head">
                <Checkbox
                  checked={
                    enabledItems.length > 0 &&
                    selectedCount === enabledItems.length
                  }
                  label={`Select all ${group.title}`}
                  isIndeterminate={
                    selectedCount > 0 && selectedCount < enabledItems.length
                  }
                  isDisabled={enabledItems.length === 0}
                  onChange={() => handleGroupToggle(group.items)}
                />
                <h2>{group.title}</h2>
                <span className="count">
                  {selectedCount} of {enabledItems.length}
                </span>
              </div>
              <ul className="group">
                {group.visibleItems.map((item) => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    selection={selection}
                    missingIds={missingById.get(item.id) ?? []}
                    usedByIds={catalog.items
                      .filter((candidate) =>
                        candidate.requires.includes(item.id),
                      )
                      .map((candidate) => candidate.id)}
                    isEnabled={isEnabled(item)}
                    isOpen={openId === item.id}
                    onToggle={(isChecked) => handleToggle(item.id, isChecked)}
                    onOpenChange={() =>
                      setOpenId(openId === item.id ? null : item.id)
                    }
                    onAdd={handleAdd}
                    onOpen={handleOpen}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <ActionBar
        notice={
          installableCount === 0 ? (
            <Reason
              key="none"
              text={
                catalog.items.length === 0
                  ? "Nothing to install"
                  : "Select at least one item to continue"
              }
            />
          ) : (
            missingById.size > 0 && (
              <MissingLink
                key="missing"
                count={missingById.size}
                onClick={handleShowMissing}
              />
            )
          )
        }
      >
        <button type="button" className="button" onClick={onBack}>
          Back
        </button>
        <button
          type="button"
          className="button"
          data-primary
          disabled={isBusy || installableCount === 0}
          onClick={onNext}
        >
          Next
        </button>
      </ActionBar>
    </>
  );
}
