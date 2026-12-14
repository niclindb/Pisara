import type { Metadata } from "next";
import Link from "next/link";
import { PathLine, stopLink } from "@/components/path-line";
import { PageTitle } from "@/components/ui";
import { loadProgress } from "@/lib/jobs/learner";
import { loadTopicPath, type PathStop, type TopicPath } from "@/lib/jobs/path";
import { loadTopicChoices } from "@/lib/jobs/topics";
import { formatShortDate } from "@/lib/rules/dates";
import { levelName } from "@/lib/rules/levels";
import { milestoneMessage } from "@/lib/rules/milestones";
import { db } from "@/lib/server/db";
import { requireLearner } from "../guard";

export const metadata: Metadata = { title: "Progress" };

// Progress (D1, D3, D8, C9): lessons read and review accuracy in one line of
// text, then each topic as a stretch of its line around where the learner
// is, with its level, Go deeper, and milestones.
export default async function ProgressPage() {
  const user = await requireLearner();
  const now = new Date();
  const year = now.getUTCFullYear();
  const [progress, choices] = await Promise.all([loadProgress(db(), user.id, now), loadTopicChoices(db(), user.id)]);
  if (!progress) return null;
  // Topics you've started come first; the rest keep their order.
  const topics = [...progress.topics].sort((a, b) => Number(b.progress.read > 0) - Number(a.progress.read > 0));
  const paths = await Promise.all(topics.map((t) => loadTopicPath(db(), user.id, t.id)));
  const name = (id: string) => choices.topics.find((t) => t.id === id)?.name ?? progress.topics.find((t) => t.id === id)?.name;
  const review = progress.reviewRemembered;

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle
        note={
          <>
            {progress.lessonsRead} {progress.lessonsRead === 1 ? "lesson" : "lessons"} read.{" "}
            {review
              ? `In review over the last 30 days you remembered ${review.correct} of ${review.total} (${Math.round((review.correct / review.total) * 100)}%).`
              : "Questions you miss come back for review a day or more later."}
          </>
        }
      >
        Progress
      </PageTitle>

      {topics.length === 0 ? (
        <p className="text-text-muted">Your topics show up here once you start reading.</p>
      ) : (
        <div className="space-y-14">
          {topics.map((t, i) => {
            const path = paths[i];
            const here = path ? whereYouAre(path, t.interest === 0) : null;
            return (
              <section key={t.id} aria-labelledby={`topic-${t.id}`}>
                <h2 id={`topic-${t.id}`} className="text-[22px]">
                  <Link href={`/explore/${t.id}`} className="underline-offset-4 hover:text-accent hover:underline">
                    {t.name}
                  </Link>
                </h2>
                <p className="mt-1 text-text-muted">
                  {[
                    t.progress.level > 0 ? levelName(t.progress.level) : t.progress.read === 0 ? "Not started" : null,
                    `${t.progress.read} of ${t.progress.total} read`,
                    t.interest === 0 ? "Off" : null,
                    t.progress.finished ? "Finished" : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {path && here && path.stops.length > 0 && (
                  <div className="mt-6">
                    <PathLine
                      path={path}
                      focusId={here.stop.lessonId}
                      quietFocus={here.stop.state !== "waiting"}
                      plainFocus={here.notStarted}
                      before={2}
                      after={2}
                      year={year}
                      label={`${t.name}: ${t.progress.read} of ${t.progress.total} read`}
                      focus={
                        <p className={`leading-snug ${here.notStarted ? "" : "pt-[9px]"}`}>
                          {here.stop.state === "ahead" ? (
                            <span className={here.notStarted ? "text-text-muted" : "font-semibold"}>{here.stop.title}</span>
                          ) : (
                            <Link href={`/lessons/${here.stop.lessonId}`} className={`font-semibold ${stopLink}`}>
                              {here.stop.title}
                            </Link>
                          )}
                          <span className="block text-[15px] text-text-muted">{here.note(year)}</span>
                        </p>
                      }
                    />
                  </div>
                )}
                {t.goDeeper.length > 0 && (
                  <p className="mt-2">
                    Go deeper:{" "}
                    {t.goDeeper.map((g, j) => (
                      <span key={g.id}>
                        {j > 0 && ", "}
                        <Link href={`/explore/${g.id}`} className="font-semibold underline underline-offset-4 hover:text-accent">
                          {g.name}
                        </Link>
                      </span>
                    ))}
                  </p>
                )}
              </section>
            );
          })}
        </div>
      )}

      {progress.milestones.length > 0 && (
        <section aria-labelledby="milestones-heading" className="mt-16 border-t border-hairline pt-8">
          <h2 id="milestones-heading" className="text-[20px]">
            Milestones
          </h2>
          <ul className="mt-3 divide-y divide-hairline">
            {progress.milestones.map((m) => (
              <li key={m.kind} className="py-3">
                {milestoneMessage(m.kind, name)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/**
 * The stop to draw large: the lesson waiting, else the next to arrive, else the
 * last one read. On a line not started yet, the first stop is drawn at normal
 * size (`notStarted`), since the learner isn't on it.
 */
function whereYouAre(
  path: TopicPath,
  off: boolean,
): { stop: PathStop; notStarted: boolean; note: (year: number) => string } | null {
  const waiting = path.stops.find((s) => s.state === "waiting");
  if (waiting) return { stop: waiting, notStarted: false, note: () => "Ready to read" };
  const next = path.stops.find((s) => s.state === "ahead");
  if (next) {
    const notStarted = next === path.stops[0];
    const when = off ? "waits while this topic is off" : "comes in a future daily lesson";
    // The standing line above already says "Not started".
    const note = notStarted ? `The first stop · ${when}` : when[0]!.toUpperCase() + when.slice(1);
    return { stop: next, notStarted, note: () => note };
  }
  const last = path.stops.at(-1);
  if (!last) return null;
  return {
    stop: last,
    notStarted: false,
    note: (year) => (last.readOn ? `The last stop · Read ${formatShortDate(last.readOn, year)}` : "The last stop"),
  };
}
