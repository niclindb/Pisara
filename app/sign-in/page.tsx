import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card, Wordmark } from "@/components/ui";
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
      <main
        id="main"
        className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12"
      >
        <div className="mb-8 text-center">
          <Wordmark />
        </div>
        <Card>
          <h1 className="mb-5 text-[28px]">{isNew ? "Start free" : "Sign in"}</h1>
          <SignInForm next={next} />
        </Card>
      </main>
    </>
  );
}
