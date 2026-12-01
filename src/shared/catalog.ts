import { z } from "zod";

export const toolSchema = z.enum(["claude", "codex"]);
export type Tool = z.infer<typeof toolSchema>;
export const tools = toolSchema.options;

export const itemTypeSchema = z.enum(["skill", "agent", "rules", "standard"]);
export type ItemType = z.infer<typeof itemTypeSchema>;

const variantSchema = z.object({
  manualOnly: z.boolean().optional(),
});

const catalogItemSchema = z.object({
  id: z.string().min(1),
  type: itemTypeSchema,
  summary: z.string().min(1),
  requires: z.array(z.string()),
  suggests: z.array(z.string()),
  variants: z.object({
    claude: variantSchema.optional(),
    codex: variantSchema.optional(),
  }),
});
export type CatalogItem = z.infer<typeof catalogItemSchema>;

export const catalogSchema = z.object({
  version: z.string(),
  buildDate: z.string(),
  items: z.array(catalogItemSchema),
});
export type Catalog = z.infer<typeof catalogSchema>;

export const CATALOG_FILE = "catalog.json";

export function isAvailableFor(item: CatalogItem, tool: Tool): boolean {
  return item.variants[tool] !== undefined;
}
