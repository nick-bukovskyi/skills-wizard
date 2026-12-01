import type { ItemType, Tool } from "../../src/shared/catalog";

export interface ManifestItem {
  id: string;
  type: ItemType;
  tools: Tool[];
  summary: string;
  requires?: string[];
  suggests?: string[];
}

const BOTH: Tool[] = ["claude", "codex"];

export const manifest: ManifestItem[] = [
  {
    id: "global-rules",
    type: "rules",
    tools: BOTH,
    summary:
      "Global rules for every task: communication, coding, Git, and data safety",
    suggests: ["commit", "pr", "implement-task"],
  },
  {
    id: "coding-standard",
    type: "standard",
    tools: BOTH,
    summary:
      "JavaScript and TypeScript coding standard that code changes and reviews follow",
  },
  {
    id: "scope",
    type: "skill",
    tools: BOTH,
    summary:
      "Turns a feature idea into a scope by resolving every decision with you in question rounds",
    suggests: [
      "codebase-design",
      "prototype",
      "improve-codebase-architecture",
      "decompose-scope",
    ],
  },
  {
    id: "decompose-scope",
    type: "skill",
    tools: BOTH,
    summary:
      "Splits a confirmed scope into small, reviewable tasks in a .scope tracker",
    suggests: ["implement-task", "orchestrate"],
  },
  {
    id: "implement-task",
    type: "skill",
    tools: BOTH,
    summary:
      "Implements one code change to the coding standard and validates it",
    suggests: ["coding-standard"],
  },
  {
    id: "orchestrate",
    type: "skill",
    tools: BOTH,
    summary:
      "Runs several tasks through implementer and reviewer subagents, in a row or in parallel",
    requires: ["implement-task", "review-task", "implementer", "reviewer"],
    suggests: ["commit"],
  },
  {
    id: "review-task",
    type: "skill",
    tools: BOTH,
    summary:
      "Reviews code changes against the standard and against what the task asked",
    requires: ["reviewer"],
    suggests: ["coding-standard"],
  },
  {
    id: "format-code",
    type: "skill",
    tools: BOTH,
    summary: "Formats and cleans up code with no behavior change",
  },
  {
    id: "codebase-design",
    type: "skill",
    tools: BOTH,
    summary:
      "Reference terms and principles for module shape, interfaces, and seams",
  },
  {
    id: "improve-codebase-architecture",
    type: "skill",
    tools: BOTH,
    summary:
      "Finds structural problems in a codebase and shows them in a visual HTML report",
    requires: ["codebase-design", "prototyper"],
    suggests: ["coding-standard"],
  },
  {
    id: "prototype",
    type: "skill",
    tools: BOTH,
    summary: "Builds a throwaway prototype that answers one design question",
    requires: ["prototyper"],
  },
  {
    id: "commit",
    type: "skill",
    tools: BOTH,
    summary: "Commits local changes as logical commits with your message rules",
  },
  {
    id: "pr",
    type: "skill",
    tools: BOTH,
    summary:
      "Writes pull request titles and descriptions with a visual summary",
  },
  {
    id: "handoff",
    type: "skill",
    tools: BOTH,
    summary:
      "Writes a handoff file so another session or person can continue the work",
  },
  {
    id: "finish",
    type: "skill",
    tools: BOTH,
    summary:
      "Closes a chat cleanly and removes the worktrees, branches, and temp files it made",
  },
  {
    id: "retro",
    type: "skill",
    tools: BOTH,
    summary:
      "Reviews a finished session and suggests improvements to rules, skills, and tools",
  },
  {
    id: "sub-chat",
    type: "skill",
    tools: ["claude"],
    summary:
      "Hands parts of the work to linked sub-sessions in the Claude desktop app",
  },
  {
    id: "chrome-test",
    type: "skill",
    tools: ["codex"],
    summary:
      "Tests a feature in Google Chrome through realistic happy paths and edge cases",
  },
  {
    id: "implementer",
    type: "agent",
    tools: BOTH,
    summary: "Subagent that implements one task by following implement-task",
    requires: ["implement-task"],
  },
  {
    id: "reviewer",
    type: "agent",
    tools: BOTH,
    summary:
      "Read-only subagent that reviews one axis by following review-task",
    requires: ["review-task"],
  },
  {
    id: "prototyper",
    type: "agent",
    tools: BOTH,
    summary: "Subagent that builds one throwaway visual for a decision",
  },
];
