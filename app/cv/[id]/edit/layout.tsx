import { Suspense } from "react";
import { UnsavedChangesProvider } from "@/components/unsaved-changes";
import { getCv } from "@/lib/cv";
import { getTemplateMeta } from "@/lib/templates/load";
import { StepNav } from "./_components/step-nav";

export default function EditLayout(props: LayoutProps<"/cv/[id]/edit">) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-6 py-12">
      <UnsavedChangesProvider>
        <Suspense fallback={<p>Loading…</p>}>
          <Stepper params={props.params} />
        </Suspense>
        {props.children}
      </UnsavedChangesProvider>
    </main>
  );
}

async function Stepper({ params }: { params: LayoutProps<"/cv/[id]/edit">["params"] }) {
  const { id } = await params;
  const cv = await getCv(id);
  const meta = cv && (await getTemplateMeta(cv.templateSlug));
  // The page itself raises notFound() for a missing CV; the stepper just renders nothing.
  if (!cv || !meta) return null;

  return (
    <StepNav
      steps={[
        { target: "templates", label: "1. Template", href: "/templates" },
        ...meta.sections.map((s, i) => ({
          target: s.id,
          label: `${i + 2}. ${s.title}`,
          href: `/cv/${cv.id}/edit/${s.id}`,
        })),
        { target: "preview", label: `${meta.sections.length + 2}. Preview`, href: `/cv/${cv.id}/preview` },
      ]}
    />
  );
}
