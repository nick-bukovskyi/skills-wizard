import { AnimatePresence, motion } from "motion/react";
import type { MouseEvent } from "react";

import "./ItemRow.css";
import { isAvailableFor } from "../../../../shared/catalog/availability";
import { tools } from "../../../../shared/catalog/catalog.constants";
import type { CatalogItem } from "../../../../shared/catalog/catalog.schema";
import { TOOL_NAMES } from "../../components/tool-names";
import { quick } from "../../theme/motion";
import { Checkbox } from "../../ui/Checkbox";
import { Collapse } from "../../ui/Collapse";
import { Icon } from "../../ui/Icon";
import { DependencyChip } from "./DependencyChip";
import { NeedsPill } from "./NeedsPill";
import { StartLines } from "./StartLines";

interface ItemRowProps {
  item: CatalogItem;
  selection: string[];
  missingIds: string[];
  usedByIds: string[];
  isEnabled: boolean;
  isOpen: boolean;
  onToggle: (isChecked: boolean) => void;
  onOpenChange: () => void;
  onAdd: (itemIds: string[]) => void;
  onOpen: (itemId: string) => void;
}

export function ItemRow({
  item,
  selection,
  missingIds,
  usedByIds,
  isEnabled,
  isOpen,
  onToggle,
  onOpenChange,
  onAdd,
  onOpen,
}: ItemRowProps) {
  const availableTools = tools.filter((tool) => isAvailableFor(item, tool));
  const [onlyTool] = availableTools.length === 1 ? availableTools : [];
  const detailId = `item-detail-${item.id}`;

  function chipState(itemId: string) {
    return selection.includes(itemId) ? "selected" : "available";
  }

  function handleLineClick(event: MouseEvent) {
    if (
      event.target instanceof Element &&
      event.target.closest("button, input")
    ) {
      return;
    }

    onOpenChange();
  }

  return (
    <li
      id={`item-${item.id}`}
      className="item"
      data-open={isOpen || undefined}
      data-disabled={!isEnabled || undefined}
    >
      <div className="item-line" onClick={handleLineClick}>
        <Checkbox
          checked={isEnabled && selection.includes(item.id)}
          label={`Install ${item.title}`}
          isDisabled={!isEnabled}
          onChange={onToggle}
        />
        <span className="item-title" title={item.title}>
          {item.title}
        </span>
        {onlyTool && (
          <span className="tag">
            {onlyTool === "claude" ? "Claude only" : "Codex only"}
          </span>
        )}
        <AnimatePresence initial={false}>
          {missingIds.length > 0 && (
            <NeedsPill key="needs" missingIds={missingIds} onAdd={onAdd} />
          )}
        </AnimatePresence>
        <span className="grow" />
        <span className="item-id" title={item.id}>
          {item.id}
        </span>
        <button
          type="button"
          className="chevron-button"
          aria-expanded={isOpen}
          aria-controls={isOpen ? detailId : undefined}
          aria-label={`Details for ${item.title}`}
          onClick={onOpenChange}
        >
          <motion.span
            initial={false}
            animate={{ rotate: isOpen ? 90 : 0 }}
            transition={quick}
          >
            <Icon name="chevron" />
          </motion.span>
        </button>
      </div>

      <Collapse isOpen={isOpen} id={detailId}>
        <dl className="detail-grid">
          <dt>What it does</dt>
          <dd>{item.summary}</dd>

          {!isEnabled && onlyTool && (
            <>
              <dt>Available for</dt>
              <dd className="warning-text">
                {TOOL_NAMES[onlyTool]} only. {TOOL_NAMES[onlyTool]} is turned
                off in Tools.
              </dd>
            </>
          )}

          {item.type === "rules" && (
            <>
              <dt>When it applies</dt>
              <dd>Loaded in every session</dd>
            </>
          )}
          {item.type === "standard" && (
            <>
              <dt>When it applies</dt>
              <dd>Followed whenever code is written or reviewed</dd>
            </>
          )}
          {item.type === "agent" && (
            <>
              <dt>How it starts</dt>
              <dd>
                Other skills hand work to it. You do not start it yourself.
              </dd>
            </>
          )}
          {item.type === "skill" && (
            <>
              <dt>How it starts</dt>
              <dd>
                <StartLines item={item} availableTools={availableTools} />
              </dd>
            </>
          )}

          {item.requires.length > 0 && (
            <>
              <dt>Needs</dt>
              <dd className="chips">
                <AnimatePresence initial={false} mode="popLayout">
                  {item.requires.map((dependencyId) => {
                    const state = missingIds.includes(dependencyId)
                      ? "missing"
                      : chipState(dependencyId);

                    return (
                      <DependencyChip
                        key={`${dependencyId}-${state}`}
                        itemId={dependencyId}
                        state={state}
                        onAdd={onAdd}
                        onOpen={onOpen}
                      />
                    );
                  })}
                </AnimatePresence>
              </dd>
            </>
          )}

          {usedByIds.length > 0 && (
            <>
              <dt>Used by</dt>
              <dd className="chips">
                {usedByIds.map((userId) => (
                  <DependencyChip
                    key={userId}
                    itemId={userId}
                    state={chipState(userId)}
                    onAdd={onAdd}
                    onOpen={onOpen}
                  />
                ))}
              </dd>
            </>
          )}

          {item.suggests.length > 0 && (
            <>
              <dt>Works with</dt>
              <dd className="chips">
                {item.suggests.map((suggestedId) => (
                  <DependencyChip
                    key={suggestedId}
                    itemId={suggestedId}
                    state={chipState(suggestedId)}
                    onAdd={onAdd}
                    onOpen={onOpen}
                  />
                ))}
              </dd>
            </>
          )}
        </dl>
      </Collapse>
    </li>
  );
}
