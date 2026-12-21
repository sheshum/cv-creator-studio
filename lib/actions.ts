"use server";

import { redirect } from "next/navigation";
import { createCv, getCv, saveSection as persistSection } from "./cv";
import { getTemplateMeta } from "./templates/load";
import type { SectionEntry, SectionMeta } from "./templates/types";

const MAX_LEN = 5000;
const MAX_ENTRIES = 30;

export async function startCv(formData: FormData) {
  const slug = String(formData.get("template") ?? "");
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
  const cvId = String(formData.get("cvId") ?? "");
  const sectionId = String(formData.get("sectionId") ?? "");
  const intent = String(formData.get("intent") ?? "next");

  const cv = await getCv(cvId);
  if (!cv) throw new Error("CV not found");
  const meta = await getTemplateMeta(cv.templateSlug);
  const index = meta?.sections.findIndex((s) => s.id === sectionId) ?? -1;
  if (!meta || index < 0) throw new Error("Unknown section");
  const section = meta.sections[index];

  // Only fields declared in the template's meta.json are ever stored.
  let value: SectionEntry | SectionEntry[];
  if (section.repeatable) {
    const count = Math.min(Number(formData.get("count")) || 0, MAX_ENTRIES);
    value = Array.from({ length: count }, (_, i) => readEntry(formData, section, `e.${i}.`)).filter((e) =>
      Object.values(e).some(Boolean),
    );
  } else {
    value = readEntry(formData, section, "f.");
  }
  await persistSection(cv.id, section.id, value);

  if (intent === "back") {
    redirect(index === 0 ? "/templates" : `/cv/${cv.id}/edit/${meta.sections[index - 1].id}`);
  }
  redirect(
    index === meta.sections.length - 1
      ? `/cv/${cv.id}/preview`
      : `/cv/${cv.id}/edit/${meta.sections[index + 1].id}`,
  );
}
