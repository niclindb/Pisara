import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StepsLine } from "@/components/steps-line";
import { Wordmark } from "@/components/ui";
import { loadTopicChoices } from "@/lib/jobs/topics";
import { timeZoneOptions } from "@/lib/rules/time-zones";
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
  const zones = timeZoneOptions(Intl.supportedValuesOf("timeZone"), new Date());
  // From a topic's "Sign up": that topic starts turned on, if it can be.
  const { topic } = await searchParams;
  const startWith = choices.topics.find((t) => t.id === topic && t.pickable) ?? null;
  return (
    <>
      <header className="border-b border-hairline bg-page">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Wordmark href="/" />
          {/* The wordmark leads back here until onboarding is done, so this is the way out. */}
          <form action="/auth/sign-out" method="post">
            <button className="min-h-11 text-text-muted underline-offset-4 hover:text-text hover:underline">Sign out</button>
          </form>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <div className="max-w-3xl">
        <div className="mb-10 max-w-md">
          <StepsLine at={1} />
        </div>
        <h1 className="text-[38px] font-light leading-[1.05] tracking-[-0.02em] sm:text-[46px]">Pick what you want to learn</h1>
        <p className="mt-3 max-w-[56ch] text-[18px] text-text-muted">
          Turn on a few topics. Each day you get one short lesson from them.
        </p>
        {startWith && (
          <p className="mt-5 rounded-[10px] bg-accent-fill px-4 py-3 text-accent-fill-text">
            <span className="font-semibold">{startWith.name}</span> is already on, since you signed up from it. Add others if you
            like.
          </p>
        )}
        <OnboardingForm choices={choices} zones={zones} startWith={startWith?.id ?? null} />
        </div>
      </main>
    </>
  );
}
