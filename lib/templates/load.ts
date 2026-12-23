import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { templateMetaSchema, type TemplateMeta } from "./types";

const TEMPLATES_DIR = path.join(process.cwd(), "templates");
const SLUG = /^[a-z0-9-]+$/;

export async function listTemplates(): Promise<TemplateMeta[]> {
  const entries = await readdir(TEMPLATES_DIR, { withFileTypes: true });
  const metas = await Promise.all(
    entries.filter((e) => e.isDirectory()).map((e) => getTemplateMeta(e.name)),
  );
  return metas.filter((m): m is TemplateMeta => m !== null);
}

export const getTemplateMeta = cache(async (slug: string): Promise<TemplateMeta | null> => {
  if (!SLUG.test(slug)) return null;
  try {
    const raw = await readFile(path.join(TEMPLATES_DIR, slug, "meta.json"), "utf8");
    const parsed = templateMetaSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      console.error(`Invalid meta.json for template "${slug}":`, parsed.error.message);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
});

export async function getTemplateHtml(slug: string): Promise<string | null> {
  if (!SLUG.test(slug)) return null;
  try {
    return await readFile(path.join(TEMPLATES_DIR, slug, "template.html"), "utf8");
  } catch {
    return null;
  }
}
