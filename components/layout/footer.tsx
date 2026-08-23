import Link from "next/link";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mt-24 px-4 pb-10">
      <div className="glass mx-auto flex max-w-6xl flex-col gap-6 rounded-[2rem] px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <div className="space-y-2">
          <Logo />
          <p className="max-w-sm text-sm text-muted-foreground">
            Upload a document, get a clear summary and writing feedback back in seconds. Built with
            Gemini, running on your own infrastructure.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link href="/upload" className="transition-colors hover:text-foreground">
            Upload
          </Link>
          <Link href="/dashboard" className="transition-colors hover:text-foreground">
            Dashboard
          </Link>
          <a
            href="https://ai.google.dev/gemini-api/docs"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            Gemini API docs
          </a>
        </div>
      </div>
      <p className="mt-6 text-center text-xs text-muted-foreground">
        Document Summary Assistant — a demo app, not affiliated with Apple or Google.
      </p>
    </footer>
  );
}
