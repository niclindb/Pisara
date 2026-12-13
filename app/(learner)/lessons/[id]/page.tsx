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
import { submitQuizAction } from "../../actions";

export const metadata: Metadata = { title: "Lesson" };

// The lesson page (B4, B5, C1–C6, D3, D8). Opening it marks the lesson read.
// Only lessons delivered to this learner open; there's no reading ahead.
export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireLearner();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const lesson = await openLessonPage(db(), user.id, id, new Date());
  if (!lesson) notFound();
  if (lesson.preview) redirect(`/explore/${lesson.topic.id}/preview`);
  const path = await loadTopicPath(db(), user.id, lesson.topic.id);
  const stop = path?.stops.find((s) => s.lessonId === lesson.id);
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
          <h2 id="line-heading" className="mb-5 text-[20px]">
            {stop.number < path.stops.length ? "Next on the line" : "The end of the line"}
          </h2>
          <PathLine
            path={path}
            focusId={lesson.id}
            before={1}
            after={1}
            goal={stop.number === path.stops.length}
            year={new Date().getUTCFullYear()}
            label={`${path.topicName}, stop ${stop.number} of ${path.stops.length}`}
            focus={
              <p className="pt-[9px] leading-snug">
                <span className="font-semibold">{lesson.title}</span>
                <span className="block text-[14px] text-text-muted">This lesson</span>
              </p>
            }
          />
        </section>
      )}
    </LessonPageFrame>
  );
}
