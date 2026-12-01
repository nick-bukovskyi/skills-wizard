import { motion } from "motion/react";

import "./items.css";
import "./NeedsPill.css";
import { listWords } from "../../format/text";
import { quick } from "../../theme/motion";
import { Icon } from "../../ui/Icon";

interface NeedsPillProps {
  missingIds: string[];
  onAdd: (itemIds: string[]) => void;
}

export function NeedsPill({ missingIds, onAdd }: NeedsPillProps) {
  const [firstId] = missingIds;
  const extraCount = missingIds.length - 1;

  return (
    <motion.button
      type="button"
      className="needs-pill"
      aria-label={`Add ${listWords(missingIds)}`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={quick}
      onClick={() => onAdd(missingIds)}
    >
      <span className="swap">
        <span className="swap-rest">
          <Icon name="warn" />
          Needs {firstId}
          {extraCount > 0 && ` +${extraCount}`}
        </span>
        <span className="swap-hover">
          <Icon name="plus" />
          Add {extraCount > 0 ? `${missingIds.length} items` : firstId}
        </span>
      </span>
    </motion.button>
  );
}
