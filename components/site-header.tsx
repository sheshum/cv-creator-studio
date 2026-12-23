import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span aria-hidden className="grid size-7 place-items-center rounded-md bg-accent text-xs font-bold text-white">
            CV
          </span>
          CV Creator Studio
        </Link>
        <Link href="/templates" className="text-sm font-medium text-muted hover:text-foreground">
          Templates
        </Link>
      </div>
    </header>
  );
}
