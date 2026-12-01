import { motion } from "motion/react";

import "./Sidebar.css";
import { settle } from "../theme/motion";
import { Icon } from "../ui/Icon";
import type { SidebarStep } from "./app.types";

interface SidebarProps {
  steps: SidebarStep[];
  currentIndex: number;
  about: { version: string; buildDate: string } | null;
  onNavigate: (index: number) => void;
}

const buildDateFormat = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function Sidebar({
  steps,
  currentIndex,
  about,
  onNavigate,
}: SidebarProps) {
  return (
    <nav className="sidebar" aria-label="Setup steps">
      <div className="side-label">Setup</div>
      <ol className="steps">
        {steps.map((step, index) => (
          <li key={step.name}>
            <button
              type="button"
              className="step"
              data-position={stepPosition(index, currentIndex)}
              aria-current={index === currentIndex ? "step" : undefined}
              disabled={!step.isNavigable}
              onClick={() => onNavigate(index)}
            >
              {index === currentIndex && (
                <motion.span
                  className="step-highlight"
                  layoutId="current-step"
                  transition={settle}
                />
              )}
              <span className="step-icon">
                <Icon name={step.icon} />
              </span>
              <span className="step-text">
                <span className="step-name">{step.name}</span>
                {step.status && (
                  <span
                    className="step-status"
                    data-warning={step.isWarning || undefined}
                  >
                    {step.status}
                  </span>
                )}
              </span>
              {step.isComplete && (
                <span className="step-mark">
                  <Icon name="check" />
                </span>
              )}
            </button>
          </li>
        ))}
      </ol>
      <div className="side-foot">
        <div>
          <b>Skills Wizard</b>
          {about && (
            <small>
              Version {about.version} · built{" "}
              {buildDateFormat.format(new Date(`${about.buildDate}T00:00`))}
            </small>
          )}
        </div>
      </div>
    </nav>
  );
}

function stepPosition(index: number, currentIndex: number): string {
  if (index === currentIndex) {
    return "current";
  }

  return index < currentIndex ? "past" : "future";
}
