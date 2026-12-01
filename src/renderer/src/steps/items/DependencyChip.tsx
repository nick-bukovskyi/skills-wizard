import { motion } from "motion/react";
import type { Ref } from "react";

import "./items.css";
import "./DependencyChip.css";
import { quick } from "../../theme/motion";
import { Icon } from "../../ui/Icon";

interface DependencyChipProps {
  itemId: string;
  state: "missing" | "selected" | "available";
  onAdd: (itemIds: string[]) => void;
  onOpen: (itemId: string) => void;
  ref?: Ref<HTMLButtonElement>;
}

export function DependencyChip({
  itemId,
  state,
  onAdd,
  onOpen,
  ref,
}: DependencyChipProps) {
  return (
    <motion.button
      ref={ref}
      type="button"
      className="chip"
      data-state={state}
      aria-label={state === "selected" ? `Show ${itemId}` : `Add ${itemId}`}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={quick}
      onClick={() => (state === "selected" ? onOpen(itemId) : onAdd([itemId]))}
    >
      {state === "missing" ? (
        <span className="swap">
          <span className="swap-rest">
            <Icon name="warn" />
            {itemId}
          </span>
          <span className="swap-hover">
            <Icon name="plus" />
            Add
          </span>
        </span>
      ) : (
        <>
          <Icon name={state === "selected" ? "check" : "plus"} />
          <span className="chip-text">{itemId}</span>
        </>
      )}
    </motion.button>
  );
}
