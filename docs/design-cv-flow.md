# Design note: CV creation flow, template format, storage (M1)

## 1. Flow

| Step | Route | What happens |
|---|---|---|
| 1. Template | `/templates` | Gallery of templates (from `templates/*.json`, filterable by tag). Picking one runs a server action that creates a draft CV row and redirects. |
| 2. Fill in | `/cv/[id]/edit` | One editor: Personal Info first (mandatory), then sections the user adds by type, each with one or more entries. A live preview beside the form redraws as the user types. A section is saved with its Save button, or when the user leaves it. |
| 3. Download | `/cv/[id]/pdf` | The editor's **Download PDF** button saves the open section, then fetches a server-side PDF (headless Chromium via playwright-core, no header/footer). There is no separate preview page. |

No accounts in M1. A CV is addressed by its unguessable UUID in the URL (capability link). Whoever has the link can edit. This is replaced by ownership once accounts land (M3).

## 2. Sections and templates

The app owns the section types and their fields (`lib/sections/catalog.ts`). A template is one file, `templates/<slug>.json`, and only decides how a CV looks:

```json
{
  "schemaVersion": 1,
  "name": "Modern",
  "description": "…",
  "version": 1,
  "tags": ["two-column"],
  "theme": { "font": "sans", "fontSize": 14, "textColor": "#1a1a1a", "accentColor": "#1d4ed8" },
  "layout": { "type": "sidebar-left", "sidebar": ["skills"] },
  "sectionTitle": { "uppercase": true, "weight": "bold", "color": "accent", "background": "none", "divider": "text-width" },
  "sections": { "skills": { "display": "bullets", "title": { "text": "Tools", "show": true } } }
}
```

Only `schemaVersion`, `name`, `description` and `version` are required. The allowed values and defaults are in `lib/templates/types.ts`; unknown keys and values are rejected, and an invalid template is logged and left out of the gallery.

`lib/templates/render.ts` builds the HTML from the app's own Mustache views and stylesheet (`lib/templates/views.ts`), both in the browser (live preview) and on the server (PDF). Sections keep the user's order within their column, and those with nothing filled in are left out. Values are always escaped, templates can't add HTML or CSS, and the result is shown inside `<iframe sandbox>`.

`schemaVersion` is the version of the file format: when it changes, an upgrade step in `types.ts` converts older files as they load. `version` is the revision of one design.

## 3. Data and storage

Built-in templates live in the repo (versioned with code). Users' data lives in Postgres, table `cvs` (`db/migrations/`). `content` is JSONB:

```json
{ "personal": { "fullName": "…" }, "sections": [ { "type": "skills", "entries": [ { "name": "SQL" } ] } ] }
```

The order of `sections` is the order on the CV; each type appears at most once. Changes go through the functions in `lib/sections/content.ts`, applied with the row locked. The older `data` column is no longer read. The template version is stored with each CV but the latest template design is always used.

## 4. Choices I'm making (shout if you disagree)

1. **No ORM.** Plain SQL with the `pg` driver (validation with `zod`, rendering with `mustache`), one SQL migration file and a small migrate script. One small dependency, easy to swap for Drizzle/Prisma later.
2. **Built-in templates on disk, not in the DB** for M1.
3. **JSONB for CV content** instead of normalized tables.
4. **Capability-URL access** instead of any auth in M1.
5. **Server-side PDF** via headless Chromium (playwright-core), so the download is a real file with no browser-added header/footer.
6. **Local Postgres via `docker-compose.yml`**, `DATABASE_URL` in `.env.local`.
