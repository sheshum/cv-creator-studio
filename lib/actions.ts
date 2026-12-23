"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createCv, updateContent } from "./cv";
import {
  addSection,
  ContentError,
  MAX_ENTRIES,
  removeSection,
  sectionTypeSchema,
  setEntries,
  setPersonal,
  type CvContent,
  type Entry,
} from "./sections/content";
import type { SectionType } from "./sections/catalog";
import { getTemplate } from "./templates/load";

export type SaveResult = { ok: true; content: CvContent } | { ok: false; error: string };

const cvIdSchema = z.uuid();
const entrySchema = z.record(z.string(), z.string());
const entriesSchema = z.array(entrySchema).max(MAX_ENTRIES);

export async function startCv(formData: FormData) {
  const { template: slug } = z.object({ template: z.string() }).parse(Object.fromEntries(formData));
  const template = await getTemplate(slug);
  if (!template) throw new Error("Unknown template");
  const cv = await createCv(template.slug, template.version);
  redirect(`/cv/${cv.id}/edit`);
}

/** Applies a change and reports problems the person can fix; anything else is thrown. */
async function save(cvId: string, change: (content: CvContent) => CvContent): Promise<SaveResult> {
  try {
    return { ok: true, content: await updateContent(cvIdSchema.parse(cvId), change) };
  } catch (e) {
    if (e instanceof ContentError) return { ok: false, error: e.message };
    throw e;
  }
}

export async function savePersonalInfo(cvId: string, entry: Entry) {
  const value = entrySchema.parse(entry);
  return save(cvId, (content) => setPersonal(content, value));
}

export async function addCvSection(cvId: string, type: SectionType) {
  const value = sectionTypeSchema.parse(type);
  return save(cvId, (content) => addSection(content, value));
}

export async function saveCvSection(cvId: string, type: SectionType, entries: Entry[]) {
  const value = sectionTypeSchema.parse(type);
  const list = entriesSchema.parse(entries);
  return save(cvId, (content) => setEntries(content, value, list));
}

export async function removeCvSection(cvId: string, type: SectionType) {
  const value = sectionTypeSchema.parse(type);
  return save(cvId, (content) => removeSection(content, value));
}
