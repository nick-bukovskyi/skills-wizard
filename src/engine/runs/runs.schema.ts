import { z } from "zod";

import type { RunEntry, RunKind } from "../../shared/contracts/run.types";

const runEntrySchema = z.object({
  target: z.string(),
  before: z.string().nullable(),
  status: z.enum(["started", "done"]),
}) satisfies z.ZodType<RunEntry>;

export const runLogSchema = z.object({
  kind: z.enum(["install", "restore"]) satisfies z.ZodType<RunKind>,
  startedAt: z.string(),
  entries: z.array(runEntrySchema),
  error: z.string().nullable(),
});
export type RunLog = z.infer<typeof runLogSchema>;
