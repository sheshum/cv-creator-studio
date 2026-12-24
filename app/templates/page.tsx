import Link from "next/link";
import { Suspense } from "react";
import { TemplateThumbnail } from "@/components/template-thumbnail";
import { startCv } from "@/lib/actions";
import { listTemplates } from "@/lib/templates/load";

export default function TemplatesPage(props: PageProps<"/templates">) {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Choose a template</h1>
      <p className="mt-2 mb-8 text-muted">Pick a look to start with. You fill in your details next.</p>
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <TemplateList searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function TemplateList({ searchParams }: { searchParams: PageProps<"/templates">["searchParams"] }) {
  const { tag } = await searchParams;
  const all = await listTemplates();
  const tags = [...new Set(all.flatMap((t) => t.tags))].sort();
  const selectedTags = typeof tag === "string" && tags.includes(tag) ? tag : null;
  const filteredTemplates = selectedTags ? all.filter((t) => t.tags.includes(selectedTags)) : all;

  return (
    <>
      <nav aria-label="Filter by tag" className="mb-6 flex flex-wrap gap-2 text-sm">
        {[null, ...tags].map((t) => (
          <Link
            key={t ?? ""}
            href={t ? { pathname: "/templates", query: { tag: t } } : "/templates"}
            aria-current={t === selectedTags ? "true" : undefined}
            className={`rounded-full border px-3.5 py-1.5 font-medium transition-colors ${
              t === selectedTags
                ? "border-accent bg-accent text-white"
                : "border-border bg-surface text-muted hover:border-accent hover:text-accent"
            }`}
          >
            {t ?? "All"}
          </Link>
        ))}
      </nav>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTemplates.map((templateItem) => (
          <li key={templateItem.slug} className="card flex flex-col overflow-hidden">
            <div className="border-b border-border bg-canvas px-4 pt-5">
              <TemplateThumbnail template={templateItem} />
            </div>
            <div className="flex flex-1 flex-col gap-3 p-4">
              <div>
                <h2 className="font-semibold">{templateItem.name}</h2>
                <p className="text-sm text-muted">{templateItem.description}</p>
              </div>
              <ul aria-label="Tags" className="flex flex-wrap gap-1.5">
                {templateItem.tags.map((name) => (
                  <li key={name} className="rounded-md bg-accent-soft px-2 py-0.5 text-xs">
                    {name}
                  </li>
                ))}
              </ul>
              <form action={startCv} className="mt-auto">
                <input type="hidden" name="template" value={templateItem.slug} />
                <button className="btn-primary w-full">Use this template</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
