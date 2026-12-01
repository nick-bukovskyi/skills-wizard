import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";

import "./Tooltip.css";
import { quick } from "../theme/motion";

interface TooltipProps {
  text: string;
  placement: "right" | "below";
  children: ReactNode;
}

export function Tooltip({ text, placement, children }: TooltipProps) {
  const descriptionId = useId();

  const [isShown, setIsShown] = useState(false);

  return (
    <span
      className="tooltip-anchor"
      tabIndex={0}
      aria-describedby={descriptionId}
      onMouseEnter={() => setIsShown(true)}
      onMouseLeave={() => setIsShown(false)}
      onFocus={() => setIsShown(true)}
      onBlur={() => setIsShown(false)}
      onKeyDown={(event) => event.key === "Escape" && setIsShown(false)}
    >
      {children}
      <span id={descriptionId} className="visually-hidden">
        {text}
      </span>
      <AnimatePresence>
        {isShown && (
          <motion.span
            className="tooltip"
            data-placement={placement}
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={quick}
          >
            {text}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
