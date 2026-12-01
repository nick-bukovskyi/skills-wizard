import { motion } from "motion/react";
import { useRef, type KeyboardEvent } from "react";

import "./FilterControl.css";
import { settle } from "../../theme/motion";
import type { ItemFilter } from "./items.types";

export interface FilterOption {
  value: ItemFilter;
  label: string;
  count: number;
}

interface FilterControlProps {
  options: FilterOption[];
  value: ItemFilter;
  onChange: (value: ItemFilter) => void;
}

export function FilterControl({
  options,
  value,
  onChange,
}: FilterControlProps) {
  const groupRef = useRef<HTMLDivElement>(null);

  function handleKeyDown(event: KeyboardEvent) {
    const step = arrowStep(event.key);

    if (step === null) {
      return;
    }

    event.preventDefault();

    const index = options.findIndex((option) => option.value === value);
    const next = options[(index + step + options.length) % options.length];

    if (next) {
      onChange(next.value);
      groupRef.current
        ?.querySelector<HTMLButtonElement>(`[data-value="${next.value}"]`)
        ?.focus();
    }
  }

  return (
    <div
      ref={groupRef}
      className="segmented"
      role="radiogroup"
      aria-label="Show"
      onKeyDown={handleKeyDown}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          data-value={option.value}
          aria-checked={option.value === value}
          tabIndex={option.value === value ? 0 : -1}
          onClick={() => onChange(option.value)}
        >
          {option.value === value && (
            <motion.span
              className="segmented-indicator"
              layoutId="item-filter"
              transition={settle}
            />
          )}
          <span className="segmented-label">
            {option.label} <span className="count">{option.count}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function arrowStep(key: string): number | null {
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return 1;
    case "ArrowLeft":
    case "ArrowUp":
      return -1;
    default:
      return null;
  }
}
