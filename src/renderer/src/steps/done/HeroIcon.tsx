import { motion } from "motion/react";

import "./HeroIcon.css";
import { draw, shake, shakeOffsets } from "../../theme/motion";
import type { DoneTone } from "./done.types";

interface HeroIconProps {
  tone: DoneTone;
  isRestore: boolean;
}

export function HeroIcon({ tone, isRestore }: HeroIconProps) {
  return (
    <motion.span
      className="hero-icon"
      data-tone={tone}
      animate={tone === "failure" ? { x: shakeOffsets } : undefined}
      transition={{ ...shake, delay: draw.duration }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {tone === "success" && !isRestore && (
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={draw}
          />
        )}
        {tone === "success" && isRestore && (
          <>
            <motion.path
              d="M3 12a9 9 0 1 0 3-6.7L3 8"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={draw}
            />
            <motion.path
              d="M3 3v5h5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ ...draw, delay: draw.duration }}
            />
          </>
        )}
        {tone !== "success" && (
          <>
            <motion.path
              d="M12 6v8"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={draw}
            />
            <motion.path
              d="M12 18.5v0.01"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ ...draw, delay: draw.duration * 0.8 }}
            />
          </>
        )}
      </svg>
    </motion.span>
  );
}
