import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CvEditor } from "@/components/editor/cv-editor";
import { getCv } from "@/lib/cv";
import { getTemplateHtml } from "@/lib/templates/load";

export default function EditPage(props: PageProps<"/cv/[id]/edit">) {
  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-8">
      <Suspense fallback={<p>Loading…</p>}>
        <Editor params={props.params} />
      </Suspense>
    </main>
  );
}

async function Editor({ params }: { params: PageProps<"/cv/[id]/edit">["params"] }) {
  const { id } = await params;
  const cv = await getCv(id);
  const templateHtml = cv && (await getTemplateHtml(cv.templateSlug));
  if (!cv || !templateHtml) notFound();

  return <CvEditor key={cv.id} cvId={cv.id} templateHtml={templateHtml} initial={cv.content} />;
}
