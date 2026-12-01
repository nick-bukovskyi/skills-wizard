import { z } from "zod";

export const conflictChoiceSchema = z.enum([
  "replace",
  "copy",
  "merge",
  "keep",
]);
export type ConflictChoice = z.infer<typeof conflictChoiceSchema>;
