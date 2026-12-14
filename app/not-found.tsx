import type { Metadata } from "next";
import Link from "next/link";
import { LinkButton, Wordmark } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <header className="mx-auto w-full max-w-5xl px-4 py-3 sm:px-6">
        <Wordmark />
      </header>
      <main id="main" className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-16 sm:px-6">
        <h1 className="max-w-[16ch] text-[40px] font-light leading-[1.05] tracking-[-0.02em] sm:text-[56px]">This page isn&rsquo;t here</h1>
        <p className="mt-4 max-w-[48ch] text-[19px] text-text-muted">The link may be old, or the page may have moved.</p>
        <p className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
          <LinkButton href="/">Go to Pisara</LinkButton>
          <Link href="/explore" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-accent hover:no-underline">
            Browse topics
          </Link>
        </p>
      </main>
    </>
  );
}
