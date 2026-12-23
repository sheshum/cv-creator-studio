import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parseTemplate, type Template } from "./types";

const TEMPLATES_DIR = path.join(process.cwd(), "templates");
const SLUG = /^[a-z0-9-]+$/;

export async function listTemplates(): Promise<Template[]> {
  const files = (await readdir(TEMPLATES_DIR)).filter((f) => f.endsWith(".json")).sort();
  const templates = await Promise.all(files.map((f) => getTemplate(f.slice(0, -".json".length))));
  return templates.filter((t): t is Template => t !== null);
}

/** The template, or null if there is none or its file is invalid (the reason is logged). */
export async function getTemplate(slug: string): Promise<Template | null> {
  if (!SLUG.test(slug)) return null;
  try {
    const raw = await readFile(path.join(TEMPLATES_DIR, `${slug}.json`), "utf8");
    return parseTemplate(slug, JSON.parse(raw));
  } catch (error) {
    console.error(`Could not load template "${slug}"`, error);
    return null;
  }
}
