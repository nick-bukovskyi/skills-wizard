import { AnimatePresence } from "motion/react";
import type { ReactNode } from "react";

import "./ActionBar.css";

interface ActionBarProps {
  children: ReactNode;
  notice?: ReactNode;
}

export function ActionBar({ children, notice }: ActionBarProps) {
  return (
    <footer className="actionbar">
      <AnimatePresence initial={false} mode="popLayout">
        {notice}
      </AnimatePresence>
      <div className="buttons">{children}</div>
    </footer>
  );
}
