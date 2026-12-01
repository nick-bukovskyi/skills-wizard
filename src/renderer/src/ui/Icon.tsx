import type { ReactNode } from "react";

import "./Icon.css";
import type { ItemType } from "../../../shared/catalog/catalog.schema";

export type IconName =
  | ItemType
  | "tools"
  | "items"
  | "files"
  | "review"
  | "done"
  | "wand"
  | "check"
  | "plus"
  | "warn"
  | "error"
  | "folder"
  | "restore"
  | "shield"
  | "chevron"
  | "chevron-down"
  | "search"
  | "check-circle"
  | "x-circle"
  | "minus-circle"
  | "box";

interface IconProps {
  name: IconName;
}

interface SvgProps {
  children: ReactNode;
}

export function Icon({ name }: IconProps) {
  switch (name) {
    case "rules":
      return (
        <Outline>
          <path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 8h6M9 12h6M9 16h4" />
        </Outline>
      );
    case "standard":
      return (
        <Outline>
          <path d="M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2" />
        </Outline>
      );
    case "skill":
      return (
        <Outline>
          <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z" />
        </Outline>
      );
    case "agent":
      return (
        <Outline>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
        </Outline>
      );
    case "tools":
      return (
        <Outline>
          <rect x="3" y="4" width="18" height="13" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </Outline>
      );
    case "items":
      return (
        <Outline>
          <path d="M4 6.5l1.5 1.5L8 5.5M4 12.5L5.5 14 8 11.5M4 18.5L5.5 20 8 17.5M11 7h9M11 13h9M11 19h9" />
        </Outline>
      );
    case "files":
      return (
        <Outline>
          <path d="M8 3h7l4 4v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
          <path d="M15 3v4h4" />
          <path d="M6 7H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8" />
        </Outline>
      );
    case "review":
      return (
        <Outline>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
        </Outline>
      );
    case "done":
      return (
        <Outline>
          <circle cx="12" cy="12" r="9" />
          <path d="M8 12.5l2.7 2.7L16.5 9" />
        </Outline>
      );
    case "wand":
      return (
        <Outline>
          <path d="M4 20L15 9M14 4v3M19 9h-3M17.5 5.5l-2 2M9 4.5V6M5 8.5h1.5" />
        </Outline>
      );
    case "check":
      return (
        <Outline>
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </Outline>
      );
    case "plus":
      return (
        <Outline>
          <path d="M12 5v14M5 12h14" />
        </Outline>
      );
    case "warn":
      return (
        <Filled>
          <path d="M10.3 3.6a2 2 0 0 1 3.4 0l8.4 14.6A2 2 0 0 1 20.4 21H3.6a2 2 0 0 1-1.7-2.8z" />
          <path d="M12 9v5" className="icon-cut" />
          <circle cx="12" cy="17.3" r="1.25" className="icon-cut-dot" />
        </Filled>
      );
    case "error":
      return (
        <Filled>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 7v6" className="icon-cut" />
          <circle cx="12" cy="16.6" r="1.3" className="icon-cut-dot" />
        </Filled>
      );
    case "folder":
      return (
        <Filled>
          <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h4l2 2h7A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />
        </Filled>
      );
    case "restore":
      return (
        <Outline>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </Outline>
      );
    case "shield":
      return (
        <Outline>
          <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
          <path d="M8.5 12l2.5 2.5 4.5-5" />
        </Outline>
      );
    case "chevron":
      return (
        <Outline>
          <path d="M9 6l6 6-6 6" />
        </Outline>
      );
    case "chevron-down":
      return (
        <Outline>
          <path d="M7 10l5 5 5-5" />
        </Outline>
      );
    case "search":
      return (
        <Outline>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </Outline>
      );
    case "check-circle":
      return (
        <Filled>
          <circle cx="12" cy="12" r="10" />
          <path d="M7.5 12.5l3 3 6-6.5" className="icon-cut" />
        </Filled>
      );
    case "x-circle":
      return (
        <Filled>
          <circle cx="12" cy="12" r="10" />
          <path d="M8.5 8.5l7 7m0-7l-7 7" className="icon-cut" />
        </Filled>
      );
    case "minus-circle":
      return (
        <Outline>
          <circle cx="12" cy="12" r="9.5" />
          <path d="M8 12h8" />
        </Outline>
      );
    case "box":
      return (
        <Outline>
          <path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z" />
          <path d="M3 7.5l9 4.5 9-4.5M12 12v9" />
        </Outline>
      );
  }
}

function Outline({ children }: SvgProps) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

function Filled({ children }: SvgProps) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}
