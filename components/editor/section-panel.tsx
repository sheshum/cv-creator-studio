"use client";

import type { ReactNode } from "react";

/** The buttons that remove and save a section. Saving submits the form around them. */
function SectionActions({ dirty, busy, onRemove }: { dirty: boolean; busy: boolean; onRemove?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-2">
      {onRemove ? (
        <button type="button" onClick={onRemove} disabled={busy} className="btn-danger">
          Remove section
        </button>
      ) : (
        <span />
      )}
      <button disabled={busy || !dirty} className="btn-primary">
        {busy ? "Saving…" : dirty ? "Save" : "Saved"}
      </button>
    </div>
  );
}

/** One collapsible section of the editor: its header, form and actions. */
export function SectionPanel({
  title,
  summary,
  expanded,
  dirty,
  busy,
  error,
  onToggle,
  onSave,
  onRemove,
  children,
}: {
  title: string;
  /** What the section holds, shown while it is closed. */
  summary: string;
  expanded: boolean;
  dirty: boolean;
  busy: boolean;
  error: string;
  onToggle: () => void;
  onSave: () => void;
  /** Left out for sections that can't be removed. */
  onRemove?: () => void;
  children: ReactNode;
}) {
  return (
    <section className={`card transition-colors ${expanded ? "border-accent/50" : ""}`}>
      <h2>
        <button
          type="button"
          aria-expanded={expanded}
          disabled={busy}
          onClick={onToggle}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{title}</span>
            {!expanded && <span className="block truncate text-sm text-muted">{summary}</span>}
          </span>
          {dirty && <span className="rounded-md bg-accent-soft px-2 py-0.5 text-xs font-medium">Unsaved</span>}
          <svg aria-hidden viewBox="0 0 16 16" className={`size-4 text-muted transition-transform ${expanded ? "rotate-180" : ""}`}>
            <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </button>
      </h2>
      {expanded && (
        <form
          className="flex flex-col gap-4 border-t border-border p-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSave();
          }}
        >
          {children}
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <SectionActions dirty={dirty} busy={busy} onRemove={onRemove} />
        </form>
      )}
    </section>
  );
}
