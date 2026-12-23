# 0004. Generate PDFs on the server with headless Chromium

- **Status:** Accepted
- **Date:** 2026-12-22

_Written afterwards, on 2026-12-23, from [PR #3](https://github.com/sheshum/cv-creator-studio/pull/3)._

## Context

The first version opened the browser's print dialog, which could add a date and URL to the page. Fixing that inside one template would not have covered the others, and users should simply get a file when they click download.

## Decision

`/cv/[id]/pdf` renders the CV's HTML to an A4 PDF on the server, using headless Chromium through `playwright-core`. The implementation lives in `lib/export/`, separate from Next.js routes and pages.

One browser is shared. Each render gets its own context with JavaScript and network access turned off, and at most three renders run at once in each server process.

## Alternatives considered

- **The browser's print dialog:** not a direct download, and the user's browser controls the header and footer.
- **Print CSS in each template:** tried first and reverted, because every template would need the same fix.

## Consequences

- The PDF uses the same HTML as the live preview, and works for any template.
- Every environment that makes PDFs needs a Chromium binary, since `playwright-core` does not include one. This limits where the app can be hosted.
- In containers or as root, Chromium's sandbox may not start and has to be turned off with `CHROMIUM_NO_SANDBOX=1`.
- Templates cannot load web fonts or remote images.
- Revisit if hosting cannot run Chromium, or if PDF load calls for a separate worker.
