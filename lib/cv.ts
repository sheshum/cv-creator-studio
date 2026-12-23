import "server-only";
import { cache } from "react";
import { z } from "zod";
import { getPool } from "./db";
import type { CvData } from "./templates/types";

export interface Cv {
  id: string;
  templateSlug: string;
  templateVersion: number;
  title: string;
  data: CvData;
}

const cvIdSchema = z.uuid();

interface Row {
  id: string;
  template_slug: string;
  template_version: number;
  title: string;
  data: CvData;
}

const toCv = (r: Row): Cv => ({
  id: r.id,
  templateSlug: r.template_slug,
  templateVersion: r.template_version,
  title: r.title,
  data: r.data,
});

export async function createCv(templateSlug: string, templateVersion: number): Promise<Cv> {
  const { rows } = await getPool().query<Row>(
    "insert into cvs (template_slug, template_version) values ($1, $2) returning *",
    [templateSlug, templateVersion],
  );
  return toCv(rows[0]);
}

// cache() dedupes the lookup between the edit layout and page within one request.
export const getCv = cache(async (id: string): Promise<Cv | null> => {
  if (!cvIdSchema.safeParse(id).success) return null;
  const { rows } = await getPool().query<Row>("select * from cvs where id = $1", [id]);
  return rows[0] ? toCv(rows[0]) : null;
});

/** Replaces one section's data (jsonb_set keeps the other sections untouched). */
export async function saveSection(id: string, sectionId: string, value: unknown): Promise<void> {
  await getPool().query(
    `update cvs
        set data = jsonb_set(data, array[$2::text], $3::jsonb, true), updated_at = now()
      where id = $1`,
    [id, sectionId, JSON.stringify(value)],
  );
}
