import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-6 py-24">
      <h1 className="text-4xl font-semibold tracking-tight">CV Creator Studio</h1>
      <p className="max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
        Pick a template, fill in your details, and download a polished CV. No account needed.
      </p>
      <Link href="/templates" className="self-start rounded-full bg-foreground px-6 py-3 font-medium text-background">
        Create your CV
      </Link>
    </main>
  );
}
