import type { Metadata } from "next";
import Link from "next/link";
import { Button, PageTitle } from "@/components/ui";
import { loadHistory } from "@/lib/jobs/learner";
import { loadTopicChoices } from "@/lib/jobs/topics";
import { formatShortDate } from "@/lib/rules/dates";
import { db } from "@/lib/server/db";
import { requireLearner } from "../guard";

export const metadata: Metadata = { title: "History" };

// Lesson history (D5, C4, E7): lessons read, newest first, by topic if picked.
export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ topic?: string; before?: string }> }) {
  const user = await requireLearner();
  const { topic, before } = await searchParams;
  const topicId = topic && /^[0-9a-f-]{36}$/i.test(topic) ? topic : undefined;
  const [history, choices] = await Promise.all([
    loadHistory(db(), user.id, { topicId, before }),
    loadTopicChoices(db(), user.id),
  ]);
  const year = new Date().getUTCFullYear();
  const withProgress = choices.topics.filter((t) => (t.progress?.read ?? 0) > 0);
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle note="Every lesson you've read, newest first.">History</PageTitle>
      {withProgress.length > 1 && (
        <form method="get" className="mb-8 flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="font-semibold">Topic</span>
            <select
              name="topic"
              defaultValue={topicId ?? ""}
              className="mt-1 block min-h-11 rounded-control border border-border bg-page px-3 py-2"
            >
              <option value="">All topics</option>
              {withProgress.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <Button variant="secondary">Show</Button>
        </form>
      )}
      {history.items.length === 0 ? (
        <p className="text-text-muted">
          {before ? "No older lessons." : "Lessons you read show up here."}{" "}
          <Link href="/home" className="font-semibold text-text underline underline-offset-4 hover:text-accent">
            Go to Today
          </Link>
        </p>
      ) : (
        <ol className="relative" aria-label="Lessons read, newest first">
          {history.items.map((l, i) => (
            <li key={l.lessonId} className="relative pb-6 pl-12">
              <span aria-hidden>
                {i > 0 && <span className="absolute left-[19px] top-0 h-3 w-[3px] bg-text" />}
                {(i < history.items.length - 1 || history.cursor) && <span className="absolute bottom-0 left-[19px] top-3 w-[3px] bg-text" />}
                <span className={`absolute left-[14px] top-[6.5px] size-[13px] rounded-full ${l.readOn ? "bg-text" : "border-[3px] border-bright bg-page"}`} />
              </span>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <Link href={`/lessons/${l.lessonId}`} className="leading-snug underline decoration-1 underline-offset-4 hover:text-accent hover:no-underline">
                  {l.title}
                </Link>
                {l.quiz && <span className="text-[14px] text-text-muted">Quiz {l.quiz.correct} of {l.quiz.total}</span>}
              </div>
              <p className="text-[14px] text-text-muted">
                {l.topicName} · {l.readOn ? `Read ${formatShortDate(l.readOn, year)}` : `Sent ${formatShortDate(l.deliveredOn, year)}`}
              </p>
            </li>
          ))}
        </ol>
      )}
      {history.cursor && (
        <p className="pl-12">
          <Link
            href={`/history?${new URLSearchParams({ ...(topicId ? { topic: topicId } : {}), before: history.cursor })}`}
            className="font-semibold underline underline-offset-4 hover:text-accent"
          >
            Older lessons
          </Link>
        </p>
      )}
    </div>
  );
}
