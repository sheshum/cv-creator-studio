This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
pnpm dev

```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## CV Creator: local setup

```bash
docker compose up -d cv-creator-db
cp .env.example .env.local
pnpm db:migrate
pnpm dev
```

See `docs/design-cv-flow.md` for the flow, template format and schema. Templates are JSON files, `templates/<slug>.json`.

Important technical decisions, and how to record a new one, are in [`docs/adr`](docs/adr/README.md).

### Code checks

```bash
pnpm lint       # ESLint
pnpm lint:fix   # ESLint, fixing what it can
pnpm typecheck  # generate Next.js route types, then run tsc
pnpm test       # unit tests, with coverage minimums for the core folders
pnpm check      # lint, typecheck, tests and build; run this before opening a pull request
pnpm check:ai   # the same checks with short output, for AI agents
```

`pnpm typecheck` generates the route types first because `tsc` fails without them in a fresh clone. None of these commands need the database.

`pnpm install` also sets up git hooks: committing runs ESLint on the staged files, and pushing runs the typecheck and the unit tests. They print little unless something is wrong. If a hook fails, the commit or push is stopped.

GitHub runs lint, typecheck, tests and build on every pull request and on every push to `main`.

### PDF export

"Download PDF" renders the CV with headless Chromium (`playwright-core`, which ships no browser). Install one before using it:

```bash
pnpm exec playwright-core install chromium
```
To install in `node_modules/playwright-core/.local-browsers`, set `PLAYWRIGHT_BROWSERS_PATH=0`

Or set `CHROMIUM_PATH` in `.env.local` to an existing Chromium/Chrome binary. Without either, `/cv/[id]/pdf` responds with a 500 and the reason is written to the server log.

In containers or when running as root, Chromium's sandbox cannot start; set `CHROMIUM_NO_SANDBOX=1` (only for trusted deployments). The same Chromium requirement applies to any separate worker that renders PDFs.
