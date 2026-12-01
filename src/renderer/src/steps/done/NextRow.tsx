import type { ReactNode } from "react";

import "./done.css";
import "./NextRow.css";
import { Icon, type IconName } from "../../ui/Icon";

interface NextRowProps {
  icon: IconName;
  title: string;
  subline: ReactNode;
  children: ReactNode;
  isPrimary?: boolean;
}

export function NextRow({
  icon,
  title,
  subline,
  children,
  isPrimary = false,
}: NextRowProps) {
  return (
    <li className="next-row" data-primary={isPrimary || undefined}>
      <span className="next-icon">
        <Icon name={icon} />
      </span>
      <div className="next-main">
        <b>{title}</b>
        <span>{subline}</span>
      </div>
      {children}
    </li>
  );
}
