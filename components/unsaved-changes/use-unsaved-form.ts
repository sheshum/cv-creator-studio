"use client";

import { useEffect } from "react";
import { useUnsavedChanges } from "./context";

/**
 * For a form that can have unsaved edits. `save` is used by "Save and leave" in the dialog and should
 * resolve to true only when the data was saved. Unmounting the form (changing step) resets the flag.
 */
export function useUnsavedForm(save: () => Promise<boolean>) {
  const { setDirty, registerSave } = useUnsavedChanges();

  useEffect(() => {
    registerSave(save);
    return () => registerSave(null);
  });
  useEffect(() => () => setDirty(false), [setDirty]);

  return { markDirty: () => setDirty(true), markClean: () => setDirty(false) };
}
