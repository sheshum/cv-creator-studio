/**
 * The template file format (templates/<slug>.json). A template only decides how
 * a CV looks; which sections exist is up to the app (lib/sections/catalog.ts).
 * Anything left out gets the default below. Unknown keys are rejected, so typos
 * show up when the template loads.
 */
import { z } from "zod";
import { SECTION_TYPES, type SectionType } from "../sections/catalog";

export const SCHEMA_VERSION = 1;

/** Ways each section can be shown. The first is the default. */
export const DISPLAYS = {
  summary: ["paragraph"],
  experience: ["dates-right", "dates-left"],
  education: ["dates-right", "dates-left"],
  skills: ["inline", "bullets"],
} as const satisfies Record<SectionType, readonly [string, ...string[]]>;

// Only plain hex colors, so a template can't put other CSS into the page.
const color = z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "expected a hex color like #1d4ed8");

const titleStyle = {
  show: z.boolean(),
  uppercase: z.boolean(),
  weight: z.enum(["normal", "bold"]),
  color: z.union([z.enum(["text", "accent"]), color]),
  background: z.union([z.literal("none"), color]),
  divider: z.enum(["none", "full-width", "text-width"]),
};

const sectionTitle = z.strictObject({
  show: titleStyle.show.default(true),
  uppercase: titleStyle.uppercase.default(true),
  weight: titleStyle.weight.default("bold"),
  color: titleStyle.color.default("text"),
  background: titleStyle.background.default("none"),
  divider: titleStyle.divider.default("full-width"),
});

/** What one section may change about its title; "text" renames it. */
const titleOverride = z.strictObject({ ...titleStyle, text: z.string().min(1) }).partial();

function sectionStyle<T extends SectionType>(type: T) {
  return z
    .strictObject({ title: titleOverride, display: z.enum(DISPLAYS[type]) })
    .partial()
    .optional();
}

export const templateSchema = z
  .strictObject({
    schemaVersion: z.literal(SCHEMA_VERSION),
    name: z.string().min(1),
    description: z.string(),
    /** Revision of this design, recorded on each CV made with it. */
    version: z.number().int().positive(),
    tags: z.array(z.string().regex(/^[a-z0-9-]+$/)).default([]),
    theme: z
      .strictObject({
        font: z.enum(["serif", "sans", "mono"]).default("serif"),
        fontSize: z.number().min(10).max(18).default(14),
        textColor: color.default("#1a1a1a"),
        accentColor: color.default("#999999"),
      })
      .prefault({}),
    layout: z
      .strictObject({
        type: z.enum(["single", "sidebar-left", "sidebar-right"]).default("single"),
        /** Sections placed in the sidebar; the rest go in the main column. */
        sidebar: z.array(z.enum(SECTION_TYPES)).default([]),
      })
      .prefault({})
      .refine((l) => l.type !== "single" || l.sidebar.length === 0, "a single-column layout has no sidebar"),
    sectionTitle: sectionTitle.prefault({}),
    sections: z
      .strictObject({
        summary: sectionStyle("summary"),
        experience: sectionStyle("experience"),
        education: sectionStyle("education"),
        skills: sectionStyle("skills"),
      })
      .prefault({}),
  });

export type Template = z.infer<typeof templateSchema> & { slug: string };

/**
 * Upgrades from older formats: UPGRADES[n] turns a version n file into n + 1.
 * When the format changes, bump SCHEMA_VERSION and add a step here.
 */
const UPGRADES: Record<number, (file: Record<string, unknown>) => Record<string, unknown>> = {};

/** Validates a template file, upgrading it first if it uses an older format. Throws if it can't. */
export function parseTemplate(slug: string, raw: unknown): Template {
  let file = z.looseObject({ schemaVersion: z.number().int().positive() }).parse(raw) as Record<string, unknown>;
  for (let v = file.schemaVersion as number; v < SCHEMA_VERSION; v++) {
    if (!UPGRADES[v]) throw new Error(`No upgrade from schemaVersion ${v}`);
    file = { ...UPGRADES[v](file), schemaVersion: v + 1 };
  }
  return { ...templateSchema.parse(file), slug };
}
