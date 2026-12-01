import type { Screen } from "./app.types";

export const STEP_INDEX: Record<Screen["name"], number> = {
  loading: -1,
  "load-error": -1,
  tools: 0,
  items: 1,
  files: 2,
  review: 3,
  installing: 4,
  done: 4,
};
