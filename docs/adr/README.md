# Architecture Decision Records

An Architecture Decision Record (ADR) is a short document that captures one decision: why it was needed, what was chosen, and what follows from it. The code shows what we built. The ADR keeps the reason.

## Records

| ADR | Decision | Status |
|---|---|---|
| [0001](0001-record-architecture-decisions.md) | Record architecture decisions | Accepted |
| [0002](0002-postgres-with-plain-sql-and-jsonb-content.md) | Store CVs in Postgres as JSONB, using plain SQL | Accepted |
| [0003](0003-access-cvs-by-unguessable-link.md) | Access CVs by unguessable link until accounts exist | Accepted |
| [0004](0004-generate-pdfs-on-the-server-with-chromium.md) | Generate PDFs on the server with headless Chromium | Accepted |
| [0005](0005-templates-as-json-with-app-owned-rendering.md) | Define templates as JSON and keep HTML and CSS in the app | Accepted |

## When to write one

Write an ADR only if the answer to this question is yes:

> Is this an important decision that someone might question in the future, and will they need the reasoning behind it to decide whether it can be changed or must be kept?

Both parts have to be true: the decision is important, and the code alone would not explain why it was made.

- **Write one:** storing CVs in Postgres as JSONB ([0002](0002-postgres-with-plain-sql-and-jsonb-content.md)). Someone may well ask why the sections don't have their own tables, and changing it without knowing the reasons would be risky.
- **Don't write one:** ESLint complexity limits. Other code has to follow them, but anyone can adjust a number in the config without knowing its history.

Also skip it for bug fixes, styling, routine dependency updates, and choices that stay inside one file. If you are unsure, don't write one. Mention the decision in the pull request description, so the reviewer can ask for an ADR.

## How to write one

1. Copy [`template.md`](template.md) to `NNNN-short-title.md`, using the next free number.
2. Fill it in, aiming for one page. Set the status to `Accepted`, since merging is what accepts it.
3. Add a row to the table above.
4. Open it in the same pull request as the code it explains. If the decision needs discussion before any code is written, give it its own pull request.
5. Merging the pull request accepts the decision. If it is turned down but the reasons are worth keeping, merge it as `Rejected`.

## When a decision changes

Don't rewrite the decision in an accepted ADR. Write a new one that explains what changed, then set the old one's status to `Superseded by [NNNN](NNNN-short-title.md)` here and in its file. Fixing typos and links is fine.

Numbers are never reused, and old records are never deleted.
