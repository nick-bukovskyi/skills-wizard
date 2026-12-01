import "./ToolMark.css";
import type { Tool } from "../../../shared/catalog/catalog.schema";
import claudeLogo from "../assets/claude-logo.svg";
import codexLogo from "../assets/codex-logo.svg";

interface ToolMarkProps {
  tool: Tool;
  size: "small" | "medium" | "large";
}

const LOGOS: Record<Tool, string> = { claude: claudeLogo, codex: codexLogo };

export function ToolMark({ tool, size }: ToolMarkProps) {
  return (
    <span
      className="tool-mark"
      data-tool={tool}
      data-size={size}
      aria-hidden="true"
    >
      <img src={LOGOS[tool]} alt="" />
    </span>
  );
}
