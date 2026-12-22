# Design note: CV creation flow, template format, storage (M1)

## 1. Flow

Route-based wizard. Each step is a real URL so refresh/back work and no client-only state is lost.

| Step | Route | What happens |
|---|---|---|
| 1. Template | `/templates` | Gallery of templates (from `templates/*/meta.json`). Picking one runs a server action that creates a draft CV row and redirects. |
| 2. Fill in | `/cv/[id]/edit/[section]` | One page per section (Personal, Summary, Experience, Education, Skills). Stepper on top, Back/Next at the bottom. Saving a step persists to Postgres. Repeatable sections (experience, education) allow add/remove entries. |
| 3. Preview | `/cv/[id]/preview` | CV rendered from template + data, shown in a sandboxed iframe. "Download" fetches a server-side PDF from `/cv/[id]/pdf` (headless Chromium via playwright-core, no header/footer). |

No accounts in M1. A CV is addressed by its unguessable UUID in the URL (capability link). Whoever has the link can edit. This is replaced by ownership once accounts land (M3).

## 2. Template format

A template is a folder in the repo:

```
templates/<slug>/
  meta.json      # id, name, version, sections, fields
  template.html  # HTML with {{placeholders}}, includes its own <style>
```

`meta.json` describes the form, so the editor UI is generated from it:

```json
{
  "slug": "classic", "name": "Classic", "version": 1,
  "sections": [
    { "id": "personal", "title": "Personal details", "repeatable": false,
      "fields": [ { "id": "fullName", "label": "Full name", "type": "text", "required": true } ] },
    { "id": "experience", "title": "Experience", "repeatable": true,
      "fields": [ { "id": "role", "label": "Role", "type": "text" } ] }
  ]
}
```

Sections may set `"skippable": true` (default `false`). The editor then shows a **Skip** button that clears the section's data and moves on without validating required fields.

Field types: `text`, `email`, `tel`, `url`, `textarea`, `date-range`-style fields are modelled as two `text` fields in M1.

`template.html` is rendered with the `mustache` library (logic-less, HTML-escaped by default): `{{field}}`, `{{#section}}...{{/section}}` (loop / scope), `{{^section}}...{{/section}}` (inverse). The renderer also passes `has.<section>` flags so headings can be hidden for empty sections. Values are always escaped, and the result is shown inside `<iframe sandbox srcdoc>` so template HTML cannot run script in the app origin. This matters because user-authored templates (Studio, M4) will be untrusted.

## 3. Data and storage

Built-in templates live in the repo (versioned with code). Users' data lives in Postgres.

```sql
create table cvs (
  id            uuid primary key default gen_random_uuid(),
  template_slug text not null,
  template_version int not null,
  title         text not null default 'Untitled CV',
  data          jsonb not null default '{}',   -- { personal: {...}, experience: [ {...} ] }
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
```

`data` is keyed by section id, then field id, exactly mirroring `meta.json`. JSONB (rather than a table per section) keeps templates free to define any sections without migrations, and it matches the "templates are data" idea. The template version is stored so old CVs can render against the template they were written for.

A `templates` table is **not** added in M1; it is added when Studio introduces user-made templates (same `meta` + `html` shape, so the move is mechanical).

## 4. Choices I'm making (shout if you disagree)

1. **No ORM.** Plain SQL with the `pg` driver (validation with `zod`, rendering with `mustache`), one SQL migration file and a small migrate script. One small dependency, easy to swap for Drizzle/Prisma later.
2. **Built-in templates on disk, not in the DB** for M1.
3. **JSONB for CV content** instead of normalized tables.
4. **Capability-URL access** instead of any auth in M1.
5. **Server-side PDF** via headless Chromium (playwright-core), so the download is a real file with no browser-added header/footer.
6. **Local Postgres via `docker-compose.yml`**, `DATABASE_URL` in `.env.local`.
