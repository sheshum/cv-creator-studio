import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SectionForm } from "@/components/section-form";
import { getCv } from "@/lib/cv";
import { getTemplateMeta } from "@/lib/templates/load";

export default function EditPage(props: PageProps<"/cv/[id]/edit/[section]">) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Editor params={props.params} />
    </Suspense>
  );
}

async function Editor({ params }: { params: PageProps<"/cv/[id]/edit/[section]">["params"] }) {
  const { id, section: sectionId } = await params;
  const cv = await getCv(id);
  if (!cv) notFound();
  const meta = await getTemplateMeta(cv.templateSlug);
  const index = meta?.sections.findIndex((s) => s.id === sectionId) ?? -1;
  if (!meta || index < 0) notFound();

  return (
    <SectionForm
      key={`${cv.id}:${sectionId}`}
      backHref={index === 0 ? "/templates" : `/cv/${cv.id}/edit/${meta.sections[index - 1].id}`}
      cvId={cv.id}
      section={meta.sections[index]}
      initial={cv.data[sectionId]}
    />
  );
}
