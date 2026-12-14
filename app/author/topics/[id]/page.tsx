import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ActionForm } from "@/components/action-form";
import { MoveButtons } from "@/components/move-buttons";
import { Field, PageTitle } from "@/components/ui";
import { loadContentTree, loadTopicLessons, type AuthorTopic, type LessonRow } from "@/lib/jobs/author";
import { db } from "@/lib/server/db";
import {
  createLessonAction,
  createTopicAction,
  deleteTopicAction,
  moveTopicAction,
  reorderLessonsAction,
  reorderTopicsAction,
  updateTopicAction,
} from "../../actions";
import { requireAuthor } from "../../guard";
import { STATUS_TEXT, StatusDot } from "../../lesson-status";
import { levelWarningSummary, levelWarnings } from "../../level-warnings";
import { levelName } from "@/lib/rules/levels";

type Props = { params: Promise<{ id: string }> };

// Shared by the tab title and the page, so the tree loads once per request.
const loadTree = cache(async () => {
  const user = await requireAuthor();
  return { user, tree: await loadContentTree(db(), user.id) };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { tree } = await loadTree();
  return { title: tree.topics.find((t) => t.id === id)?.name ?? "Topic" };
}


/** Every place this topic could move to: any category, or any topic that isn't itself or below it. */
function placeOptions(tree: { categories: { id: string; name: string }[]; topics: AuthorTopic[] }, self: AuthorTopic) {
  const below = new Set<string>([self.id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const t of tree.topics) if (t.parentId && below.has(t.parentId) && !below.has(t.id)) (below.add(t.id), (grew = true));
  }
  const out: { value: string; label: string }[] = [];
  const walk = (parent: string, depth: number) => {
    for (const t of tree.topics.filter((x) => x.parentId === parent && !below.has(x.id))) {
      out.push({ value: `topic:${t.id}`, label: `${"— ".repeat(depth)}under ${t.name}` });
      walk(t.id, depth + 1);
    }
  };
  for (const c of tree.categories) {
    out.push({ value: `category:${c.id}`, label: `Top of ${c.name}` });
    for (const t of tree.topics.filter((x) => x.categoryId === c.id && !below.has(x.id))) {
      out.push({ value: `topic:${t.id}`, label: `— under ${t.name}` });
      walk(t.id, 2);
    }
  }
  return out;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * The topic's path as authors see it: every lesson a stop on one line, in the
 * order learners get them. Published lessons are solid ink dots joined by an
 * ink line; drafts are hollow and unpublished lessons a muted gray ring, with
 * the status always said in words. Same geometry as components/path-line.tsx.
 */
function AuthorPathLine({ topicId, topicName, lessons, goal }: { topicId: string; topicName: string; lessons: LessonRow[]; goal: string }) {
  const ids = lessons.map((l) => l.id);
  const warnings = levelWarnings(lessons);
  // A stretch of line is ink when both its ends are published (the goal counts once every lesson is).
  const done = (i: number) => (i < lessons.length ? lessons[i]!.status === "published" : lessons.length > 0 && lessons.every((l) => l.status === "published"));
  const joined = (i: number) => done(i) && done(i + 1);
  const rows = lessons.length + (goal ? 1 : 0);
  return (
    <ol aria-label={`${topicName}: every lesson in path order`} className="relative">
      {lessons.map((l, i) => {
        const warning = warnings.get(l.id);
        return (
          <li key={l.id} className="relative pb-6 pl-12">
            <Rail inbound={i > 0 ? joined(i - 1) : null} outbound={i < rows - 1 ? joined(i) : null} />
            <StatusDot status={l.status} className="absolute left-[14px] top-[6.5px]" />
            <div className="group/row flex flex-wrap items-start gap-x-4 gap-y-2">
              <div className="min-w-0 flex-1 basis-64 leading-snug">
                <Link
                  href={`/author/lessons/${l.id}`}
                  className={`font-semibold underline-offset-4 hover:text-accent hover:underline ${l.status === "unpublished" ? "text-text-muted" : ""}`}
                >
                  <span aria-hidden className="text-text-muted">
                    {i + 1}.{" "}
                  </span>
                  {l.title}
                </Link>
                <span className="mt-0.5 block text-[15px] text-text-muted">
                  <span className="font-semibold text-text">{STATUS_TEXT[l.status]}</span> · {levelName(l.level)} · {l.readingMinutes} min ·{" "}
                  {plural(l.questionCount, "quiz question", "quiz questions")} · {plural(l.problemCount, "practice problem", "practice problems")}
                </span>
                {warning && (
                  <span className="mt-2 inline-block rounded-[10px] bg-accent-fill px-3 py-1.5 text-[15px] font-semibold text-accent-fill-text">
                    {warning}
                  </span>
                )}
              </div>
              <MoveButtons ids={ids} index={i} label={l.title} reorder={reorderLessonsAction.bind(null, topicId)} />
            </div>
          </li>
        );
      })}
      {goal && (
        <li className="relative pb-2 pl-12">
          <Rail inbound={lessons.length > 0 ? joined(lessons.length - 1) : null} outbound={null} />
          <span
            aria-hidden
            className={`absolute left-[12px] top-[5px] size-[17px] rounded-[3px] border-[3px] ${done(lessons.length) ? "border-text bg-text" : "border-border bg-page"}`}
          />
          <p className="max-w-[46ch] text-[15px] leading-snug text-text-muted">
            <span className="font-semibold text-text">Where this leads: </span>
            {goal}
          </p>
        </li>
      )}
    </ol>
  );
}

/** One line above the path when any lesson steps back a level, so it's seen before scrolling. */
function LevelSummary({ lessons }: { lessons: LessonRow[] }) {
  const summary = levelWarningSummary(lessons);
  if (!summary) return null;
  return <p className="mb-6 rounded-[10px] bg-accent-fill px-4 py-3 text-[15px] text-accent-fill-text">{summary}</p>;
}

/** The line through one row, as in path-line.tsx: ink between published lessons, hairline elsewhere. */
function Rail({ inbound, outbound }: { inbound: boolean | null; outbound: boolean | null }) {
  const center = 12;
  return (
    <span aria-hidden>
      {inbound !== null && <span className={`absolute left-[19px] top-0 w-[3px] ${inbound ? "bg-text" : "bg-hairline"}`} style={{ height: center }} />}
      {outbound !== null && <span className={`absolute bottom-0 left-[19px] w-[3px] ${outbound ? "bg-text" : "bg-hairline"}`} style={{ top: center }} />}
    </span>
  );
}

export default async function TopicEditor({ params }: Props) {
  const { id } = await params;
  const { user, tree } = await loadTree();
  const topic = tree.topics.find((t) => t.id === id);
  if (!topic) notFound();
  const lessons = await loadTopicLessons(db(), user.id, id);
  const children = tree.topics.filter((t) => t.parentId === id);
  const parent = topic.parentId ? tree.topics.find((t) => t.id === topic.parentId) : null;
  const category = tree.categories.find((c) => c.id === topic.categoryId);
  const currentPlace = topic.parentId ? `topic:${topic.parentId}` : `category:${topic.categoryId}`;
  const childIds = children.map((c) => c.id);
  const crumb = "underline underline-offset-4 hover:text-accent";

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 text-[15px] text-text-muted">
        <Link href="/author" className={crumb}>
          Author
        </Link>
        {category && <> / {category.name}</>}
        {parent && (
          <>
            {" / "}
            <Link href={`/author/topics/${parent.id}`} className={crumb}>
              {parent.name}
            </Link>
          </>
        )}
      </nav>
      <PageTitle
        note={topic.pickable ? "Learners can see and pick this topic." : "Learners can't see this topic until a lesson is published."}
      >
        {topic.name}
      </PageTitle>

      <div className="grid items-start gap-x-14 gap-y-12 lg:grid-cols-[3fr_2fr]">
        <section aria-labelledby="path-heading">
          <h2 id="path-heading" className="text-[22px]">
            Lesson path
          </h2>
          <p className="mt-1 mb-6 text-[15px] text-text-muted">
            Learners get these in order. The first published lesson is the free preview. Solid dots are published, hollow ink dots are drafts, gray
            dots are unpublished.
          </p>
          {lessons.length > 0 && <LevelSummary lessons={lessons} />}
          {lessons.length ? (
            <AuthorPathLine topicId={id} topicName={topic.name} lessons={lessons} goal={topic.goal} />
          ) : (
            <p className="text-text-muted">No lessons yet.</p>
          )}
          <ActionForm action={createLessonAction} submit="Add lesson" variant="secondary" className="mt-6 space-y-3 border-t border-hairline pt-6">
            <input type="hidden" name="topicId" value={id} />
            <Field label="New lesson title">{(p) => <input {...p} name="title" required />}</Field>
          </ActionForm>
        </section>

        <div className="space-y-12">
          <section aria-labelledby="details-heading" className="border-t border-hairline pt-8 lg:border-t-0 lg:pt-0">
            <h2 id="details-heading" className="mb-4 text-[22px]">
              Details
            </h2>
            <ActionForm action={updateTopicAction} submit="Save details" className="space-y-5">
              <input type="hidden" name="id" value={id} />
              <Field label="Name">{(p) => <input {...p} name="name" defaultValue={topic.name} required />}</Field>
              <Field label="Goal" hint="What learners will be able to do at the end of the path.">
                {(p) => <input {...p} name="goal" defaultValue={topic.goal} placeholder="e.g. Understand the life cycle of a star" />}
              </Field>
              <Field label="Description" hint="A short blurb for the topic picker.">
                {(p) => <textarea {...p} name="description" defaultValue={topic.description} rows={3} />}
              </Field>
              <Field label="Path outline" hint="Your plan for the path, in Markdown. Only authors see it.">
                {(p) => <textarea {...p} name="outline" defaultValue={topic.outline} rows={6} className={`${p.className} font-mono text-[15px]`} />}
              </Field>
            </ActionForm>
          </section>

          <section aria-labelledby="subtopics-heading" className="border-t border-hairline pt-8">
            <h2 id="subtopics-heading" className="text-[22px]">
              Sub-topics
            </h2>
            <p className="mt-1 mb-4 text-[15px] text-text-muted">Deeper dives. This topic is their prerequisite.</p>
            {children.length ? (
              <ul className="divide-y divide-hairline border-y border-hairline">
                {children.map((c, i) => (
                  <li key={c.id} className="group/row flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                    <Link href={`/author/topics/${c.id}`} className="min-w-0 flex-1 basis-40 font-semibold underline-offset-4 hover:text-accent hover:underline">
                      {c.name}
                    </Link>
                    <MoveButtons ids={childIds} index={i} label={c.name} reorder={reorderTopicsAction.bind(null, `topic:${id}`)} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-text-muted">None yet.</p>
            )}
            <ActionForm action={createTopicAction} submit="Add sub-topic" variant="secondary" className="mt-6 space-y-3">
              <input type="hidden" name="place" value={`topic:${id}`} />
              <Field label="New sub-topic">{(p) => <input {...p} name="name" required />}</Field>
            </ActionForm>
          </section>

          <section aria-labelledby="move-heading" className="border-t border-hairline pt-8">
            <h2 id="move-heading" className="mb-4 text-[22px]">
              Move or delete
            </h2>
            <ActionForm action={moveTopicAction} submit="Move" variant="secondary" className="space-y-3">
              <input type="hidden" name="id" value={id} />
              <Field label="Place">
                {(p) => (
                  <select {...p} name="place" defaultValue={currentPlace}>
                    {placeOptions(tree, topic).map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            </ActionForm>
            <ActionForm
              action={deleteTopicAction}
              submit="Delete topic"
              pendingLabel="Deleting…"
              variant="danger"
              confirm={`Delete ${topic.name}? Only topics with no lessons or sub-topics can be deleted.`}
              className="mt-6 border-t border-hairline pt-6"
            >
              <input type="hidden" name="id" value={id} />
            </ActionForm>
          </section>
        </div>
      </div>
    </>
  );
}
