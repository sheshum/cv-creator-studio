"use client";

import { useEffect, useRef } from "react";

/** Native dialog: focus trap, Escape to close and the backdrop come from the browser. */
export function UnsavedChangesDialog({
  open,
  saving,
  onStay,
  onSaveAndLeave,
  onLeave,
}: {
  open: boolean;
  saving: boolean;
  onStay: () => void;
  onSaveAndLeave: () => void;
  onLeave: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="unsaved-title"
      onClose={onStay}
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-lg border border-zinc-200 bg-background p-6 text-foreground backdrop:bg-black/40 dark:border-zinc-800"
    >
      <h2 id="unsaved-title" className="text-lg font-semibold">
        Unsaved changes
      </h2>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        You have changes on this step that haven&apos;t been saved. If you leave now, they will be lost.
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          autoFocus
          disabled={saving}
          onClick={onStay}
          className="cursor-pointer rounded-full border border-zinc-300 px-5 py-2 text-sm disabled:opacity-50 dark:border-zinc-700"
        >
          Stay
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={onLeave}
          className="cursor-pointer rounded-full border border-red-600 px-5 py-2 text-sm text-red-600 disabled:opacity-50"
        >
          Discard and leave
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={onSaveAndLeave}
          className="cursor-pointer rounded-full bg-foreground px-5 py-2 text-sm text-background disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save and leave"}
        </button>
      </div>
    </dialog>
  );
}
