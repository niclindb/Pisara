import Link from "next/link";
import { redirect } from "next/navigation";
import { PathLine } from "@/components/path-line";
import { LinkButton, Wordmark } from "@/components/ui";
import { loadTopicPath, type PathStop, type TopicPath } from "@/lib/jobs/path";
import { loadTopicChoices, type TopicChoiceView } from "@/lib/jobs/topics";
import { plural } from "@/lib/rules/words";
import { afterSignIn, currentUser } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { SignInForm } from "./sign-in/sign-in-form";

const STEPS = [
  { title: "Pick your topics", text: "Turn on the topics you’re curious about, and choose which come up more often." },
  { title: "Get one lesson a day", text: "A short lesson arrives each day, by email and on Home. Each takes a few minutes." },
  { title: "Check what you learned", text: "A quick quiz follows each lesson, and Progress shows how far along each topic you are." },
];

/** At most this many stops are drawn as read before today's. */
const READ_BEFORE = 3;

/** Read stops in the example: up to three, leaving at least one stop ahead of today's. */
const readCount = (stops: number) => Math.max(1, Math.min(READ_BEFORE, stops - 2));

// Shown only if no topic is published yet, so the hero still has its line.
const SAMPLE: TopicPath = {
  topicId: "sample",
  topicName: "A topic you choose",
  goal: "Know the subject well enough to explain it to a friend.",
  stops: ["Where it starts", "The first big idea", "How the pieces fit", "Today's lesson", "Going further", "Putting it to use"].map(
    (title, i): PathStop => ({ lessonId: `sample-${i}`, number: i + 1, title, level: 1, state: "ahead", readOn: null }),
  ),
};

