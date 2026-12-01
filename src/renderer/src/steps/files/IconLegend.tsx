import { AnimatePresence, motion } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent } from "react";

import "./files.css";
import "./IconLegend.css";
import type { ItemType } from "../../../../shared/catalog/catalog.schema";
import { TYPE_HELP } from "../../components/type-help";
import { quick } from "../../theme/motion";
import { Icon } from "../../ui/Icon";
import { useDismiss } from "../../ui/useDismiss";

const LEGEND_ORDER: ItemType[] = ["skill", "agent", "rules", "standard"];

export function IconLegend() {
  const panelId = useId();
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const [isOpen, setIsOpen] = useState(false);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && isOpen) {
      setIsOpen(false);
      buttonRef.current?.focus();
    }
  }

  useDismiss(wrapperRef, isOpen, () => setIsOpen(false));

  return (
    <span ref={wrapperRef} className="menu-anchor" onKeyDown={handleKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        className="link-button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => setIsOpen(!isOpen)}
      >
        What do these icons mean?
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={panelId}
            className="menu legend"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={quick}
          >
            {LEGEND_ORDER.map((type) => (
              <div key={type} className="legend-row">
                <Icon name={type} />
                <span>
                  <b>{TYPE_HELP[type].name}:</b> {TYPE_HELP[type].meaning}
                </span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}
