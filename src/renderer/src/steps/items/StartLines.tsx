import type {
  CatalogItem,
  Tool,
} from "../../../../shared/catalog/catalog.schema";
import { TOOL_NAMES } from "../../components/tool-names";

interface StartLinesProps {
  item: CatalogItem;
  availableTools: Tool[];
}

export function StartLines({ item, availableTools }: StartLinesProps) {
  const isManual = (tool: Tool) => item.variants[tool]?.manualOnly === true;
  const [firstTool] = availableTools;

  if (firstTool === undefined) {
    return null;
  }

  if (availableTools.length === 1) {
    return isManual(firstTool) ? (
      <>
        You start it yourself with <Command item={item} tool={firstTool} />
      </>
    ) : (
      <>
        Starts on its own when a task fits, or you start it with{" "}
        <Command item={item} tool={firstTool} />
      </>
    );
  }

  if (isManual("claude") === isManual("codex")) {
    return isManual("claude") ? (
      <>
        You start it yourself: <Command item={item} tool="claude" /> in Claude
        Code, <Command item={item} tool="codex" /> in Codex
      </>
    ) : (
      <>
        Starts on its own when a task fits, or you start it with{" "}
        <Command item={item} tool="claude" /> (
        <Command item={item} tool="codex" /> in Codex)
      </>
    );
  }

  return availableTools.map((tool) => (
    <div key={tool}>
      <b>{TOOL_NAMES[tool]}:</b>{" "}
      {isManual(tool)
        ? "you start it yourself with"
        : "starts on its own when a task fits, or you start it with"}{" "}
      <Command item={item} tool={tool} />
    </div>
  ));
}

interface CommandProps {
  item: CatalogItem;
  tool: Tool;
}

function Command({ item, tool }: CommandProps) {
  return (
    <code>
      {tool === "claude" ? "/" : "$"}
      {item.id}
    </code>
  );
}
