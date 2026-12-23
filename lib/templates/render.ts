/** Turns CV content into the template's HTML. Runs on the server (PDF) and in the browser (live preview). */
import Mustache from "mustache";
import { SECTIONS } from "../sections/catalog";
import { normalizeEntries, type CvContent } from "../sections/content";

/**
 * Templates are Mustache (logic-less, values HTML-escaped). They get `personal`
 * and `sections`, the latter in the user's order, each item keyed by its type:
 * {{#sections}}{{#experience}}{{#entries}}…{{/entries}}{{/experience}}{{/sections}}.
 * Sections with nothing filled in are left out.
 */
export function renderCv(html: string, content: CvContent): string {
  const sections = content.sections.flatMap(({ type, entries }) => {
    const filled = normalizeEntries(SECTIONS[type], entries);
    return filled.length ? [{ [type]: { entries: filled } }] : [];
  });
  return Mustache.render(html, { personal: content.personal, sections });
}
