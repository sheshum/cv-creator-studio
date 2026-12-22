import { z } from "zod";

export const fieldMetaSchema = z.object({
  id: z.string().regex(/^[A-Za-z][A-Za-z0-9_]*$/),
  label: z.string().min(1),
  type: z.enum(["text", "email", "tel", "url", "textarea"]),
  required: z.boolean().optional(),
  placeholder: z.string().optional(),
});

export const sectionMetaSchema = z.object({
  id: z.string().regex(/^[A-Za-z][A-Za-z0-9_]*$/),
  title: z.string().min(1),
  /** Repeatable sections hold an array of entries; others hold one object. */
  repeatable: z.boolean(),
  /** Skippable sections may be left out of the CV; the user gets a "Skip" button. */
  skippable: z.boolean().default(false),
  fields: z.array(fieldMetaSchema).min(1),
});

/** Shape of a template's meta.json; validated when the template is loaded. */
export const templateMetaSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  description: z.string(),
  version: z.number().int().positive(),
  sections: z.array(sectionMetaSchema).min(1),
});

export type FieldType = z.infer<typeof fieldMetaSchema>["type"];
export type FieldMeta = z.infer<typeof fieldMetaSchema>;
export type SectionMeta = z.infer<typeof sectionMetaSchema>;
export type TemplateMeta = z.infer<typeof templateMetaSchema>;

export type SectionEntry = Record<string, string>;
/** Section id -> one entry, or a list of entries for repeatable sections. */
export type CvData = Record<string, SectionEntry | SectionEntry[]>;
