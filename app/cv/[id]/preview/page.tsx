import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCv } from "@/lib/cv";
import { getTemplateMeta } from "@/lib/templates/load";

export default function PreviewPage(props: PageProps<"/cv/[id]/preview">) {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <Suspense fallback={<p>Loading…</p>}>
        <Preview params={props.params} />
      </Suspense>
    </main>
  );
}

async function Preview({ params }: { params: PageProps<"/cv/[id]/preview">["params"] }) {
  const { id } = await params;
  const cv = await getCv(id);
  if (!cv) notFound();
  const meta = await getTemplateMeta(cv.templateSlug);
  const last = meta?.sections.at(-1)?.id;

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Preview</h1>
        <div className="flex items-center gap-3">
          {last && (
            <Link href={`/cv/${cv.id}/edit/${last}`} className="text-sm underline">
              Back to editing
            </Link>
          )}
          <a
            href={`/cv/${cv.id}/pdf`}
            download
            className="rounded-full bg-foreground px-5 py-2 text-sm text-background"
          >
            Download PDF
          </a>
        </div>
      </div>
      <p className="mb-4 text-sm text-zinc-500">
        Bookmark this page&apos;s link to come back to your CV.
      </p>
      {/* sandbox without allow-scripts: template HTML can never run script. */}
      <iframe
        id="cv-frame"
        src={`/cv/${cv.id}/render`}
        sandbox="allow-same-origin"
        title="CV preview"
        className="h-[1100px] w-full rounded-md border border-zinc-300 bg-white"
      />
    </>
  );
}
