import "./TypeIcon.css";
import type { ItemType } from "../../../shared/catalog/catalog.schema";
import { Icon } from "../ui/Icon";
import { Tooltip } from "../ui/Tooltip";
import { TYPE_HELP } from "./type-help";

interface TypeIconProps {
  type: ItemType;
}

export function TypeIcon({ type }: TypeIconProps) {
  return (
    <Tooltip
      text={`${TYPE_HELP[type].name}: ${TYPE_HELP[type].meaning}`}
      placement="right"
    >
      <span className="type-icon">
        <Icon name={type} />
      </span>
    </Tooltip>
  );
}
