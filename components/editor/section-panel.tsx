"use client";

import type { ReactNode } from "react";
import { primaryButton } from "./buttons";

/** One collapsible section of the editor: its header, form and actions. */
export function SectionPanel({
  title,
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
    <section className="rounded-lg border border-zinc-200 dark:border-zinc-800">
      <h2>
        <button
          type="button"
          aria-expanded={expanded}
          disabled={busy}
          onClick={onToggle}
          className="flex w-full items-center justify-between px-4 py-3 text-left font-semibold"
        >
          {title}
          <span className="text-xs font-normal text-zinc-500">{dirty ? "Unsaved" : expanded ? "Close" : "Edit"}</span>
        </button>
      </h2>
      {expanded && (
        <form
          className="flex flex-col gap-3 px-4 pb-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSave();
          }}
        >
          {children}
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <div className="flex items-center justify-between gap-2">
            {onRemove ? (
              <button type="button" onClick={onRemove} disabled={busy} className="text-sm text-red-600">
                Remove section
              </button>
            ) : (
              <span />
            )}
            <button disabled={busy || !dirty} className={primaryButton}>
              {busy ? "Saving…" : dirty ? "Save" : "Saved"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
