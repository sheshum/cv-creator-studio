import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SectionForm } from "@/components/section-form";
import { getCv } from "@/lib/cv";
import { getTemplateMeta } from "@/lib/templates/load";

export default function EditPage(props: PageProps<"/cv/[id]/edit/[section]">) {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-12">
      <Suspense fallback={<p>Loading…</p>}>
        <Editor params={props.params} />
      </Suspense>
    </main>
  );
}

async function Editor({ params }: { params: PageProps<"/cv/[id]/edit/[section]">["params"] }) {
  const { id, section: sectionId } = await params;
  const cv = await getCv(id);
  if (!cv) notFound();
  const meta = await getTemplateMeta(cv.templateSlug);
  const section = meta?.sections.find((s) => s.id === sectionId);
  if (!meta || !section) notFound();

  return (
    <>
      <nav aria-label="Steps" className="mb-8 flex flex-wrap gap-2 text-sm">
        <Link href="/templates" className="text-zinc-500">1. Template</Link>
        {meta.sections.map((s, i) => (
          <Link
            key={s.id}
            href={`/cv/${cv.id}/edit/${s.id}`}
            aria-current={s.id === section.id ? "step" : undefined}
            className={s.id === section.id ? "font-semibold underline" : "text-zinc-500"}
          >
            {i + 2}. {s.title}
          </Link>
        ))}
        <Link href={`/cv/${cv.id}/preview`} className="text-zinc-500">{meta.sections.length + 2}. Preview</Link>
      </nav>
      <h1 className="mb-6 text-2xl font-semibold">{section.title}</h1>
      <SectionForm key={`${cv.id}:${section.id}`} cvId={cv.id} section={section} initial={cv.data[section.id]} />
    </>
  );
}
