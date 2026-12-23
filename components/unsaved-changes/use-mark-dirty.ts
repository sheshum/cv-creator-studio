"use client";

import { useEffect } from "react";
import { useUnsavedChanges } from "./context";

/** For a form: call the returned function on any edit. Unmounting the form (changing step) resets the flag. */
export function useMarkDirty() {
  const { setDirty } = useUnsavedChanges();
  useEffect(() => () => setDirty(false), [setDirty]);
  return () => setDirty(true);
}
