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
      <SectionForm
        key={`${cv.id}:${section.id}`}
        steps={[
          { target: "templates", label: "1. Template" },
          ...meta.sections.map((s, i) => ({ target: s.id, label: `${i + 2}. ${s.title}` })),
          { target: "preview", label: `${meta.sections.length + 2}. Preview` },
        ]}
        cvId={cv.id} section={section} initial={cv.data[section.id]} />
    </>
  );
}
