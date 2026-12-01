import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

import { reveal } from "../theme/motion";

interface CollapseProps {
  isOpen: boolean;
  children: ReactNode;
  id?: string;
}

export function Collapse({ isOpen, children, id }: CollapseProps) {
  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          key="content"
          id={id}
          initial={{ height: 0, opacity: 0, overflow: "hidden" }}
          animate={{
            height: "auto",
            opacity: 1,
            overflow: "hidden",
            transitionEnd: { overflow: "visible" },
          }}
          exit={{ height: 0, opacity: 0, overflow: "hidden" }}
          transition={reveal}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
