"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { UnsavedChangesContext } from "./context";
import { UnsavedChangesDialog } from "./dialog";

/** Tracks whether the visible form has unsaved edits and asks before navigating away from them. */
export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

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

  function leave() {
    const href = pendingHref;
    setPendingHref(null);
    setDirty(false);
    if (href) router.push(href);
  }

  return (
    <UnsavedChangesContext value={{ setDirty, guardNavigation }}>
      {children}
      <UnsavedChangesDialog open={pendingHref !== null} onStay={() => setPendingHref(null)} onLeave={leave} />
    </UnsavedChangesContext>
  );
}
