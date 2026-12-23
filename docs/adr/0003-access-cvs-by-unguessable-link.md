# 0003. Access CVs by unguessable link until accounts exist

- **Status:** Accepted
- **Date:** 2026-12-21

_Written afterwards, on 2026-12-23, from [PR #1](https://github.com/sheshum/cv-creator-studio/pull/1), the design note and the product statement._

## Context

The product statement leaves accounts and login out of M1 and plans them for M3. It also asks that users can start without much hassle. The app still has to save a CV and let its author come back to it.

## Decision

A CV is addressed by its random UUID in the URL, `/cv/[id]/edit`. Anyone who has the link can view, edit and download that CV. There is no other access check.

## Alternatives considered

- **Accounts from the start:** planned for M3, and at odds with a quick start in M1.

## Consequences

- Users can start straight away, and can open their CV on another device with the link.
- The link works like a password. Anyone it is shared with, or who finds it in browser history or logs, gets full access to personal data, and it cannot be revoked.
- A user who loses the link loses access to the CV.
- The PDF route is reachable without login, so it needs its own protection against overload (see [0004](0004-generate-pdfs-on-the-server-with-chromium.md)).
- Ownership replaces this in M3. That decision needs its own ADR, including what happens to CVs created before accounts.
