## Architecture decisions

Important decisions are recorded in `docs/adr/`. Before changing storage, access, PDF export, templates or another part of the architecture, read the relevant records there. Add an ADR only for an important decision that someone might question in the future, when they would need the reasoning behind it to decide whether it can be changed or must be kept. A rule or setting that other code follows is not enough on its own. If your change makes or reverses such a decision, add the ADR in the same pull request, following `docs/adr/README.md`. Only record reasons that were actually given or that you can verify; say so when the reasoning is unknown.

## AI Guidelines

Agents's guidlines are defined in `/ai-guides`

Read appropriate document only when actually relevant for completing a task.

| Document path              | Description                                           | When to use                                       |
| /ai-guides/development.md  | Rules for code changes                                | Always before implementation, bugfix, refactoring |


__IMPORTANT__:
Plan is to use "Resume" instead of "CV" as a term accross the application.
We can rollout gradually. While implementing changes we can refactor touched modules.
This section should be delete from AGENTS.md after `CV` is no longer used in any variables, function, route or filename. 


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
