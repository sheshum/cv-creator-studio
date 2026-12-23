"use client";

import { createContext, useContext } from "react";

export interface UnsavedChangesContextValue {
  setDirty: (dirty: boolean) => void;
  /** The mounted form registers how to save itself; resolves true when saved. */
  registerSave: (save: (() => Promise<boolean>) | null) => void;
  /** Called by links: returns true when navigation may go ahead, false when the dialog was opened instead. */
  guardNavigation: (href: string) => boolean;
}

export const UnsavedChangesContext = createContext<UnsavedChangesContextValue | null>(null);

export function useUnsavedChanges() {
  const ctx = useContext(UnsavedChangesContext);
  if (!ctx) throw new Error("useUnsavedChanges must be used inside <UnsavedChangesProvider>");
  return ctx;
}
