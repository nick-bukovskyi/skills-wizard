import { z } from "zod";

export const skillFrontmatterSchema = z.object({
  name: z.string().min(1),
  "disable-model-invocation": z.boolean().optional(),
});
