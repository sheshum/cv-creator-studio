import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CvEditor } from "@/components/editor/cv-editor";
import { getCv } from "@/lib/cv";
import { getTemplate } from "@/lib/templates/load";

export default function EditPage(props: PageProps<"/cv/[id]/edit">) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <Editor params={props.params} />
      </Suspense>
    </main>
  );
}

async function Editor({ params }: { params: PageProps<"/cv/[id]/edit">["params"] }) {
  const { id } = await params;
  const cv = await getCv(id);
  const template = cv && (await getTemplate(cv.templateSlug));
  if (!cv || !template) notFound();

  return <CvEditor key={cv.id} cvId={cv.id} template={template} initial={cv.content} />;
}
