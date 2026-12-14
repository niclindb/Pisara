import type { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonArticle, LessonPageFrame, PracticeProblems } from "@/components/lesson-view";
import { QuizTry } from "@/components/quiz-try";
import { loadContentTree, loadLessonForEditing } from "@/lib/jobs/author";
import { db } from "@/lib/server/db";
import { requireAuthor } from "../../../guard";

type Props = { params: Promise<{ id: string }> };

// Shared by the tab title and the page, so the lesson loads once per request.
const loadLesson = cache(async (id: string) => {
  const user = await requireAuthor();
  return { user, lesson: await loadLessonForEditing(db(), user.id, id).catch(() => null) };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lesson } = await loadLesson((await params).id);
  return { title: lesson ? `Preview: ${lesson.title || "Untitled"}` : "Preview lesson" };
}

export default async function LessonPreview({ params }: Props) {
  const { id } = await params;
  const { user, lesson } = await loadLesson(id);
  if (!lesson) notFound();
  const tree = await loadContentTree(db(), user.id);
  const topicName = tree.topics.find((t) => t.id === lesson.topicId)?.name ?? "";
  return (
    <LessonPageFrame>
      <p className="mb-8 rounded-[10px] bg-accent-fill px-4 py-3 text-[15px] text-accent-fill-text">
        Preview as a learner sees it, from the last save.{" "}
        <Link href={`/author/lessons/${id}`} className="font-semibold underline underline-offset-4 hover:no-underline">
          Back to editing
        </Link>
      </p>
      <LessonArticle title={lesson.title} topicName={topicName} readingMinutes={lesson.readingMinutes} level={lesson.level} body={lesson.body} />
      <PracticeProblems problems={lesson.problems} />
      <QuizTry questions={lesson.questions} />
    </LessonPageFrame>
  );
}
