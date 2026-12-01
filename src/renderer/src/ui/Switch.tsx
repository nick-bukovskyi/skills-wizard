import { motion } from "motion/react";

import "./Switch.css";
import { quick, settle } from "../theme/motion";

interface SwitchProps {
  isOn: boolean;
  label: string;
  onToggle: () => void;
}

export function Switch({ isOn, label, onToggle }: SwitchProps) {
  return (
    <button
      type="button"
      className="switch"
      role="switch"
      aria-checked={isOn}
      aria-label={label}
      onClick={onToggle}
    >
      <motion.span
        className="switch-fill"
        initial={false}
        animate={{ opacity: isOn ? 1 : 0 }}
        transition={quick}
      />
      <motion.span
        className="switch-knob"
        initial={false}
        animate={{ x: isOn ? 16 : 0 }}
        transition={settle}
      />
    </button>
  );
}
