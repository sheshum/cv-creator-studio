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


## Quality checks

Run `pnpm check` before you finish a code change. It runs lint, typecheck and build, the same checks GitHub requires before a merge. If a check fails and you can't fix it, say so and include the error. Never report the work as done without mentioning it.

ESLint limits complexity, function length and nesting. The limits are in `eslint.config.mjs`. When your code breaks one, change the code, not the check:

- Don't disable a rule, lower it to a warning, raise a limit or add a suppression. If you think a limit is wrong for a case, ask the user.
- Don't add new lint warnings, even though they don't fail the check. Warnings in code you didn't change can stay.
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
