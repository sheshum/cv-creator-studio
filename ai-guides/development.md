# Development Guidelines

Use these guidlines EVERYTIME before making changes in the code.


## Variable naming

Use clear and self-explanatory names for variables and functions.

Bad example:
```typescript

// Indicates something is visible but not what

const shown = selectedTags ? all.filter((t) => t.tags.includes(selectedTags)) : all;

// I have to backtrack the code to know what is "t"
shown.map(t => /* some code logic for mapping */)

// Function creates new CV record and redirects to edit page. I have to go to implementation to
// to see what it actually does.
export async function startCv(formData: FormData) {
  const { template: slug } = z.object({ template: z.string() }).parse(Object.fromEntries(formData));
  const template = await getTemplate(slug);
  if (!template) throw new Error("Unknown template");
  const cv = await createCv(template.slug, template.version);
  redirect(`/cv/${cv.id}/edit`);
}

```

Good example:
```typescript
const filteredTemplates = selectedTags ? all.filter((t) => t.tags.includes(selectedTags)) : all;

filteredTemplates.map(templateItem => /* some code logic for mapping */)

// Some better suggestions
export async function createCVAndEdit(formData: FormData) {}

export async function startCVEditor(formData: FormData) {}
```


## File naming

A file name should say what kind of module it is, so nobody has to open it to find out.

- **Component:** named after the component, in a `.tsx` file.
- **Hook:** starts with `use-`.
- **Helper functions:** named after what the function does, or ending in `-utils` when the file holds several.

Bad example:
```
panels.ts          // Looks like a component that shows several panels, but holds helper functions
```

Good example:
```
section-panel.tsx  // The SectionPanel component
use-open-panel.ts  // The useOpenPanel hook
download-pdf.ts    // The downloadPdf function
panel-utils.ts     // Helper functions for panels
```


## Folder structure

Inside a feature folder in `components/`, keep only components at the top level. Put hooks in `hooks/` and helper functions in `utils/`.

Bad example:
```
components/editor/
  panel-utils.ts
  resume-editor.tsx
  section-panel.tsx
  use-open-panel.ts
```

Good example:
```
components/editor/
  resume-editor.tsx
  section-panel.tsx
  hooks/
    use-open-panel.ts
  utils/
    panel-utils.ts
```

Keep a hook or helper in the feature folder that uses it. Create `hooks/` or `utils/` only when there is a file to put in it.


## Unit tests

Unit tests protect the core parts of the app, where a mistake can lose or corrupt someone's data. The core folders are listed under `coverage.include` in `vitest.config.mts`. Put a test next to the file it tests, as in `content.test.ts`.

- When you add or change a core rule, add or update its test.
- Test what a function returns or refuses, not how it works inside.
- Don't write unit tests for components, database calls or simple glue code.
- Tests must cover the core folders up to the minimums in `vitest.config.mts`. Don't lower a minimum or exclude files to pass.
- To make another folder core, ask the user first. Write its tests, then add it to the list.

Bad example:
```typescript
// Repeats the data and protects no rule
it("has a title", () => {
  expect(SECTIONS.skills.title).toBe("Skills");
});
```

Good example:
```typescript
it("refuses a full name of only spaces", () => {
  expect(() => setPersonal(emptyContent(), { fullName: "   " })).toThrow(ContentError);
});
```


## Quality checks

Run `pnpm check:ai` before you finish a code change. It runs lint, typecheck, the unit tests and build, the same checks GitHub runs on every pull request, and prints only what you need.

- While fixing a failure, run only that check, for example `pnpm check:ai lint`.
- Don't pipe the output through `head` or `tail`; it is already short. If it was cut, search the log file it names instead of reading the whole file.
- If you use sub-agents that share your folder, run the checks yourself after they finish, and tell them not to.

If a check fails and you can't fix it, say so and include the error. Never report the work as done without mentioning it.

ESLint limits complexity, function length and nesting. The limits are in `eslint.config.mjs`. When your code breaks one, change the code, not the check:

- Don't disable a rule, lower it to a warning, raise a limit or add a suppression. If you think a limit is wrong for a case, ask the user.
- Don't add lint warnings, even though they don't fail the check.
- Don't skip the git hooks with `--no-verify`.

Bad example:
```typescript
// eslint-disable-next-line complexity
export function SectionPanel(props: SectionPanelProps) {
  // header, form, and the conditions for every button
}
```

Good example:
```typescript
// The buttons and their conditions moved to a component of their own
function SectionActions(props: SectionActionsProps) {}

export function SectionPanel(props: SectionPanelProps) {
  // header and form, with <SectionActions /> at the end
}
```

## Code comments

Keep comments at minimum. Code explains what, comment explains why. Only if really neccessary.


## Other Important Rules

* Before adding code always check if someone already implemented logic that can be reused.
* __Single Record Principle__ - there should be only ONE place where we specify how something must be done, preferably as a deterministic rule.
* __Code is cheap. Show me the tests__ - Treat test as an executable specification.