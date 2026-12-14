import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { loadContentTree, loadLessonForEditing } from "@/lib/jobs/author";
import { db } from "@/lib/server/db";
import { requireAuthor } from "../../guard";
import { LessonEditor } from "./lesson-editor";

type Props = { params: Promise<{ id: string }> };

// Shared by the tab title and the page, so the lesson loads once per request.
const loadLesson = cache(async (id: string) => {
  const user = await requireAuthor();
  return { user, lesson: await loadLessonForEditing(db(), user.id, id).catch(() => null) };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lesson } = await loadLesson((await params).id);
  return { title: lesson ? `Edit: ${lesson.title || "Untitled"}` : "Edit lesson" };
}

export default async function LessonEditorPage({ params }: Props) {
  const { id } = await params;
  const { user, lesson } = await loadLesson(id);
  if (!lesson) notFound();
  const tree = await loadContentTree(db(), user.id);
  const topicName = tree.topics.find((t) => t.id === lesson.topicId)?.name ?? "Topic";
  // key: a fresh editor after each save that changes the saved ids.
  return <LessonEditor key={JSON.stringify(lesson.questions.map((q) => q.id).concat(lesson.problems.map((p) => p.id)))} lesson={lesson} topicName={topicName} />;
}
