"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

const UnsavedChangesContext = createContext<{
  dirty: boolean;
  setDirty: (dirty: boolean) => void;
  requestLeave: (href: string) => void;
} | null>(null);

function useUnsavedChanges() {
  const ctx = useContext(UnsavedChangesContext);
  if (!ctx) throw new Error("useUnsavedChanges must be used inside <UnsavedChangesProvider>");
  return ctx;
}

/** Tracks whether the visible form has unsaved edits and asks before navigating away from them. */
export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Covers refresh, tab close and leaving the site. The browser shows its own prompt.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (pendingHref && !dialog.open) dialog.showModal();
    if (!pendingHref && dialog.open) dialog.close();
  }, [pendingHref]);

  function leave() {
    const href = pendingHref;
    setPendingHref(null);
    setDirty(false);
    if (href) router.push(href);
  }

  return (
    <UnsavedChangesContext value={{ dirty, setDirty, requestLeave: setPendingHref }}>
      {children}
      {/* Native dialog: focus trap, Escape to close and the backdrop come from the browser. */}
      <dialog
        ref={dialogRef}
        aria-labelledby="unsaved-title"
        onClose={() => setPendingHref(null)}
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-lg border border-zinc-200 bg-background p-6 text-foreground backdrop:bg-black/40 dark:border-zinc-800"
      >
        <h2 id="unsaved-title" className="text-lg font-semibold">
          Unsaved changes
        </h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          You have changes on this step that haven&apos;t been saved. If you leave now, they will be lost.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => setPendingHref(null)}
            className="cursor-pointer rounded-full border border-zinc-300 px-5 py-2 text-sm dark:border-zinc-700"
          >
            Stay
          </button>
          <button
            type="button"
            onClick={leave}
            className="cursor-pointer rounded-full bg-red-600 px-5 py-2 text-sm text-white"
          >
            Discard and leave
          </button>
        </div>
      </dialog>
    </UnsavedChangesContext>
  );
}

/** For the form: call markDirty on any edit. Unmounting the form (changing step) resets the flag. */
export function useMarkDirty() {
  const { setDirty } = useUnsavedChanges();
  useEffect(() => () => setDirty(false), [setDirty]);
  return () => setDirty(true);
}

/** A Link that opens the unsaved-changes dialog instead of navigating away from unsaved edits. */
export function GuardedLink({ href, onNavigate, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const { dirty, requestLeave } = useUnsavedChanges();
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(e) => {
        if (dirty) {
          e.preventDefault();
          requestLeave(href);
        }
        onNavigate?.(e);
      }}
    />
  );
}
