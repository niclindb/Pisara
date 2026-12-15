import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { extraLessonAction, setTopicInterestAction } from "@/app/(learner)/actions";
import { ActionForm } from "@/components/action-form";
import { Markdown } from "@/components/markdown";
import { TopicInterest } from "@/components/topic-interest";
import { PathLine } from "@/components/path-line";
import { PARTS_NOTE } from "@/components/topic-tree";
import { LinkButton } from "@/components/ui";
import { loadTopicPath } from "@/lib/jobs/path";
import { loadHome, previewLessonId } from "@/lib/jobs/learner";
import { loadTopicChoices } from "@/lib/jobs/topics";
import { canStartExtra } from "@/lib/rules/extra";
import { levelName } from "@/lib/rules/levels";
import { plural, sameWords } from "@/lib/rules/words";
import { currentUser } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { signUpFor } from "@/lib/server/paths";

const isId = (id: string) => /^[0-9a-f-]{36}$/i.test(id);

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const { topic } = await params;
  if (!isId(topic)) return {};
  const choices = await loadTopicChoices(db(), null);
  return { title: choices.topics.find((t) => t.id === topic)?.name ?? "Topic" };
}

// A topic page (A3, A3a, A4, A9, D1, D2): the goal, then the whole path as a
// line of lesson titles in order. Titles ahead are shown but never open, so
// there's still no reading ahead: visitors get the free first lesson,
// learners get their settings and Start.
export default async function TopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic: id } = await params;
  if (!isId(id)) notFound();
  const user = await currentUser();
  const choices = await loadTopicChoices(db(), user?.id ?? null);
  const topic = choices.topics.find((t) => t.id === id);
  if (!topic) notFound();
  const parent = choices.topics.find((t) => t.id === topic.parentId);
  const children = choices.topics.filter((t) => t.parentId === id);
  const category = choices.categories.find((c) => c.id === topic.categoryId);
  const preview = topic.pickable ? await previewLessonId(db(), id) : null;
  const signedIn = Boolean(user);

  const path = topic.pickable ? await loadTopicPath(db(), user?.id ?? null, id) : null;
  const next = path?.stops.find((s) => s.state === "waiting");
  const levels = path ? [...new Set(path.stops.map((s) => s.level))].sort() : [];
  const year = new Date().getUTCFullYear();
  // A lesson from this topic that's already waiting is offered instead of starting another.
  const home = user && topic.pickable && topic.progress ? await loadHome(db(), user.id, new Date()) : null;
  const waiting = home?.waiting.find((l) => l.topicId === id);
  const roomForExtra = home ? canStartExtra(home.waiting.length, home.extrasLeftToday) : false;
  // Some topics' goal and description say the same thing; say it once, under About.
  const showGoal = Boolean(topic.goal) && !sameWords(topic.goal, topic.description);

  const parts = children.length > 0 && (
    <section aria-labelledby="sub-heading" className="mt-14">
      <h2 id="sub-heading" className="mb-3 text-[22px]">
        {topic.pickable ? "Go deeper" : "Its parts"}
      </h2>
      <ul className="divide-y divide-hairline border-y border-hairline">
        {children.map((c) => (
          <li key={c.id} className="py-4">
            <Link href={`/explore/${c.id}`} className="text-[19px] font-semibold underline-offset-4 hover:text-accent hover:underline">
              {c.name}
            </Link>
            {c.goal && <p className="mt-1 text-text-muted">{c.goal}</p>}
            {c.pickable && <p className="mt-1 text-[15px] text-text-muted">{plural(c.lessonCount, "lesson")}</p>}
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <div className="max-w-3xl">
      <nav aria-label="Breadcrumb" className="mb-6 text-[15px] text-text-muted">
        <Link href="/explore" className="underline-offset-4 hover:text-text hover:underline">
          Topics
        </Link>
        {category && <> / {category.name}</>}
        {parent && (
          <>
            {" / "}
            <Link href={`/explore/${parent.id}`} className="underline-offset-4 hover:text-text hover:underline">
              {parent.name}
            </Link>
          </>
        )}
      </nav>
      <h1 className="text-[38px] font-light leading-[1.05] tracking-[-0.02em] sm:text-[52px]">{topic.name}</h1>
      {showGoal && <p className="mt-4 max-w-[52ch] text-[19px] leading-snug">{topic.goal}</p>}
      <p className="mt-3 text-text-muted">
        {topic.pickable
          ? [
              plural(topic.lessonCount, "lesson"),
              levels.length > 1 ? `${levelName(levels[0]!)} to ${levelName(levels.at(-1)!)}` : levels.length ? levelName(levels[0]!) : null,
              signedIn && topic.progress && topic.progress.read > 0 ? `${topic.progress.read} read` : null,
            ]
              .filter(Boolean)
              .join(" · ")
          : `${PARTS_NOTE}.`}
      </p>

      {topic.pickable && signedIn && topic.progress && (
        <section aria-label="Your settings for this topic" className="mt-8 flex flex-wrap items-start gap-x-4 gap-y-3">
          <TopicInterest topicId={topic.id} topicName={topic.name} interest={topic.interest} save={setTopicInterestAction} />
          {waiting ? (
            <Link
              href={`/lessons/${waiting.lessonId}`}
              className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-accent hover:no-underline"
            >
              Read {waiting.title}
            </Link>
          ) : (
            topic.interest > 0 &&
            roomForExtra &&
            !topic.progress.finished && (
              <ActionForm action={extraLessonAction} submit="Start a lesson" pendingLabel="Opening…" variant="quiet">
                <input type="hidden" name="topicId" value={topic.id} />
              </ActionForm>
            )
          )}
          {topic.interest === 0 && topic.prerequisiteNote && <p className="w-full text-[15px] text-text-muted">{topic.prerequisiteNote}</p>}
          {topic.progress.finished && <p className="w-full text-[15px] text-text-muted">You&rsquo;ve read every lesson. New ones are coming soon.</p>}
        </section>
      )}

      {topic.pickable && !signedIn && (
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {preview && <LinkButton href={`/explore/${topic.id}/preview`}>Read the first lesson free</LinkButton>}
          <LinkButton href={signUpFor(topic.id)} variant="secondary">
            Sign up
          </LinkButton>
        </div>
      )}

      {path && path.stops.length > 0 && (
        <section aria-labelledby="path-heading" className="mt-14">
          <h2 id="path-heading" className="mb-2 text-[22px]">
            The path
          </h2>
          <p className="mb-6 max-w-[62ch] text-text-muted">
            {signedIn
              ? "One lesson arrives at a time, in this order. Lessons ahead open once they reach you."
              : "Lessons arrive one a day, in this order, once you sign up."}
          </p>
          <PathLine
            path={path}
            focusId={next?.lessonId}
            before={999}
            after={999}
            links={signedIn}
            year={year}
            label={`${topic.name}: every lesson in order`}
            focus={
              next && (
                <p className="pt-[9px] leading-snug">
                  <Link href={`/lessons/${next.lessonId}`} className="font-semibold underline-offset-4 hover:text-accent hover:underline">
                    {next.title}
                  </Link>
                  <span className="block text-[14px] text-text-muted">Ready to read</span>
                </p>
              )
            }
          />
        </section>
      )}

      {!topic.pickable && parts}

      {topic.description && (
        // Right under the parts list's closing rule, About needs no rule of its own.
        <section aria-labelledby="about-heading" className={`mt-14 ${!topic.pickable && parts ? "" : "border-t border-hairline pt-8"}`}>
          <h2 id="about-heading" className="mb-3 text-[22px]">
            About this topic
          </h2>
          <Markdown>{topic.description}</Markdown>
        </section>
      )}

      {topic.pickable && parts}
    </div>
  );
}
