import { z } from "zod";

import { toolSchema } from "../catalog/catalog.schema";
import { conflictChoiceSchema } from "../contracts/plan.schema";

export const selectionRequestSchema = z.object({
  selection: z.array(z.string()),
  targets: z.array(toolSchema),
});
export type SelectionRequest = z.infer<typeof selectionRequestSchema>;

export const planRequestSchema = selectionRequestSchema.extend({
  resolutions: z.record(z.string(), conflictChoiceSchema),
});
export type PlanRequest = z.infer<typeof planRequestSchema>;
