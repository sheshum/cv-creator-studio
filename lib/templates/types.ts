export type FieldType = "text" | "email" | "tel" | "url" | "textarea";

export interface FieldMeta {
  id: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
}

export interface SectionMeta {
  id: string;
  title: string;
  /** Repeatable sections hold an array of entries; others hold one object. */
  repeatable: boolean;
  fields: FieldMeta[];
}

export interface TemplateMeta {
  slug: string;
  name: string;
  description: string;
  version: number;
  sections: SectionMeta[];
}

export type SectionEntry = Record<string, string>;
/** Section id -> one entry, or a list of entries for repeatable sections. */
export type CvData = Record<string, SectionEntry | SectionEntry[]>;
