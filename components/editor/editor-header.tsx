"use client";

import Link from "next/link";

/** The title, save status and main buttons above the editor. */
export function EditorHeader({
  templateName,
  status,
  showPreview,
  downloading,
  canDownload,
  onTogglePreview,
  onDownload,
}: {
  templateName: string;
  status: string;
  showPreview: boolean;
  downloading: boolean;
  canDownload: boolean;
  onTogglePreview: () => void;
  onDownload: () => void;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Your CV</h1>
        <p className="text-sm text-muted">
          {templateName} template ·{" "}
          <Link href="/templates" className="underline hover:text-foreground">
            start over with another
          </Link>{" "}
          · <span role="status">{status}</span>
        </p>
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={onTogglePreview} className="btn-secondary lg:hidden">
          {showPreview ? "Show form" : "Show preview"}
        </button>
        <button type="button" onClick={onDownload} disabled={downloading || !canDownload} className="btn-primary">
          {downloading ? "Preparing PDF…" : "Download PDF"}
        </button>
      </div>
    </div>
  );
}
