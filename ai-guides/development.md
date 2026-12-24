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

