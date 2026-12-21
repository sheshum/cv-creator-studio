import { Suspense } from "react";
import { startCv } from "@/lib/actions";
import { listTemplates } from "@/lib/templates/load";

export default function TemplatesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <h1 className="mb-2 text-2xl font-semibold">Choose a template</h1>
      <p className="mb-8 text-zinc-600 dark:text-zinc-400">You can fill in your details next.</p>
      <Suspense fallback={<p>Loading…</p>}>
        <TemplateList />
      </Suspense>
    </main>
  );
}

async function TemplateList() {
  const templates = await listTemplates();
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {templates.map((t) => (
        <li key={t.slug} className="rounded-lg border border-zinc-200 p-5 dark:border-zinc-800">
          <h2 className="font-semibold">{t.name}</h2>
          <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">{t.description}</p>
          <form action={startCv}>
            <input type="hidden" name="template" value={t.slug} />
            <button className="rounded-full bg-foreground px-5 py-2 text-sm text-background">Use this template</button>
          </form>
        </li>
      ))}
    </ul>
  );
}
