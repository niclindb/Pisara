import type { Metadata } from "next";
import { Wordmark } from "@/components/ui";
import { SignInForm } from "../sign-in-form";

export const metadata: Metadata = { title: "Sign-in link expired" };

export default function ExpiredPage() {
  return (
    <>
      <header className="mx-auto w-full max-w-md px-4 pt-6">
        <Wordmark />
      </header>
      <main id="main" className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
        <h1 className="text-[40px] font-light leading-[1.05] tracking-[-0.02em]">That link has expired</h1>
        <p className="mt-2 mb-8 text-text-muted">Sign-in links work once, for 15 minutes. Get a new one here.</p>
        <SignInForm />
      </main>
    </>
  );
}
