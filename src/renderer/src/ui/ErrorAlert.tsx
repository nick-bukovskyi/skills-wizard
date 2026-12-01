import { useState } from "react";

import "./ErrorAlert.css";
import { Collapse } from "./Collapse";
import { Icon } from "./Icon";

interface ErrorAlertProps {
  title: string;
  details: string;
}

export function ErrorAlert({ title, details }: ErrorAlertProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="alert" role="alert">
      <Icon name="error" />
      <div>
        <b>{title}</b>
        <button
          type="button"
          className="link-button details-toggle"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? "Hide error details" : "Show error details"}
        </button>
        <Collapse isOpen={isOpen}>
          <p className="error-text">{details}</p>
        </Collapse>
      </div>
    </div>
  );
}
