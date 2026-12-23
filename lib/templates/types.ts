import { z } from "zod";

/** Shape of a template's meta.json; validated when the template is loaded. */
export const templateMetaSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  description: z.string(),
  version: z.number().int().positive(),
});

export type TemplateMeta = z.infer<typeof templateMetaSchema>;
