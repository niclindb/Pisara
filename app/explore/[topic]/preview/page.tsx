import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LessonArticle, LessonPageFrame, PracticeProblems } from "@/components/lesson-view";
import { LessonQuiz } from "@/components/lesson-quiz";
import { LinkButton } from "@/components/ui";
import { openLessonPage, previewLessonId } from "@/lib/jobs/learner";
import { currentUser } from "@/lib/server/auth";
import { signUpFor } from "@/lib/server/paths";
import { db } from "@/lib/server/db";
import { gradePreviewQuizAction } from "../../actions";

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const { topic } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(topic)) return { title: "Free lesson" };
  const lessonId = await previewLessonId(db(), topic);
  if (!lessonId) return { title: "Free lesson" };
  const [l] = await db()`
    select l.title, t.name as topic_name from public.lessons l
    join public.topics t on t.id = l.topic_id where l.id = ${lessonId}`;
  return { title: l ? `${l.title} · Free ${l.topic_name} lesson` : "Free lesson" };
}

// The free preview (A9): a topic's first published lesson, practice problems
// and quiz. Nothing is saved. Visitors see the sign-up offer right after the
// quiz, whether or not they take it.
export default async function PreviewPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(topic)) notFound();
  const lessonId = await previewLessonId(db(), topic);
  // A topic with no lessons of its own (only parts), or none yet: its topic page says where to go.
  if (!lessonId) redirect(`/explore/${topic}`);
  const user = await currentUser();
  const lesson = await openLessonPage(db(), user?.id ?? null, lessonId, new Date());
  if (!lesson) notFound();
  // Already delivered to this learner: read it as their own lesson.
  if (!lesson.preview) redirect(`/lessons/${lesson.id}`);

  const next = user ? (
    <LinkButton href={`/explore/${topic}`} variant="secondary">
      Back to {lesson.topic.name}
    </LinkButton>
  ) : (
    <section aria-labelledby="signup-heading" className="border-t border-text pt-6">
      <h2 id="signup-heading" className="text-[22px]">
        Want one of these every day?
      </h2>
      <p className="mt-1 mb-4 text-text-muted">Pick your topics and get a short lesson each day. It&rsquo;s free.</p>
      <LinkButton href={signUpFor(topic)}>Sign up</LinkButton>
    </section>
  );

  return (
    <LessonPageFrame>
      <p className="mb-6 text-[15px] text-text-muted">
        Free lesson from{" "}
        <Link href={`/explore/${topic}`} className="font-semibold text-text underline underline-offset-4 hover:no-underline hover:text-accent">
          {lesson.topic.name}
        </Link>
      </p>
      <LessonArticle
        title={lesson.title}
        topicName={lesson.topic.name}
        readingMinutes={lesson.readingMinutes}
        level={lesson.level}
        body={lesson.body}
      />
      <PracticeProblems problems={lesson.problems} />
      <LessonQuiz quiz={lesson.quiz} grade={gradePreviewQuizAction.bind(null, lesson.id)} next={next} saves={false} nextAlways={!user} />
    </LessonPageFrame>
  );
}
