import "server-only";
import { getPool } from "./db";
import type { CvData } from "./templates/types";

export interface Cv {
  id: string;
  templateSlug: string;
  templateVersion: number;
  title: string;
  data: CvData;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

export async function getCv(id: string): Promise<Cv | null> {
  if (!UUID.test(id)) return null;
  const { rows } = await getPool().query<Row>("select * from cvs where id = $1", [id]);
  return rows[0] ? toCv(rows[0]) : null;
}

/** Replaces one section's data (jsonb_set keeps the other sections untouched). */
export async function saveSection(id: string, sectionId: string, value: unknown): Promise<void> {
  await getPool().query(
    `update cvs
        set data = jsonb_set(data, array[$2::text], $3::jsonb, true), updated_at = now()
      where id = $1`,
    [id, sectionId, JSON.stringify(value)],
  );
}
