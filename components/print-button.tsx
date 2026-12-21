"use client";

export function PrintButton({ frameId }: { frameId: string }) {
  return (
    <button
      onClick={() => (document.getElementById(frameId) as HTMLIFrameElement | null)?.contentWindow?.print()}
      className="rounded-full bg-foreground px-5 py-2 text-sm text-background"
    >
      Download PDF
    </button>
  );
}
