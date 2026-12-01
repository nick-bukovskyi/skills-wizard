import { motion } from "motion/react";
import { useState, type ReactNode } from "react";

import "./DoneHero.css";
import { TOOL_NAMES } from "../../components/tool-names";
import { ToolMark } from "../../components/ToolMark";
import { calm, heroDelay } from "../../theme/motion";
import { Collapse } from "../../ui/Collapse";
import { CountUp } from "./CountUp";
import type { DoneTone, ToolCounts } from "./done.types";
import { HeroIcon } from "./HeroIcon";

interface DoneHeroProps {
  tone: DoneTone;
  title: string;
  sentence: ReactNode;
  toolCounts: ToolCounts[];
  errorDetails: string | null;
  isRestore: boolean;
  isFilesOpen: boolean;
  onFilesToggle: () => void;
}

export function DoneHero({
  tone,
  title,
  sentence,
  toolCounts,
  errorDetails,
  isRestore,
  isFilesOpen,
  onFilesToggle,
}: DoneHeroProps) {
  const [isErrorOpen, setIsErrorOpen] = useState(false);

  return (
    <section
      className="hero"
      data-tone={tone}
      role={tone === "success" ? "status" : "alert"}
      aria-labelledby="done-title"
    >
      <HeroIcon tone={tone} isRestore={isRestore} />
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...calm, delay: heroDelay }}
      >
        <h1 id="done-title">{title}</h1>
        <p className="hero-text">{sentence}</p>

        <div
          className="hero-cards"
          data-single={toolCounts.length === 1 || undefined}
        >
          {toolCounts.map((card) => (
            <div key={card.tool} className="hero-card">
              <div className="hero-card-head">
                <ToolMark tool={card.tool} size="small" />
                <b>{TOOL_NAMES[card.tool]}</b>
              </div>
              <dl className="hero-pairs" data-columns={card.counts.length}>
                {card.counts.map((count) => (
                  <div
                    key={count.label}
                    data-tone={
                      count.value === 0 ? "zero" : (count.tone ?? undefined)
                    }
                  >
                    <dt>{count.label}</dt>
                    <dd>
                      <CountUp value={count.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="link-button"
            aria-expanded={isFilesOpen}
            onClick={onFilesToggle}
          >
            {isFilesOpen ? "Hide the file list" : "See every file"}
          </button>
          {errorDetails && (
            <button
              type="button"
              className="link-button"
              aria-expanded={isErrorOpen}
              onClick={() => setIsErrorOpen(!isErrorOpen)}
            >
              {isErrorOpen ? "Hide error details" : "Show error details"}
            </button>
          )}
        </div>
        {errorDetails && (
          <Collapse isOpen={isErrorOpen}>
            <p className="error-text hero-error">{errorDetails}</p>
          </Collapse>
        )}
      </motion.div>
    </section>
  );
}
