"use client";

import { useParams } from "next/navigation";
import { GuardedLink } from "@/components/unsaved-changes";

export function StepNav({ steps }: { steps: { target: string; label: string; href: string }[] }) {
  const { section } = useParams<{ section?: string }>();
  return (
    <nav aria-label="Steps" className="flex flex-wrap gap-2 text-sm">
      {steps.map((st) => (
        <GuardedLink
          key={st.target}
          href={st.href}
          aria-current={st.target === section ? "step" : undefined}
          className={st.target === section ? "font-semibold underline" : "text-zinc-500"}
        >
          {st.label}
        </GuardedLink>
      ))}
    </nav>
  );
}
