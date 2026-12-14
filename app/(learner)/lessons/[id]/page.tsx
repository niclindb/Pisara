import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { LessonArticle, LessonPageFrame, PracticeProblems } from "@/components/lesson-view";
import { openLessonPage } from "@/lib/jobs/learner";
import { db } from "@/lib/server/db";
import { requireLearner } from "../../guard";
import { LessonQuiz } from "@/components/lesson-quiz";
import { LinkButton } from "@/components/ui";
import { PathLine } from "@/components/path-line";
import { loadTopicPath } from "@/lib/jobs/path";
import { formatShortDate } from "@/lib/rules/dates";
import { submitQuizAction } from "../../actions";
import { currentUser } from "@/lib/server/auth";

// The tab shows the lesson's title. Read-only: openLessonPage would mark it read.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const user = await currentUser();
  if (!user || !/^[0-9a-f-]{36}$/i.test(id)) return { title: "Lesson" };
  const [l] = await db()`
    select l.title from public.lessons l
    join public.deliveries d on d.lesson_id = l.id and d.user_id = ${user.id}
    where l.id = ${id}`;
  return { title: (l?.title as string | undefined) ?? "Lesson" };
}

// The lesson page (B4, B5, C1–C6, D3, D8). Opening it marks the lesson read.
// Only lessons delivered to this learner open; there's no reading ahead.
export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireLearner();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const now = new Date();
  const lesson = await openLessonPage(db(), user.id, id, now);
  if (!lesson) notFound();
  if (lesson.preview) redirect(`/explore/${lesson.topic.id}/preview`);
  const path = await loadTopicPath(db(), user.id, lesson.topic.id);
  const stop = path?.stops.find((s) => s.lessonId === lesson.id);
  const year = now.getUTCFullYear();
  // Opening marks a lesson read at `now`, so an earlier read time means it was read on an earlier visit.
  const readBefore = !!stop?.readAt && stop.readAt.getTime() !== now.getTime();
  // A lesson still waiting in this topic is where the learner really is; widen the window to take it in.
  const at = path && stop ? path.stops.indexOf(stop) : -1;
  const waitingAt = path ? path.stops.findIndex((s) => s.state === "waiting" && s.lessonId !== lesson.id) : -1;
  const before = waitingAt >= 0 && waitingAt < at ? at - waitingAt : 1;
  const after = waitingAt > at ? waitingAt - at : 1;
  const last = !!path && !!stop && stop.number === path.stops.length;
  return (
    <LessonPageFrame>
      {lesson.unpublished && (
        <p className="mb-6 rounded-card-sm border border-border bg-surface px-4 py-3 text-[15px]">
          This lesson has been taken down for changes. You can still read it here.
        </p>
      )}
      <LessonArticle
        title={lesson.title}
        topicName={lesson.topic.name}
        readingMinutes={lesson.readingMinutes}
        level={lesson.level}
        body={lesson.body}
        stop={stop && path ? { number: stop.number, total: path.stops.length } : undefined}
      />
      <PracticeProblems problems={lesson.problems} />
      <LessonQuiz
        quiz={lesson.quiz}
        grade={submitQuizAction.bind(null, lesson.id)}
        next={
          <LinkButton href="/home" variant="secondary">
            Back to Today
          </LinkButton>
        }
      />
      {path && stop && path.stops.length > 1 && (
        <section aria-labelledby="line-heading" className="mt-14 border-t border-hairline pt-8">
          <h2 id="line-heading" className="mb-5 text-[22px]">
            {readBefore || waitingAt >= 0 ? "Where you are" : last ? "The end of the line" : "Next on the line"}
          </h2>
          <PathLine
            path={path}
            focusId={lesson.id}
            quietFocus={readBefore}
            focusCurrent={readBefore ? "page" : "step"}
            before={before}
            after={after}
            goal={last}
            year={year}
            label={`${path.topicName}, stop ${stop.number} of ${path.stops.length}`}
            focus={
              <p className="pt-[9px] leading-snug">
                <span className="font-semibold">{lesson.title}</span>
                <span className="block text-[15px] text-text-muted">
                  {readBefore && stop.readOn ? `This lesson · Read ${formatShortDate(stop.readOn, year)}` : "This lesson"}
                </span>
              </p>
            }
          />
        </section>
      )}
    </LessonPageFrame>
  );
}
