import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { DELIVERY_HOUR, FRESHNESS_MAX_DAYS } from "@/lib/rules/constants";
import { INTEREST_LEVELS } from "@/lib/rules/onboarding";

const TIMES: Record<number, string> = { 1: "once", 3: "three times", 5: "five times" };

export const metadata: Metadata = { title: "How Pisara picks your lesson" };

// A plain account of the daily pick, review and recap, for anyone who wonders
// why today's lesson is the one it is. Keep it in step with lib/rules
// (picking.ts, delivery.ts, review.ts) and lib/rules/constants.ts. It never
// mentions the inbox limit or days in a row (docs/design.md 5.5).
export default function HowItWorksPage() {
  return (
    <>
      <PageTitle note="One short lesson a day, from the topics you choose.">How Pisara picks your lesson</PageTitle>
      <div className="prose-lesson">
        <h2>One lesson a day</h2>
        <p>
          Each day Pisara picks one lesson for you from the topics you&rsquo;ve turned on. It goes out at {DELIVERY_HOUR}:00 AM
          Eastern Time for everyone; <Link href="/settings">Settings</Link> shows what time that is where you are. Within a topic,
          lessons come in order, so each one builds on the last.
        </p>

        <h2>How often each topic comes up</h2>
        <p>On <Link href="/explore">Topics</Link>, every topic you turn on has a level. The level is how much weight the topic gets in the pick:</p>
        <ul>
          {INTEREST_LEVELS.map((l) => (
            <li key={l.value}>
              <strong>{l.label}</strong> counts {TIMES[l.value] ?? `${l.value} times`}.
            </li>
          ))}
        </ul>
        <p>
          So a topic set to Often comes up about five times as often as one set to Now and then. It&rsquo;s still a draw, so
          every day is a bit of a surprise.
        </p>
        <p>
          Topics you haven&rsquo;t had in a while get a boost, which grows each day for up to {FRESHNESS_MAX_DAYS} days, so nothing
          gets forgotten. Pisara also mixes things up, so one topic doesn&rsquo;t take over your week.
        </p>

        <h2>Your lessons wait on Home</h2>
        <p>
          Every lesson also lands on Home, and stays there until you open it. Busy for a few days? Your lessons wait for you. If a
          few lessons are waiting, new ones pause until you read one, so they never pile up.
        </p>
        <p>
          Want more on a good day? Start an extra lesson from a topic on Topics, or let Home surprise you.
        </p>

        <h2>Quizzes and review</h2>
        <p>
          Most lessons end with a quick quiz. It&rsquo;s optional. Questions you miss come back a day or so later, then again after
          longer and longer gaps until they stick. Up to two of them show up after a lesson&rsquo;s quiz. Questions you get right the
          first time don&rsquo;t come back.
        </p>

        <h2>The weekly recap</h2>
        <p>
          On the day you choose in <Link href="/settings">Settings</Link>, Home has a short recap: a few questions on that
          week&rsquo;s lessons, leaning on the ones you missed. It comes in weeks when you&rsquo;ve read a couple of lessons or more.
        </p>

        <h2>Pausing</h2>
        <p>
          Going away? Pause lessons in <Link href="/settings">Settings</Link> for a week, a month or until a date you pick. Nothing
          arrives while you&rsquo;re paused, and your progress stays just as it was. You can also turn emails off and read on Home
          instead.
        </p>
      </div>
    </>
  );
}
