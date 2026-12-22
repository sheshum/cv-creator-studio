export function DownloadPdfButton({ href }: { href: string }) {
  return (
    <a href={href} download className="rounded-full bg-foreground px-5 py-2 text-sm text-background">
      Download PDF
    </a>
  );
}
