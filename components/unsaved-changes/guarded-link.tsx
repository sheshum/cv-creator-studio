"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useUnsavedChanges } from "./context";

/** A Link that opens the unsaved-changes dialog instead of navigating away from unsaved edits. */
export function GuardedLink({ href, onNavigate, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const { guardNavigation } = useUnsavedChanges();
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(e) => {
        if (!guardNavigation(href)) e.preventDefault();
        onNavigate?.(e);
      }}
    />
  );
}
