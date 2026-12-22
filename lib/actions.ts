"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createCv, getCv, saveSection as persistSection } from "./cv";
import { getTemplateMeta } from "./templates/load";
import type { SectionEntry, SectionMeta } from "./templates/types";

const MAX_LEN = 5000;
const MAX_ENTRIES = 30;

const startSchema = z.object({ template: z.string() });

const saveSchema = z.object({
  cvId: z.uuid(),
  sectionId: z.string(),
  intent: z.union([z.enum(["back", "next"]), z.string().regex(/^goto:[\w-]+$/)]).default("next"),
  count: z.coerce.number().int().min(0).max(MAX_ENTRIES).catch(0),
});

export async function startCv(formData: FormData) {
  const { template: slug } = startSchema.parse(Object.fromEntries(formData));
  const meta = await getTemplateMeta(slug);
  if (!meta) throw new Error("Unknown template");
  const cv = await createCv(meta.slug, meta.version);
  redirect(`/cv/${cv.id}/edit/${meta.sections[0].id}`);
}

function readEntry(formData: FormData, section: SectionMeta, prefix: string): SectionEntry {
  const entry: SectionEntry = {};
  for (const f of section.fields) {
    entry[f.id] = String(formData.get(`${prefix}${f.id}`) ?? "").trim().slice(0, MAX_LEN);
  }
  return entry;
}

export async function saveSection(formData: FormData) {
  const { cvId, sectionId, intent, count } = saveSchema.parse(Object.fromEntries(formData));

  const cv = await getCv(cvId);
  if (!cv) throw new Error("CV not found");
  const meta = await getTemplateMeta(cv.templateSlug);
  const index = meta?.sections.findIndex((s) => s.id === sectionId) ?? -1;
  if (!meta || index < 0) throw new Error("Unknown section");
  const section = meta.sections[index];

  // Only fields declared in the template's meta.json are ever stored.
  const skipped = intent === "skip";
  if (skipped && !section.skippable) throw new Error("Section is not skippable");
  let value: SectionEntry | SectionEntry[];
  if (skipped) {
    // Skipping clears any earlier input so the section is left out of the CV.
    value = section.repeatable ? [] : {};
  } else if (section.repeatable) {
    value = Array.from({ length: count }, (_, i) => readEntry(formData, section, `e.${i}.`)).filter((e) =>
      Object.values(e).some(Boolean),
    );
  } else {
    value = readEntry(formData, section, "f.");
  }
  await persistSection(cv.id, section.id, value);

  if (intent.startsWith("goto:")) {
    const target = intent.slice("goto:".length);
    if (target === "templates") redirect("/templates");
    if (target === "preview") redirect(`/cv/${cv.id}/preview`);
    if (!meta.sections.some((s) => s.id === target)) throw new Error("Unknown section");
    redirect(`/cv/${cv.id}/edit/${target}`);
  }
  if (intent === "back") {
    redirect(index === 0 ? "/templates" : `/cv/${cv.id}/edit/${meta.sections[index - 1].id}`);
  }
  redirect(
    index === meta.sections.length - 1
      ? `/cv/${cv.id}/preview`
      : `/cv/${cv.id}/edit/${meta.sections[index + 1].id}`,
  );
}
