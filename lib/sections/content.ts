/**
 * What a CV holds, and the only ways to change it. Pure functions, so the server
 * and (later) the live preview can share them.
 */
import { z } from "zod";
import { PERSONAL_INFO, SECTIONS, SECTION_TYPES, type SectionDefinition, type SectionType } from "./catalog";

export const MAX_FIELD_LENGTH = 5000;
export const MAX_ENTRIES = 100;

export type Entry = Record<string, string>;

export interface CvSection {
  type: SectionType;
  entries: Entry[];
}

export interface CvContent {
  personal: Entry;
  /** In the order they appear on the CV. Each type appears at most once. */
  sections: CvSection[];
}

/** An error whose message is meant for the person editing the CV. */
export class ContentError extends Error {}

export const emptyContent = (): CvContent => ({ personal: {}, sections: [] });

export const sectionTypeSchema = z.enum(SECTION_TYPES);

/** Keeps only declared fields, as trimmed strings capped in length. */
export function cleanEntry(definition: SectionDefinition, raw: Entry): Entry {
  return Object.fromEntries(
    definition.fields.map((f) => [f.id, String(raw[f.id] ?? "").trim().slice(0, MAX_FIELD_LENGTH)]),
  );
}

function assertRequired(definition: SectionDefinition, entry: Entry): void {
  const missing = definition.fields.find((f) => f.required && !entry[f.id]);
  if (missing) throw new ContentError(`${definition.title}: "${missing.label}" is required`);
}

export function setPersonal(content: CvContent, raw: Entry): CvContent {
  const personal = cleanEntry(PERSONAL_INFO, raw);
  assertRequired(PERSONAL_INFO, personal);
  return { ...content, personal };
}

/** Appends an empty section. Adding a type that is already there changes nothing. */
export function addSection(content: CvContent, type: SectionType): CvContent {
  if (content.sections.some((s) => s.type === type)) return content;
  return { ...content, sections: [...content.sections, { type, entries: [] }] };
}

/** Entries as they would be saved: declared fields only, entries with every field blank dropped. */
export function normalizeEntries(definition: SectionDefinition, raw: Entry[]): Entry[] {
  return raw.map((e) => cleanEntry(definition, e)).filter((e) => Object.values(e).some(Boolean));
}

/** Replaces a section's entries. Entries with every field blank are dropped. */
export function setEntries(content: CvContent, type: SectionType, raw: Entry[]): CvContent {
  if (!content.sections.some((s) => s.type === type)) throw new ContentError(`Section "${type}" has not been added`);
  const definition = SECTIONS[type];
  const entries = normalizeEntries(definition, raw);
  const limit = definition.multiple ? MAX_ENTRIES : 1;
  if (entries.length > limit) throw new ContentError(`${definition.title}: at most ${limit} entries`);
  for (const entry of entries) assertRequired(definition, entry);
  return { ...content, sections: content.sections.map((s) => (s.type === type ? { type, entries } : s)) };
}

export function removeSection(content: CvContent, type: SectionType): CvContent {
  return { ...content, sections: content.sections.filter((s) => s.type !== type) };
}
