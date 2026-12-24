"use client";

import { SECTIONS, SECTION_TYPES, type SectionType } from "@/lib/sections/catalog";
import type { CvContent } from "@/lib/sections/content";

/** Buttons for the sections the resume doesn't have yet. */
export function AddSection({
  content,
  busy,
  hasName,
  onAdd,
}: {
  content: CvContent;
  busy: boolean;
  hasName: boolean;
  onAdd: (type: SectionType) => void;
}) {
  const available = SECTION_TYPES.filter((type) => !content.sections.some((section) => section.type === type));
  if (!available.length) return null;

  return (
    <div className="rounded-xl border border-dashed border-border p-4">
      <p className="mb-3 text-sm font-semibold">Add a section</p>
      <div className="flex flex-wrap gap-2">
        {available.map((type) => (
          <button key={type} type="button" onClick={() => onAdd(type)} disabled={busy || !hasName} className="btn-secondary">
            + {SECTIONS[type].title}
          </button>
        ))}
      </div>
      {!hasName && <p className="mt-3 text-sm text-muted">Enter your full name first.</p>}
    </div>
  );
}
