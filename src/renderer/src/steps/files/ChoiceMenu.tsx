import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import "./files.css";
import "./ChoiceMenu.css";
import type { ConflictChoice } from "../../../../shared/contracts/plan.schema";
import { quick } from "../../theme/motion";
import { Icon } from "../../ui/Icon";
import { useDismiss } from "../../ui/useDismiss";

export interface ChoiceOption {
  choice: ConflictChoice;
  title: string;
  detail: ReactNode;
  isChecked: boolean;
}

interface ChoiceMenuProps {
  label: string;
  menuLabel: string;
  options: ChoiceOption[];
  onSelect: (choice: ConflictChoice) => void;
  isSmall?: boolean;
}

export function ChoiceMenu({
  label,
  menuLabel,
  options,
  onSelect,
  isSmall = false,
}: ChoiceMenuProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);

  function close() {
    setIsOpen(false);
    buttonRef.current?.focus();
  }

  function handleSelect(choice: ConflictChoice) {
    onSelect(choice);
    close();
  }

  function handleButtonKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
    }
  }

  function handleMenuKeyDown(event: KeyboardEvent) {
    const items = [
      ...(menuRef.current?.querySelectorAll<HTMLButtonElement>(
        "[role=menuitemradio]",
      ) ?? []),
    ];
    const index = items.findIndex((item) => item === document.activeElement);

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        items[(index + 1) % items.length]?.focus();
        return;
      case "ArrowUp":
        event.preventDefault();
        items[(index - 1 + items.length) % items.length]?.focus();
        return;
      case "Home":
        event.preventDefault();
        items[0]?.focus();
        return;
      case "End":
        event.preventDefault();
        items.at(-1)?.focus();
        return;
      case "Escape":
        event.preventDefault();
        close();
        return;
      case "Tab":
        setIsOpen(false);
        return;
    }
  }

  useDismiss(wrapperRef, isOpen, () => setIsOpen(false));

  useEffect(() => {
    if (!isOpen || !menuRef.current) {
      return;
    }

    const items = menuRef.current.querySelectorAll<HTMLButtonElement>(
      "[role=menuitemradio]",
    );
    const checked = menuRef.current.querySelector<HTMLButtonElement>(
      "[aria-checked=true]",
    );

    (checked ?? items[0])?.focus();
    menuRef.current.scrollIntoView({ block: "nearest" });
  }, [isOpen]);

  return (
    <span ref={wrapperRef} className="menu-anchor">
      <button
        ref={buttonRef}
        type="button"
        className="popup"
        data-small={isSmall || undefined}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`${menuLabel}: ${label}`}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleButtonKeyDown}
      >
        {label}
        <Icon name="chevron-down" />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={menuRef}
            className="menu"
            role="menu"
            aria-label={menuLabel}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={quick}
            onKeyDown={handleMenuKeyDown}
          >
            {options.map((option) => (
              <button
                key={option.choice}
                type="button"
                role="menuitemradio"
                aria-checked={option.isChecked}
                tabIndex={-1}
                onClick={() => handleSelect(option.choice)}
              >
                <span className="menu-check">
                  {option.isChecked && <Icon name="check" />}
                </span>
                <span className="menu-text">
                  <b>{option.title}</b>
                  <span>{option.detail}</span>
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}
