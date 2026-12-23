import "server-only";
import { getCv } from "@/lib/cv";
import { getTemplate } from "@/lib/templates/load";
import { renderCv } from "@/lib/templates/render";

/** Renders a CV to its template HTML, or null if the CV or template is missing. */
export async function renderCvHtml(id: string) {
  const cv = await getCv(id);
  const template = cv && (await getTemplate(cv.templateSlug));
  if (!cv || !template) return null;
  return { cv, html: renderCv(template, cv.content) };
}
