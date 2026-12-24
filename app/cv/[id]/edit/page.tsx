import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ResumeEditor } from "@/components/editor/resume-editor";
import { getCv } from "@/lib/cv";
import { getTemplate } from "@/lib/templates/load";

export default function EditPage(props: PageProps<"/cv/[id]/edit">) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <EditorContainer params={props.params} />
      </Suspense>
    </main>
  );
}

async function EditorContainer({ params }: { params: PageProps<"/cv/[id]/edit">["params"] }) {
  const { id } = await params;
  const cv = await getCv(id);
  const template = cv && (await getTemplate(cv.templateSlug));
  if (!cv || !template) notFound();

  return <ResumeEditor key={cv.id} resumeId={cv.id} template={template} initial={cv.content} />;
}
