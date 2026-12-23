# 0002. Store CVs in Postgres as JSONB, using plain SQL

- **Status:** Accepted
- **Date:** 2026-12-21

_Written afterwards, on 2026-12-23, from [PR #1](https://github.com/sheshum/cv-creator-studio/pull/1), [PR #6](https://github.com/sheshum/cv-creator-studio/pull/6) and the design note._

## Context

A CV is personal details plus an ordered list of sections, each with its own fields. The app reads and saves it as one document. M1 has a single table and needs few queries.

## Decision

CVs live in the Postgres table `cvs`, with the CV itself in one JSONB column, `content`. We query it with the `pg` driver and plain SQL, without an ORM. Schema changes are numbered SQL files in `db/migrations/`, applied by `pnpm db:migrate`.

The database does not check the shape of `content`, so every change goes through the functions in `lib/sections/content.ts`, applied by `updateContent` in `lib/cv.ts` with the row locked.

## Alternatives considered

The original discussion names these alternatives but does not record a detailed comparison.

- **Normalized tables for sections and entries:** more tables and joins for data that is always loaded together.
- **An ORM such as Drizzle or Prisma:** a larger dependency than M1 needs. It can be added later.

## Consequences

- Adding a section type or field needs no database migration.
- Changing the shape of existing content does need one, or code that handles both shapes.
- Searching or reporting across CV contents is harder than with normalized tables.
- Query result types are declared by hand and not checked against the schema.
- Revisit if we need queries across CVs, or if the number of tables and queries grows enough to justify an ORM.
