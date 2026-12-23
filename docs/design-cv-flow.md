# Design note: CV creation flow, template format, storage (M1)

## 1. Flow

| Step | Route | What happens |
|---|---|---|
| 1. Template | `/templates` | Gallery of templates (from `templates/*/meta.json`). Picking one runs a server action that creates a draft CV row and redirects. |
| 2. Fill in | `/cv/[id]/edit` | One editor: Personal Info first (mandatory), then sections the user adds by type, each with one or more entries. A live preview beside the form redraws as the user types. A section is saved with its Save button, or when the user leaves it. |
| 3. Download | `/cv/[id]/pdf` | The editor's **Download PDF** button saves the open section, then fetches a server-side PDF (headless Chromium via playwright-core, no header/footer). There is no separate preview page. |

No accounts in M1. A CV is addressed by its unguessable UUID in the URL (capability link). Whoever has the link can edit. This is replaced by ownership once accounts land (M3).

## 2. Sections and templates

The app owns the section types and their fields (`lib/sections/catalog.ts`). Templates own layout and styling only:

```
templates/<slug>/
  meta.json      # slug, name, description, version
  template.html  # HTML with {{placeholders}}, includes its own <style>
```

`lib/templates/render.ts` runs both in the browser (live preview) and on the server (PDF). A template gets `personal` and `sections`, the latter in the user's order, each keyed by type (`{{#sections}}{{#experience}}{{#entries}}…`). Sections with nothing filled in are left out. Values are always escaped, and the result is shown inside `<iframe sandbox>` so template HTML cannot run script in the app origin.

This template format is temporary: templates are due to become JSON files.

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
