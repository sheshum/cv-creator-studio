import "server-only";
import { getCv } from "@/lib/cv";
import { getTemplateHtml } from "@/lib/templates/load";
import { renderTemplate } from "@/lib/templates/render";
import { htmlToPdf } from "./html-to-pdf";

/** Renders a CV to its template HTML, or null if the CV or template is missing. */
export async function renderCvHtml(id: string) {
  const cv = await getCv(id);
  const html = cv && (await getTemplateHtml(cv.templateSlug));
  if (!cv || !html) return null;
  return { cv, html: renderTemplate(html, cv.data) };
}

function pdfFileName(data: unknown) {
  const name = (data as { personal?: { fullName?: unknown } } | null)?.personal?.fullName;
  const base = typeof name === "string" ? name.replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "") : "";
  return `${base || "cv"}.pdf`;
}

/** Exports a CV as a PDF file, or null if the CV or template is missing. */
export async function exportCvPdf(id: string) {
  const rendered = await renderCvHtml(id);
  if (!rendered) return null;
  return { fileName: pdfFileName(rendered.cv.data), pdf: await htmlToPdf(rendered.html) };
}
