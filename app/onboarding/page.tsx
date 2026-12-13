import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/ui";
import { loadTopicChoices } from "@/lib/jobs/topics";
import { currentUser } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { paths } from "@/lib/server/paths";
import { OnboardingForm } from "./onboarding-form";

export const metadata: Metadata = { title: "Get started" };

// Onboarding (A2–A6, A3a, A10, D4): an optional name, the detected time zone,
// and the topics to turn on. Finishing delivers the first lesson.
export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ topic?: string | string[] }> }) {
  const user = await currentUser();
  if (!user) redirect(paths.signIn);
  if (user.onboarded) redirect(paths.home);
  const choices = await loadTopicChoices(db(), user.id);
  const zones = Intl.supportedValuesOf("timeZone");
  // From a topic's "Sign up": that topic starts turned on, if it can be.
  const { topic } = await searchParams;
  const startWith = choices.topics.find((t) => t.id === topic && t.pickable) ?? null;
  return (
    <>
      <header className="border-b border-hairline bg-surface">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Wordmark href="/" />
          {/* The wordmark leads back here until onboarding is done, so this is the way out. */}
          <form action="/auth/sign-out" method="post">
            <button className="min-h-11 py-2 text-text-muted hover:underline hover:text-accent">Sign out</button>
          </form>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="text-[28px] leading-tight sm:text-[32px]">Pick what you want to learn</h1>
        <p className="mt-2 text-[18px] text-text-muted">
          Turn on a few topics. Each day you get one short lesson from them, and you can change this any time.
        </p>
        {startWith && (
          <p className="mt-4 rounded-card-sm border border-hairline bg-surface px-4 py-3">
            <span className="font-medium">{startWith.name}</span> is already on, since you signed up from it. Add others if you
            like.
          </p>
        )}
        <OnboardingForm choices={choices} zones={zones} startWith={startWith?.id ?? null} />
      </main>
    </>
  );
}
