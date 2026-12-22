"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useState, type ComponentProps, type ReactNode } from "react";

const UnsavedChangesContext = createContext<{ dirty: boolean; setDirty: (dirty: boolean) => void } | null>(null);

function useUnsavedChanges() {
  const ctx = useContext(UnsavedChangesContext);
  if (!ctx) throw new Error("useUnsavedChanges must be used inside <UnsavedChangesProvider>");
  return ctx;
}

/** Tracks whether the visible form has edits that were not saved yet. */
export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const [dirty, setDirty] = useState(false);

  // Covers refresh, tab close and leaving the site. The browser shows its own prompt.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  return <UnsavedChangesContext value={{ dirty, setDirty }}>{children}</UnsavedChangesContext>;
}

/** For the form: call markDirty on any edit. Unmounting the form (changing step) resets the flag. */
export function useMarkDirty() {
  const { setDirty } = useUnsavedChanges();
  useEffect(() => () => setDirty(false), [setDirty]);
  return () => setDirty(true);
}

/** A Link that asks for confirmation before a client-side navigation away from unsaved edits. */
export function GuardedLink(props: ComponentProps<typeof Link>) {
  const { dirty } = useUnsavedChanges();
  return (
    <Link
      {...props}
      onNavigate={(e) => {
        if (dirty && !window.confirm("You have unsaved changes. Leave without saving?")) e.preventDefault();
        props.onNavigate?.(e);
      }}
    />
  );
}
