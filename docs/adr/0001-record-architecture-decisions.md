# 0001. Record architecture decisions

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

The reasons behind the project's main choices are spread across pull request comments and a list in `docs/design-cv-flow.md`. That document describes how the app works now, so older reasoning disappears when it is updated. Much of the code is written with AI agents, which start each session without knowing what was decided before.

## Decision

We record each important decision as an ADR in `docs/adr/`, following the process in [the ADR guide](README.md). `AGENTS.md` tells agents to read the relevant ADRs before changing the architecture, and to add one when they make a decision that qualifies.

## Alternatives considered

- **A wiki or shared document:** it would sit outside the repository, so it would not be reviewed with the code or be at hand for agents.
- **Only the design note:** it shows the current state, not why earlier choices were made or replaced.
- **An ADR command-line tool:** copying a file is enough at this size, and it avoids a dependency.

## Consequences

- A decision is reviewed together with the code it explains, and its history stays in Git.
- Pull requests that make an important decision take a little more writing.
- Nothing enforces this automatically. It relies on review.
