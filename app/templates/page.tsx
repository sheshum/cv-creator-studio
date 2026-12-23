import Link from "next/link";
import { Suspense } from "react";
import { startCv } from "@/lib/actions";
import { listTemplates } from "@/lib/templates/load";

export default function TemplatesPage(props: PageProps<"/templates">) {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <h1 className="mb-2 text-2xl font-semibold">Choose a template</h1>
      <p className="mb-8 text-zinc-600 dark:text-zinc-400">You can fill in your details next.</p>
      <Suspense fallback={<p>Loading…</p>}>
        <TemplateList searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function TemplateList({ searchParams }: { searchParams: PageProps<"/templates">["searchParams"] }) {
  const { tag } = await searchParams;
  const all = await listTemplates();
  const tags = [...new Set(all.flatMap((t) => t.tags))].sort();
  const selected = typeof tag === "string" && tags.includes(tag) ? tag : null;
  const shown = selected ? all.filter((t) => t.tags.includes(selected)) : all;

  return (
    <>
      <nav aria-label="Filter by tag" className="mb-6 flex flex-wrap gap-2 text-sm">
        {[null, ...tags].map((t) => (
          <Link
            key={t ?? ""}
            href={t ? { pathname: "/templates", query: { tag: t } } : "/templates"}
            aria-current={t === selected ? "true" : undefined}
            className={`rounded-full border px-3 py-1 ${
              t === selected ? "border-foreground bg-foreground text-background" : "border-zinc-300 dark:border-zinc-700"
            }`}
          >
            {t ?? "All"}
          </Link>
        ))}
      </nav>
      <ul className="grid gap-4 sm:grid-cols-2">
        {shown.map((t) => (
          <li key={t.slug} className="flex flex-col rounded-lg border border-zinc-200 p-5 dark:border-zinc-800">
            <h2 className="font-semibold">{t.name}</h2>
            <p className="mb-2 text-sm text-zinc-600 dark:text-zinc-400">{t.description}</p>
            <p className="mb-4 text-xs text-zinc-500">{t.tags.join(" · ")}</p>
            <form action={startCv} className="mt-auto">
              <input type="hidden" name="template" value={t.slug} />
              <button className="rounded-full bg-foreground px-5 py-2 text-sm text-background">Use this template</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
