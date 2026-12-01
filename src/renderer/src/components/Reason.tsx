import { motion } from "motion/react";
import type { Ref } from "react";

import { quick } from "../theme/motion";
import { Icon } from "../ui/Icon";

interface ReasonProps {
  text: string;
  ref?: Ref<HTMLSpanElement>;
}

export function Reason({ text, ref }: ReasonProps) {
  return (
    <motion.span
      ref={ref}
      className="reason"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      transition={quick}
    >
      <Icon name="warn" />
      {text}
    </motion.span>
  );
}