// The landing page (A1, A9): what Pisara is, sign-up, and a way to look around first.
export default async function Landing() {
  const user = await currentUser();
  if (user) redirect(afterSignIn(user, null));
  const choices = await loadTopicChoices(db(), null);
  const pickable = choices.topics.filter((t) => t.pickable);
  const topics = pickable.slice(0, 6);
  const example = await examplePath(pickable);
  const focus = example.stops[readCount(example.stops.length)];
  const year = new Date().getUTCFullYear();

  return (
    <>
      <header className="mx-auto flex w-full max-w-5xl items-center gap-x-6 px-4 py-3 sm:px-6">
        <Wordmark />
        <nav aria-label="Main" className="ml-auto flex items-center gap-x-6">
          <Link href="/explore" className="flex min-h-11 items-center underline-offset-4 hover:text-accent hover:underline">
            Topics
          </Link>
          <Link href="/sign-in" className="flex min-h-11 items-center font-semibold underline-offset-4 hover:text-accent hover:underline">
            Sign in
          </Link>
        </nav>
      </header>

      <main id="main" className="mx-auto w-full max-w-5xl px-4 sm:px-6">
        <section className="grid items-start gap-x-16 gap-y-14 pt-10 pb-20 sm:pt-16 md:grid-cols-[1.15fr_1fr] md:pt-24 md:pb-28">
          <div>
            <h1 className="text-[44px] font-light leading-[1.02] tracking-[-0.025em] sm:text-[64px]">
              One short lesson a day, on <em className="font-light">topics you choose</em>.
            </h1>
            <p className="mt-6 max-w-[34ch] text-[19px] leading-relaxed text-text-muted sm:text-[21px]">
              A few minutes of reading with your morning coffee, and a quick quiz if you want to see what stuck. Drop by
              drop, it adds up.
            </p>
            <p className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
              <LinkButton href="/sign-in?start=1" className="px-7">
                Start free
              </LinkButton>
              <a href="#try" className="flex min-h-11 items-center underline underline-offset-4 hover:text-accent hover:no-underline">
                Try a lesson first
              </a>
            </p>
          </div>

          <figure className="md:pt-3">
            <PathLine
              path={example}
              focusId={focus?.lessonId}
              before={READ_BEFORE}
              after={2}
              links={false}
              year={year}
              label={`An example path: ${example.topicName}`}
              focus={
                focus && (
                  <p className="pt-[9px] leading-snug">
                    <span className="font-semibold">{focus.title}</span>
                    <span className="block text-[14px] text-text-muted">Today&rsquo;s lesson</span>
                  </p>
                )
              }
            />
            <figcaption className="mt-2 pl-12 text-[15px] text-text-muted">
              {example.topicId === SAMPLE.topicId ? (
                "Every topic is a path like this one."
              ) : (
                <>
                  A few days into{" "}
                  <Link href={`/explore/${example.topicId}`} className="text-text underline underline-offset-4 hover:text-accent hover:no-underline">
                    {example.topicName}
                  </Link>
                  .
                </>
              )}
            </figcaption>
          </figure>
        </section>

        <section aria-labelledby="how-heading" className="border-t border-hairline py-14 sm:py-20">
          <h2 id="how-heading" className="text-[28px] font-light tracking-[-0.02em] sm:text-[34px]">
            How it works
          </h2>
          <ol className="mt-8 grid gap-x-12 md:mt-10 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4 border-t border-hairline py-5 first:border-t-0 md:border-t-0 md:py-0">
                <span aria-hidden className="w-6 shrink-0 text-[22px] font-light leading-[1.2] text-text-muted">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[20px] leading-[1.2]">{s.title}</h3>
                  <p className="mt-2 text-text-muted">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {topics.length > 0 && (
          <section id="try" aria-labelledby="topics-heading" className="scroll-mt-6 border-t border-hairline py-14 sm:py-20">
            <h2 id="topics-heading" className="text-[28px] font-light tracking-[-0.02em] sm:text-[34px]">
              Try a lesson first
            </h2>
            <p className="mt-3 max-w-[56ch] text-text-muted">
              Read a topic&rsquo;s first lesson now, no account needed. Signing up is free too, and brings you one short
              lesson a day.
            </p>
            <ul className="mt-8 grid border-b border-hairline sm:grid-cols-2 sm:gap-x-12">
              {topics.map((t) => (
                <li key={t.id} className="border-t border-hairline py-5">
                  <Link
                    href={`/explore/${t.id}/preview`}
                    className="text-[19px] font-semibold leading-snug underline decoration-1 underline-offset-4 hover:text-accent hover:no-underline"
                  >
                    {t.name}
                  </Link>
                  <p className="mt-1 leading-snug">{about(t) ?? `A short path of ${plural(t.lessonCount, "lesson")}.`}</p>
                  <p className="mt-1 text-[15px] text-text-muted">
                    {about(t) ? `First lesson free · ${plural(t.lessonCount, "lesson")}` : "First lesson free"}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-6">
              <Link href="/explore" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-accent hover:no-underline">
                All topics
              </Link>
            </p>
          </section>
        )}

        <section aria-labelledby="signup-heading" className="grid gap-x-16 gap-y-6 border-t border-hairline py-14 sm:py-20 md:grid-cols-[1.15fr_1fr]">
          <div>
            <h2 id="signup-heading" className="text-[28px] font-light tracking-[-0.02em] sm:text-[34px]">
              Sign up
            </h2>
            <p className="mt-3 max-w-[40ch] text-text-muted">
              It&rsquo;s free, with no password: we&rsquo;ll email you a link to sign in.
            </p>
          </div>
          <div className="max-w-md">
            <SignInForm />
          </div>
        </section>
      </main>
    </>
  );
}

/** A line about a topic for the list: its goal, else its description's first sentence. */
function about(t: TopicChoiceView): string | null {
  const first = t.description.replace(/[*_#`>]/g, "").trim().split(/(?<=[.!?])\s/)[0];
  return t.goal || first || null;
}

/**
 * A real topic's path drawn as if a few lessons in: the first stops read,
 * today's ringed, the rest ahead. Visitors see every stop as ahead, so the
 * states here are only for the picture.
 */
async function examplePath(pickable: TopicChoiceView[]): Promise<TopicPath> {
  // The longest path draws the fullest line; ties go to the first in the list.
  const choice = pickable.reduce<TopicChoiceView | undefined>((best, t) => (!best || t.lessonCount > best.lessonCount ? t : best), undefined);
  const path = choice ? await loadTopicPath(db(), null, choice.id) : null;
  const base = path && path.stops.length > 1 ? path : SAMPLE;
  return {
    ...base,
    stops: base.stops.map((s, i) => ({ ...s, state: i < readCount(base.stops.length) ? "read" : i === readCount(base.stops.length) ? "waiting" : "ahead", readOn: null })),
  };
}
