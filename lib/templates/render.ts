import Mustache from "mustache";

const isEmpty = (v: unknown): boolean =>
  v == null ||
  (typeof v === "string" && v.trim() === "") ||
  (Array.isArray(v) && v.every(isEmpty)) ||
  (typeof v === "object" && !Array.isArray(v) && Object.values(v as object).every(isEmpty));

/**
 * Renders a template with Mustache (logic-less, values HTML-escaped by default).
 * Besides the CV data, templates get `has.<section>` flags so a heading can be
 * shown only when a section has content: {{#has.experience}}<h2>…{{/has.experience}}
 */
export function renderTemplate(html: string, data: Record<string, unknown>): string {
  const has = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, !isEmpty(v)]));
  return Mustache.render(html, { ...data, has });
}
