import { PERSONAL_INFO, SECTIONS, type SectionType } from "@/lib/sections/catalog";
import { cleanEntry, normalizeEntries, type CvContent } from "@/lib/sections/content";

/** The parts of the editor that open and close: personal details, then one per section. */
export type Panel = "personal" | SectionType;

export const panelTitle = (panel: Panel) => (panel === "personal" ? PERSONAL_INFO.title : SECTIONS[panel].title);

export const entriesOf = (content: CvContent, type: SectionType) =>
  content.sections.find((section) => section.type === type)?.entries ?? [];

/** A line about what a panel holds, for when it is closed. */
export function summaryOf(panel: Panel, content: CvContent): string {
  if (panel === "personal") return content.personal.fullName || "Not filled in yet";
  const entries = normalizeEntries(SECTIONS[panel], entriesOf(content, panel));
  if (!entries.length) return "Nothing added yet";
  const [firstField] = SECTIONS[panel].fields;
  return entries.map((entry) => entry[firstField.id]).filter(Boolean).join(", ");
}

/** Whether a panel holds typing that has not been saved. */
export function isDirty(panel: Panel, draft: CvContent, saved: CvContent): boolean {
  const comparable = (content: CvContent) =>
    JSON.stringify(
      panel === "personal"
        ? cleanEntry(PERSONAL_INFO, content.personal)
        : normalizeEntries(SECTIONS[panel], entriesOf(content, panel)),
    );
  return comparable(draft) !== comparable(saved);
}
