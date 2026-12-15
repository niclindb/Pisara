import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StepsLine } from "@/components/steps-line";
import { Wordmark } from "@/components/ui";
import { afterSignIn, currentUser } from "@/lib/server/auth";
import { safeNext } from "@/lib/server/paths";
import { SignInForm } from "./sign-in-form";

type Params = { searchParams: Promise<{ next?: string | string[]; start?: string | string[] }> };

// "Sign up" links arrive with start=1: same form, titled for someone new.
export async function generateMetadata({ searchParams }: Params): Promise<Metadata> {
  const { start } = await searchParams;
  return { title: start === "1" ? "Start free" : "Sign in" };
}

export default async function SignInPage({ searchParams }: Params) {
  const { next: raw, start } = await searchParams;
  const isNew = start === "1";
  const next = safeNext(typeof raw === "string" ? raw : null);
  const user = await currentUser();
  if (user) redirect(afterSignIn(user, next));
  return (
    <>
      <header className="mx-auto w-full max-w-5xl px-4 py-3 sm:px-6">
        <Wordmark />
      </header>
      <main id="main" className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 [&>*]:max-w-md">
        {isNew && (
          <div className="mb-10">
            <StepsLine at={0} />
          </div>
        )}
        <h1 className="text-[40px] font-light leading-[1.05] tracking-[-0.02em]">{isNew ? "Start free" : "Sign in"}</h1>
        <p className="mt-2 mb-8 text-text-muted">
          {isNew ? "One short lesson a day, from topics you pick. Free, with no password." : "We'll email you a link. No password."}
        </p>
        <SignInForm next={next} />
      </main>
    </>
  );
}
