import type { Metadata } from "next";
import Link from "next/link";
import { extraLessonAction, setTopicInterestAction } from "@/app/(learner)/actions";
import { ActionForm } from "@/components/action-form";
import { TopicInterest } from "@/components/topic-interest";
import { CategoryHeading, PARTS_NOTE, TopicTreeList } from "@/components/topic-tree";
import { PageTitle } from "@/components/ui";
import { loadHome, type LessonCard } from "@/lib/jobs/learner";
import { loadTopicChoices, type TopicChoiceView } from "@/lib/jobs/topics";
import { MANY_TOPICS } from "@/lib/rules/constants";
import { canStartExtra } from "@/lib/rules/extra";
import { plural } from "@/lib/rules/words";
import { currentUser } from "@/lib/server/auth";
import { db } from "@/lib/server/db";

export const metadata: Metadata = { title: "Topics" };

// Topics (A2, A3, A3a, A4, B7, D2, D4): the one place to choose topics. Every
// topic by category with its goal and length; a signed-in learner turns
// topics on and sets how often they come up right in the list, and starts an
// extra lesson from one that's on. Open to visitors. (This replaced separate
// Explore and My topics pages; /topics redirects here.)
export default async function TopicsPage() {
  const user = await currentUser();
  // Someone still in onboarding picks topics there, so they see the plain list here.
  const learner = user && (user.onboarded || user.role === "author") ? user : null;
  const [choices, home] = await Promise.all([
    loadTopicChoices(db(), learner?.id ?? null),
    learner ? loadHome(db(), learner.id, new Date()) : Promise.resolve(null),
  ]);
  const signedIn = Boolean(learner);
  const roomForExtra = home ? canStartExtra(home.waiting.length, home.extrasLeftToday) : false;
  // Each topic's waiting lesson, if it has one: offered instead of starting another.
  const waiting = new Map<string, LessonCard>();
  for (const l of home?.waiting ?? []) if (!waiting.has(l.topicId)) waiting.set(l.topicId, l);
  const on = choices.topics.filter((t) => t.interest > 0);

  return (
    <div className="max-w-3xl">
      <PageTitle>Topics</PageTitle>
      <div className="-mt-4 mb-10 max-w-[62ch] space-y-2 text-text-muted">
        {signedIn ? (
          <>
            <p>
              {on.length > 0 ? (
                <>
                  Your lessons come from{" "}
                  {on.map((t, i) => (
                    <span key={t.id}>
                      {i > 0 && (i === on.length - 1 ? " and " : ", ")}
                      <a href={`#topic-${t.id}`} className="font-semibold text-text underline underline-offset-4 hover:text-accent">
                        {t.name}
                      </a>
                    </span>
                  ))}
                  .
                </>
              ) : (
                "Turn on a topic and your daily lessons come from it."
              )}{" "}
              Set one to Often and it comes up more than the others.
            </p>
            <p>
              Turning a topic off stops its lessons. Your progress is kept for when you turn it back on.{" "}
              <Link href="/how-it-works" className="text-text underline underline-offset-4 hover:text-accent hover:no-underline">
                How Pisara picks your lesson
              </Link>
            </p>
            {on.length > MANY_TOPICS && <p>You have {on.length} topics on, so each one will come up less often.</p>}
          </>
        ) : (
          <p>
            Each topic is a path of short lessons toward one goal. Read any topic&rsquo;s first lesson free.{" "}
            <Link href="/how-it-works" className="text-text underline underline-offset-4 hover:text-accent hover:no-underline">
              How Pisara picks your lesson
            </Link>
          </p>
        )}
      </div>

      {choices.topics.length === 0 ? (
        <p className="text-text-muted">The first topics are still being written. Check back soon.</p>
      ) : (
        <div className="space-y-12">
          {choices.categories.map((c) => {
            const topics = choices.topics.filter((t) => t.categoryId === c.id);
            if (!topics.length) return null;
            return (
              <section key={c.id} aria-labelledby={`cat-${c.id}`}>
                <CategoryHeading id={`cat-${c.id}`}>{c.name}</CategoryHeading>
                <TopicTreeList
                  topics={topics}
                  renderTopic={(t, parent) => (
                    <TopicRow topic={t} parent={parent} signedIn={signedIn} roomForExtra={roomForExtra} waiting={waiting.get(t.id)} />
                  )}
                />
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TopicRow({
  topic: t,
  parent,
  signedIn,
  roomForExtra,
  waiting,
}: {
  topic: TopicChoiceView;
  parent: TopicChoiceView | null;
  signedIn: boolean;
  roomForExtra: boolean;
  /** This topic's lesson that's waiting to be read, if any. */
  waiting?: LessonCard;
}) {
  const facts = !t.pickable
    ? PARTS_NOTE
    : signedIn && t.progress && t.progress.read > 0
      ? `${t.progress.read} of ${t.progress.total} read${t.progress.finished ? " · New lessons coming soon" : ""}`
      : plural(t.lessonCount, "lesson");
  return (
    <div id={`topic-${t.id}`} className="scroll-mt-24">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <Link href={`/explore/${t.id}`} className="text-[20px] font-semibold underline-offset-4 hover:text-accent hover:underline">
          {t.name}
        </Link>
        <span className="text-[15px] text-text-muted">{facts}</span>
      </div>
      {parent && <p className="text-[15px] text-text-muted">Builds on {parent.name}</p>}
      {t.goal && <p className="mt-1 max-w-[62ch] text-text-muted">{t.goal}</p>}
      {signedIn && t.pickable && (
        <div className="mt-3 flex flex-wrap items-start gap-x-4 gap-y-2">
          <TopicInterest topicId={t.id} topicName={t.name} interest={t.interest} save={setTopicInterestAction} />
          {waiting ? (
            <Link
              href={`/lessons/${waiting.lessonId}`}
              className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-accent hover:no-underline"
            >
              Read {waiting.title}
            </Link>
          ) : (
            t.interest > 0 &&
            roomForExtra &&
            !t.progress?.finished && (
              <ActionForm
                action={extraLessonAction}
                submit="Start a lesson"
                submitLabel={`Start a lesson in ${t.name}`}
                pendingLabel="Opening…"
                variant="quiet"
              >
                <input type="hidden" name="topicId" value={t.id} />
              </ActionForm>
            )
          )}
        </div>
      )}
    </div>
  );
}
