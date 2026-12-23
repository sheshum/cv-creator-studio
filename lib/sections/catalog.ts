/**
 * The sections a CV can have. The app owns this list; templates only decide how
 * sections look. Safe to import from client components.
 */
export interface FieldMeta {
  id: string;
  label: string;
  type: "text" | "email" | "tel" | "url" | "textarea";
  required?: boolean;
  placeholder?: string;
}

export interface SectionDefinition {
  title: string;
  /** Whether the section can hold more than one entry. */
  multiple: boolean;
  fields: FieldMeta[];
}

/** Always first and mandatory, so it is not one of the sections a user adds. */
export const PERSONAL_INFO: SectionDefinition = {
  title: "Personal details",
  multiple: false,
  fields: [
    { id: "fullName", label: "Full name", type: "text", required: true },
    { id: "headline", label: "Professional headline", type: "text" },
    { id: "email", label: "Email", type: "email" },
    { id: "phone", label: "Phone", type: "tel" },
    { id: "location", label: "Location", type: "text" },
    { id: "website", label: "Website", type: "url" },
  ],
};

export const SECTION_TYPES = ["summary", "experience", "education", "skills"] as const;
export type SectionType = (typeof SECTION_TYPES)[number];

export const SECTIONS: Record<SectionType, SectionDefinition> = {
  summary: {
    title: "Summary",
    multiple: false,
    fields: [{ id: "text", label: "Professional summary", type: "textarea", required: true }],
  },
  experience: {
    title: "Experience",
    multiple: true,
    fields: [
      { id: "role", label: "Role", type: "text", required: true },
      { id: "company", label: "Company", type: "text" },
      { id: "start", label: "Start", type: "text", placeholder: "Jan 2020" },
      { id: "end", label: "End", type: "text", placeholder: "Present" },
      { id: "description", label: "Description", type: "textarea" },
    ],
  },
  education: {
    title: "Education",
    multiple: true,
    fields: [
      { id: "degree", label: "Degree / program", type: "text", required: true },
      { id: "school", label: "School", type: "text" },
      { id: "start", label: "Start", type: "text" },
      { id: "end", label: "End", type: "text" },
    ],
  },
  skills: {
    title: "Skills",
    multiple: true,
    fields: [{ id: "name", label: "Skill", type: "text", required: true }],
  },
};
