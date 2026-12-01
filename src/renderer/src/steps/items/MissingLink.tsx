import { motion } from "motion/react";
import type { Ref } from "react";

import { quick } from "../../theme/motion";
import { Icon } from "../../ui/Icon";

interface MissingLinkProps {
  count: number;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
}

export function MissingLink({ count, onClick, ref }: MissingLinkProps) {
  return (
    <motion.button
      ref={ref}
      type="button"
      className="reason-button"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      transition={quick}
      onClick={onClick}
    >
      <Icon name="warn" />
      {count === 1
        ? "1 item is missing something it needs"
        : `${count} items are missing something they need`}
    </motion.button>
  );
}
