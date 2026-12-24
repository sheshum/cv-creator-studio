# 0006. Limit code complexity with ESLint

- **Status:** Accepted
- **Date:** 2026-12-24

## Context

The project is adding quality gates: lint, typecheck and build checks that run the same way locally and on GitHub. Until now ESLint had only the Next.js rules, so nothing limited how long, branched or nested a function could get. There is no test suite yet.

Two components are already past reasonable limits: `ResumeEditor` (complexity 15, 205 lines) and `SectionPanel` (complexity 11).

## Decision

ESLint limits the size and complexity of every function. A limit that existing code breaks starts as a warning. The violations are fixed as the last step of the quality gates work, and then every limit becomes an error.

| Rule | Limit | Starts as |
|---|---|---|
| `complexity` | 10 | Warning |
| `max-lines-per-function` in `.tsx` files | 120 | Warning |
| `max-lines-per-function` in other files | 60 | Error |
| `max-depth` | 3 | Error |
| `max-nested-callbacks` | 3 | Error |

Line counts skip blank lines and comments. `.tsx` files get a higher line limit because markup takes many lines without adding logic.

The limits were chosen against the code as it was: apart from the two components above, no function had a complexity over 8, blocks nested at most 3 deep and callbacks at most 2 deep, and no function outside `.tsx` files was over 35 lines.

## Alternatives considered

- **Errors from the start, with existing violations recorded in ESLint's suppressions file:** this would block new violations immediately. Warnings were preferred because nobody else is working on the repository, so enforcement can wait until the existing code is fixed.
- **Fixing the two components first:** the fixes come last so that the typecheck, build and git hook checks are already in place when that code changes.

## Consequences

- New code that breaks an error-level limit fails `pnpm lint` and the GitHub lint check.
- Until the warnings become errors, new code can break the complexity and `.tsx` length limits without failing a check.
- Some functions will need splitting to fit. If a limit often forces splits that make code harder to read, revisit the number here instead of disabling the rule in place.
