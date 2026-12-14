import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { PathLine } from "@/components/path-line";
import { LinkButton } from "@/components/ui";
import { loadHome, type HomeView, type LessonCard } from "@/lib/jobs/learner";
import { gameOfTheDay } from "@/lib/games/pick";
import type { DailyGame } from "@/lib/games/list";
import { loadTopicPath } from "@/lib/jobs/path";
import { loadTopicChoices } from "@/lib/jobs/topics";
import { INBOX_LIMIT } from "@/lib/rules/constants";
import { addDays, formatDate } from "@/lib/rules/dates";
import { levelName } from "@/lib/rules/levels";
import { milestoneMessage } from "@/lib/rules/milestones";
import { suggestTopic } from "@/lib/rules/progress";
import { db } from "@/lib/server/db";
import { addTopicAction, extraLessonAction } from "../actions";
import { requireLearner } from "../guard";

export const metadata: Metadata = { title: "Home" };

// Home (B5, B6, B7, C7, D3, D6): today's lesson as the large stop on its
// topic's line, then the other waiting lessons, the weekly recap, the latest
// milestone, one suggested topic to add, today's game of the day, and the
// learner's topics with Start.
// It never mentions how many lessons Home can hold.

export default async function HomePage() {
  const user = await requireLearner();
  const now = new Date();
  const home = await loadHome(db(), user.id, now);
  if (!home) return null;
  const choices = await loadTopicChoices(db(), user.id);
  const topicsOn = choices.topics.filter((t) => t.interest > 0);
  // Extra lessons count toward Home, so Start and Surprise me only show while there's room.
  const roomForExtra = home.waiting.length < INBOX_LIMIT && home.extrasLeftToday > 0;
  const doneForToday = home.waiting.length < INBOX_LIMIT && home.extrasLeftToday === 0;
  const [current, ...others] = home.waiting;
  const suggested = suggestTopic(choices.topics);
  const game = gameOfTheDay(now);
  const suggestedParent = suggested?.parentId ? choices.topics.find((t) => t.id === suggested.parentId) : undefined;

  const path = current ? await loadTopicPath(db(), user.id, current.topicId) : null;
  const stop = path?.stops.find((s) => s.lessonId === current?.lessonId);
  const year = now.getUTCFullYear();

  return (
    <div className="mx-auto max-w-2xl">
      <Greeting home={home} year={year} />

      {current && path && stop ? (
        <section aria-labelledby="today-heading" className="mt-8">
          <p className="text-text-muted">
            <Link href={`/explore/${path.topicId}`} className="font-semibold text-text underline-offset-4 hover:text-accent hover:underline">
              {path.topicName}
            </Link>
            {" · "}stop {stop.number} of {path.stops.length}
          </p>
          <div className="mt-6">
            <PathLine
              path={path}
              focusId={current.lessonId}
              year={year}
              label={`${path.topicName}, stop ${stop.number} of ${path.stops.length}`}
              focus={<TodayStop lesson={current} level={stop.level} />}
            />
          </div>
        </section>
      ) : (
        current && <TodayStop lesson={current} standalone />
      )}

      {others.length > 0 && (
        <section aria-labelledby="waiting-heading" className="mt-12">
          <h2 id="waiting-heading" className="text-[20px]">
            Also waiting
          </h2>
          <ul className="mt-3 divide-y divide-hairline border-y border-hairline">
            {others.map((l) => (
              <li key={l.lessonId}>
                <Link href={`/lessons/${l.lessonId}`} className="group flex items-baseline gap-4 py-3.5">
                  <span aria-hidden className="relative top-[3px] size-4 shrink-0 rounded-full border-[3px] border-bright" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold group-hover:text-accent group-hover:underline underline-offset-4">{l.title}</span>
                    <span className="block text-[14px] text-text-muted">
                      {l.topicName} · {l.readingMinutes} min{l.kind === "extra" ? " · Extra" : ""}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {home.recap && (
        <section aria-labelledby="recap-heading" className="mt-12 flex flex-wrap items-center justify-between gap-4 border-y border-hairline py-5">
          <div>
            <h2 id="recap-heading" className="text-[20px]">
              Your weekly recap
            </h2>
            <p className="text-text-muted">
              {home.recap.questionCount} {home.recap.questionCount === 1 ? "question" : "questions"} on this week&rsquo;s lessons.
            </p>
          </div>
          <LinkButton href={`/recap/${home.recap.recapId}`} variant="secondary">
            Start recap
          </LinkButton>
        </section>
      )}

      {home.latestMilestone && (
        <section aria-labelledby="milestone-heading" className="mt-12">
          <h2 id="milestone-heading" className="font-sans! text-[15px] font-normal! text-text-muted">
            Latest milestone · {formatDate(home.latestMilestone.on, year)}
          </h2>
          <p className="mt-1 text-[22px] font-light leading-snug">
            {milestoneMessage(home.latestMilestone.kind, () => home.latestMilestone?.topicName ?? undefined)}
          </p>
        </section>
      )}

      {suggested && (
        <section aria-labelledby="suggested-heading" className="mt-12">
          <h2 id="suggested-heading" className="font-sans! text-[15px] font-normal! text-text-muted">
            A topic you might like
          </h2>
          <div className="mt-1 flex items-center justify-between gap-x-6">
            <Link href={`/explore/${suggested.id}`} className="text-[22px] font-light underline-offset-4 hover:text-accent hover:underline">
              {suggested.name}
            </Link>
            <ActionForm
              key={suggested.id}
              action={addTopicAction}
              submit="Add"
              submitLabel={`Add ${suggested.name} to your topics`}
              pendingLabel="Adding…"
              variant="secondary"
            >
              <input type="hidden" name="topicId" value={suggested.id} />
            </ActionForm>
          </div>
          {(suggested.description || suggested.goal) && <p className="mt-2 max-w-[62ch]">{suggested.description || suggested.goal}</p>}
          <p className="mt-1 text-[15px] text-text-muted">
            {suggested.progress?.total ?? suggested.lessonCount} lessons
            {suggestedParent?.progress?.finished ? ` · Goes deeper into ${suggestedParent.name}, which you finished` : ""}
          </p>
        </section>
      )}

      {game && <GameOfTheDay game={game} />}

      {topicsOn.length > 0 && (
        <section aria-labelledby="topics-heading" className="mt-14">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="topics-heading" className="text-[20px]">
              Your topics
            </h2>
            {roomForExtra && home.state !== "all_finished" && (
              <ActionForm action={extraLessonAction} submit="Surprise me" pendingLabel="Picking…" variant="secondary" />
            )}
            {doneForToday && home.state !== "all_finished" && <p className="text-[15px] text-text-muted">More lessons tomorrow</p>}
          </div>
          <ul className="mt-3 divide-y divide-hairline border-y border-hairline">
            {topicsOn.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5">
                <div className="min-w-0 flex-1">
                  <Link href={`/explore/${t.id}`} className="font-semibold underline-offset-4 hover:text-accent hover:underline">
                    {t.name}
                  </Link>
                  {t.progress && (
                    <span className="block text-[14px] text-text-muted">
                      {t.progress.read} of {t.progress.total} stops read
                    </span>
                  )}
                </div>
                {t.progress?.finished ? (
                  <span className="text-[15px] text-text-muted">New lessons coming soon</span>
                ) : (
                  roomForExtra && (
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
              </li>
            ))}
          </ul>
        </section>
      )}

    </div>
  );
}

function Greeting({ home, year }: { home: HomeView; year: number }) {
  const name = home.displayName ? `, ${home.displayName}` : "";
  let headline: string;
  let line: React.ReactNode;
  if (home.noTopicsOn) {
    headline = `No topics are on${name}.`;
    line = (
      <>
        Turn one on in{" "}
        <Link href="/explore" className="font-medium text-text underline underline-offset-4 hover:text-accent">
          Topics
        </Link>{" "}
        and your lessons start again.
      </>
    );
  } else if (home.state === "waiting") {
    const n = home.waiting.length;
    if (home.firstVisit) {
      headline = `Welcome to Pisara${name}.`;
      line = n === 1 ? "Your first lesson is ready." : `Your first ${n} lessons are ready. Start with whichever you like.`;
    } else {
      headline = `Welcome back${name}.`;
      line = n === 1 ? "Today's lesson is ready." : `You have ${n} lessons waiting.`;
    }
  } else if (home.state === "paused") {
    headline = `Lessons are paused${name}.`;
    line = (
      <>
        They start again on {formatDate(addDays(home.pausedUntil!, 1), year)}. You can change that in{" "}
        <Link href="/settings" className="font-medium text-text underline underline-offset-4 hover:text-accent">
          Settings
        </Link>
        .
      </>
    );
  } else if (home.state === "all_finished") {
    headline = `You've read every lesson${name}.`;
    line = (
      <>
        New lessons are on the way. Meanwhile, there are{" "}
        <Link href="/explore" className="font-medium text-text underline underline-offset-4 hover:text-accent">
          more topics
        </Link>{" "}
        to try.
      </>
    );
  } else {
    headline = `You're all caught up${name}.`;
    line = "Your next lesson arrives at 8am Eastern.";
  }
  return (
    <header>
      <h1 className={`font-light tracking-[-0.02em] ${home.state === "waiting" ? "text-[22px] leading-snug" : "text-[34px] leading-[1.08] sm:text-[42px]"}`}>
        {headline}
      </h1>
      <p className="mt-1 max-w-xl text-text-muted">{line}</p>
    </header>
  );
}

/** Today's lesson beside the large stop: title, time, and the one accent button. */
function TodayStop({ lesson, level, standalone = false }: { lesson: LessonCard; level?: number; standalone?: boolean }) {
  return (
    <div className={standalone ? "mt-8" : ""}>
      <h2 id="today-heading" className="text-[34px] font-light leading-[1.06] tracking-[-0.02em] sm:text-[40px]">
        {lesson.title}
      </h2>
      <p className="mt-2 text-text-muted">
        {standalone ? `${lesson.topicName} · ` : ""}
        {level ? `${levelName(level)} · ` : ""}
        {lesson.readingMinutes} minute read{lesson.kind === "extra" ? " · Extra lesson" : ""}
      </p>
      <LinkButton href={`/lessons/${lesson.lessonId}`} className="mt-5">
        Begin lesson
      </LinkButton>
    </div>
  );
}

// One free daily web game, the same for everyone, changing at midnight
// Eastern. It opens on the game's own site in a new tab.
function GameOfTheDay({ game }: { game: DailyGame }) {
  return (
    <section aria-labelledby="game-heading" className="mt-12">
      <h2 id="game-heading" className="font-sans! text-[15px] font-normal! text-text-muted">
        Game of the day · {game.category}
      </h2>
      <div className="mt-1 flex items-center justify-between gap-x-6">
        <p className="text-[22px] font-light">{game.name}</p>
        <a
          href={game.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-text bg-page px-5 font-semibold text-text transition-colors hover:bg-text hover:text-page"
        >
          Play<span className="sr-only"> {game.name} (opens in a new tab)</span>
          <svg aria-hidden viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 11l6-6M6 5h5v5" />
          </svg>
        </a>
      </div>
      <p className="mt-2 max-w-[62ch]">{game.note}</p>
      <p className="mt-1 text-[15px] text-text-muted">
        Free, on its own site. Found through{" "}
        <a href="https://listdle.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-accent">
          Listdle<span className="sr-only"> (opens in a new tab)</span>
        </a>
        .
      </p>
    </section>
  );
}
