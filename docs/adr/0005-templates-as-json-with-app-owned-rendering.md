# 0005. Define templates as JSON and keep HTML and CSS in the app

- **Status:** Accepted
- **Date:** 2026-12-23

_Written afterwards, on the same day, from [PR #1](https://github.com/sheshum/cv-creator-studio/pull/1), [PR #6](https://github.com/sheshum/cv-creator-studio/pull/6), [PR #8](https://github.com/sheshum/cv-creator-studio/pull/8) and the design note._

## Context

At first, each template had its own `meta.json`, which defined the sections and form fields, and its own `template.html`. The content of a CV therefore depended on its template. In M4, Studio will let users design their own templates, so templates must also be safe to load from people we don't know.

## Decision

- The app owns the section types and their fields, in `lib/sections/catalog.ts`.
- A template is one JSON file, `templates/<slug>.json`, that only describes appearance: theme, layout, titles and how each section is displayed. It cannot contain HTML or CSS.
- The app owns the HTML and CSS, in `lib/templates/views.ts`. It is rendered with Mustache, by the same code in the live preview and the PDF.
- Files are validated with Zod and unknown keys are rejected. `schemaVersion` marks the file format, so older files can be upgraded as they load.

Built-in templates stay in the repository, not the database.

## Alternatives considered

- **HTML and metadata per template:** the original approach. Sections were tied to the template, and user-made templates would have brought their own HTML.
- **Handlebars, Nunjucks or Eta:** riskier than Mustache for templates written by users, because Mustache has no logic and escapes values by default.
- **Our own placeholder renderer:** used briefly in PR #1, then replaced by the `mustache` package.

## Consequences

- CV content does not depend on the template, and a template cannot inject markup or scripts.
- Studio can be built as an editor for this JSON format.
- A template can only use options the app supports. A new kind of layout or display needs a code change.
- Changing the format means raising `schemaVersion` and adding an upgrade step.
- CVs always use the latest design of their template, so editing a template changes existing CVs.
- Where user-made templates are stored is still open, and needs its own ADR for Studio.
