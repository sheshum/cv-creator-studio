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

A decision is a candidate for an ADR when at least one of these is true:

- It would be expensive to reverse, such as a database, a hosting model or a stored data format.
- It sets a boundary that other code relies on, where breaking it in one place causes harm elsewhere. Lint limits, naming and formatting rules don't count.
- It affects security, privacy or running costs.
- There were real alternatives, and someone could later ask "why didn't we just…?"

Then write one only if someone would need the reasoning to decide whether the decision can be changed or must be kept. If they could safely change it without knowing the history, skip the ADR.

Skip it for bug fixes, styling, routine dependency updates, and choices that stay inside one file. If you are unsure, don't write one. Mention the decision in the pull request description, so the reviewer can ask for an ADR.

## How to write one

1. Copy [`template.md`](template.md) to `NNNN-short-title.md`, using the next free number.
2. Fill it in, aiming for one page. Set the status to `Accepted`, since merging is what accepts it.
3. Add a row to the table above.
4. Open it in the same pull request as the code it explains. If the decision needs discussion before any code is written, give it its own pull request.
5. Merging the pull request accepts the decision. If it is turned down but the reasons are worth keeping, merge it as `Rejected`.

## When a decision changes

Don't rewrite the decision in an accepted ADR. Write a new one that explains what changed, then set the old one's status to `Superseded by [NNNN](NNNN-short-title.md)` here and in its file. Fixing typos and links is fine.

Numbers are never reused, and old records are never deleted.
