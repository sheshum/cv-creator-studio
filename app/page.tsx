import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">A polished CV in minutes</h1>
      <p className="max-w-xl text-lg text-muted">
        Pick a template, fill in your details, and download your CV as a PDF. No account needed.
      </p>
      <Link href="/templates" className="btn-primary px-6 py-3 text-base">
        Create your CV
      </Link>
    </main>
  );
}
