import "server-only";
import { renderCvHtml } from "@/lib/cv-render";
import { htmlToPdf } from "./html-to-pdf";

function pdfFileName(name = "") {
  const base = name
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .replace(/[^\w-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "cv"}.pdf`;
}

/** Exports a CV as a PDF file, or null if the CV or template is missing. */
export async function exportCvPdf(id: string) {
  const rendered = await renderCvHtml(id);
  if (!rendered) return null;
  return { fileName: pdfFileName(rendered.cv.content.personal.fullName), pdf: await htmlToPdf(rendered.html) };
}
