import "server-only";
import { getCv } from "@/lib/cv";
import { getTemplateHtml } from "@/lib/templates/load";
import { renderTemplate } from "@/lib/templates/render";

/** Renders a CV to its template HTML, or null if the CV or template is missing. */
export async function renderCvHtml(id: string) {
  const cv = await getCv(id);
  const html = cv && (await getTemplateHtml(cv.templateSlug));
  if (!cv || !html) return null;
  return { cv, html: renderTemplate(html, cv.data) };
}
