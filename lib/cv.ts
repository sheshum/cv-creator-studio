import "server-only";
import { z } from "zod";
import { getPool } from "./db";
import type { CvContent } from "./sections/content";

export interface Cv {
  id: string;
  templateSlug: string;
  templateVersion: number;
  title: string;
  content: CvContent;
  updatedAt: Date;
}

const cvIdSchema = z.uuid();

interface Row {
  id: string;
  template_slug: string;
  template_version: number;
  title: string;
  content: CvContent;
  updated_at: Date;
}

const toCv = (r: Row): Cv => ({
  id: r.id,
  templateSlug: r.template_slug,
  templateVersion: r.template_version,
  title: r.title,
  content: r.content,
  updatedAt: r.updated_at,
});

export async function createCv(templateSlug: string, templateVersion: number): Promise<Cv> {
  const { rows } = await getPool().query<Row>(
    "insert into cvs (template_slug, template_version) values ($1, $2) returning *",
    [templateSlug, templateVersion],
  );
  return toCv(rows[0]);
}

export async function getCv(id: string): Promise<Cv | null> {
  if (!cvIdSchema.safeParse(id).success) return null;
  const { rows } = await getPool().query<Row>("select * from cvs where id = $1", [id]);
  return rows[0] ? toCv(rows[0]) : null;
}

/**
 * Applies a change from lib/sections/content to a CV. The row is locked while it
 * is read and written, so two saves at once can't overwrite each other.
 */
export async function updateContent(id: string, change: (content: CvContent) => CvContent): Promise<CvContent> {
  if (!cvIdSchema.safeParse(id).success) throw new Error("CV not found");
  const client = await getPool().connect();
  try {
    await client.query("begin");
    const { rows } = await client.query<Pick<Row, "content">>("select content from cvs where id = $1 for update", [id]);
    if (!rows[0]) throw new Error("CV not found");
    const content = change(rows[0].content);
    await client.query("update cvs set content = $2::jsonb, updated_at = now() where id = $1", [
      id,
      JSON.stringify(content),
    ]);
    await client.query("commit");
    return content;
  } catch (e) {
    await client.query("rollback");
    throw e;
  } finally {
    client.release();
  }
}
