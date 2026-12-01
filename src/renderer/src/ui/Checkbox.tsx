import { motion } from "motion/react";
import { useEffect, useRef } from "react";

import "./Checkbox.css";
import { quick } from "../theme/motion";

interface CheckboxProps {
  checked: boolean;
  label: string;
  onChange: (isChecked: boolean) => void;
  isIndeterminate?: boolean;
  isDisabled?: boolean;
}

export function Checkbox({
  checked,
  label,
  onChange,
  isIndeterminate = false,
  isDisabled = false,
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const isFilled = checked || isIndeterminate;
  const isChecked = checked && !isIndeterminate;

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = isIndeterminate;
    }
  }, [isIndeterminate]);

  return (
    <span className="checkbox" data-disabled={isDisabled || undefined}>
      <input
        ref={inputRef}
        type="checkbox"
        checked={checked}
        disabled={isDisabled}
        aria-label={label}
        onChange={(event) => onChange(event.target.checked)}
      />
      <motion.span
        className="checkbox-fill"
        initial={false}
        animate={{ opacity: isFilled ? 1 : 0, scale: isFilled ? 1 : 0.6 }}
        transition={quick}
      />
      <svg className="checkbox-mark" viewBox="0 0 24 24" aria-hidden="true">
        <motion.path
          d="M5.5 12.5l4 4L18.5 7.5"
          initial={false}
          animate={{
            pathLength: isChecked ? 1 : 0,
            opacity: isChecked ? 1 : 0,
          }}
          transition={quick}
        />
        <motion.path
          d="M7 12h10"
          initial={false}
          animate={{
            pathLength: isIndeterminate ? 1 : 0,
            opacity: isIndeterminate ? 1 : 0,
          }}
          transition={quick}
        />
      </svg>
    </span>
  );
}
