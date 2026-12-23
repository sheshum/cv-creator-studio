"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { UnsavedChangesContext } from "./context";
import { UnsavedChangesDialog } from "./dialog";

/** Tracks whether the visible form has unsaved edits and asks before navigating away from them. */
export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const saveRef = useRef<(() => Promise<boolean>) | null>(null);

  useEffect(() => {
    if (!dirty) return;
    // Covers refresh, tab close and leaving the site. The browser shows its own prompt.
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function guardNavigation(href: string) {
    if (!dirty) return true;
    setPendingHref(href);
    return false;
  }

  async function saveAndLeave() {
    const href = pendingHref;
    setSaving(true);
    const saved = (await saveRef.current?.()) ?? false;
    setSaving(false);
    // On failure (for example an invalid required field) stay, so the form can show what is wrong.
    setPendingHref(null);
    if (!saved) return;
    setDirty(false);
    if (href) router.push(href);
  }

  function leave() {
    const href = pendingHref;
    setPendingHref(null);
    setDirty(false);
    if (href) router.push(href);
  }

  return (
    <UnsavedChangesContext value={{ setDirty, guardNavigation, registerSave: (save) => (saveRef.current = save) }}>
      {children}
      <UnsavedChangesDialog
        open={pendingHref !== null}
        saving={saving}
        onStay={() => setPendingHref(null)}
        onSaveAndLeave={saveAndLeave}
        onLeave={leave}
      />
    </UnsavedChangesContext>
  );
}
