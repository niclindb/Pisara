import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { MoveButtons } from "@/components/move-buttons";
import { Field, PageTitle } from "@/components/ui";
import { loadContentTree, type AuthorTopic } from "@/lib/jobs/author";
import { loadRecentJobRuns, type JobRun } from "@/lib/jobs/job-runs";
import { db } from "@/lib/server/db";
import { MIGRATION_MARKERS_SQL, setupChecks, type MigrationName, type SetupCheck } from "@/lib/server/setup-check";
import {
  createCategoryAction,
  createTopicAction,
  deleteCategoryAction,
  renameCategoryAction,
  reorderCategoriesAction,
  reorderTopicsAction,
  sendTestEmailAction,
} from "./actions";
import { requireAuthor } from "./guard";

export const metadata: Metadata = { title: "Author" };

function TopicTree({ topics, parent, all }: { topics: AuthorTopic[]; parent: { categoryId: string } | { parentId: string }; all: AuthorTopic[] }) {
  // A sub-topic list sits inside its parent's row, so it only needs a rule above it.
  const nested = "parentId" in parent;
  if (!topics.length) return null;
  const ids = topics.map((t) => t.id);
  const place = "categoryId" in parent ? `category:${parent.categoryId}` : `topic:${parent.parentId}`;
  return (
    <ul className={`divide-y divide-hairline border-hairline ${nested ? "border-t" : "border-y"}`}>
      {topics.map((t, i) => {
        const children = all.filter((c) => c.parentId === t.id);
        return (
          <li key={t.id} className={children.length ? "pt-4" : "py-4"}>
            <div className="group/row flex flex-wrap items-start gap-x-4 gap-y-2">
              <div className="min-w-0 flex-1 basis-64 pt-0.5">
                <Link href={`/author/topics/${t.id}`} className="font-semibold leading-snug underline-offset-4 hover:text-accent hover:underline">
                  {t.name}
                </Link>
                <p className="text-[15px] text-text-muted">
                  {t.lessons.published} published · {t.lessons.draft} draft
                  {t.lessons.unpublished ? ` · ${t.lessons.unpublished} unpublished` : ""}
                  {" · "}
                  {t.pickable ? <span className="text-text">Learners can pick it</span> : <span>Hidden until a lesson is published</span>}
                </p>
              </div>
              <MoveButtons ids={ids} index={i} label={t.name} reorder={reorderTopicsAction.bind(null, place)} />
            </div>
            {children.length > 0 && (
              <div className="mt-4 pl-6 sm:pl-8">
                <TopicTree topics={children} parent={{ parentId: t.id }} all={all} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

const runTime = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/** What one run's Problems cell says: nothing wrong, or the failures and the first error. */
function RunProblems({ run }: { run: JobRun }) {
  if (!run.failed && !run.firstError) return <>None</>;
  return (
    <span className="font-semibold text-danger">
      {run.failed ? `${run.failed} failed` : "Run stopped"}
      {run.firstError && <span className="block font-normal text-text [overflow-wrap:anywhere]">{run.firstError}</span>}
    </span>
  );
}

/**
 * The last week of daily runs (design 6), so a failed 8am run is easy to spot.
 * A table on wider screens; on a phone each run is a ruled row, so nothing
 * scrolls sideways.
 */
function RecentRuns({ runs }: { runs: JobRun[] }) {
  return (
    <section aria-labelledby="runs-heading" className="border-t border-hairline pt-8">
      <h2 id="runs-heading" className="mb-4 text-[22px]">
        Daily runs
      </h2>
      {runs.length === 0 ? (
        <p className="text-text-muted">No daily runs yet. The first one goes out at 8am Eastern after the site is live.</p>
      ) : (
        <>
          <table className="hidden w-full text-left text-[15px] sm:table">
            <caption className="sr-only">The last {runs.length} daily runs, newest first</caption>
            <thead className="text-text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-semibold">Ran (Eastern)</th>
                <th scope="col" className="py-2 pr-4 font-semibold">Delivered</th>
                <th scope="col" className="py-2 pr-4 font-semibold">Reminders</th>
                <th scope="col" className="py-2 pr-4 font-semibold">Skipped</th>
                <th scope="col" className="py-2 font-semibold">Problems</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.startedAt} className="border-t border-hairline align-top">
                  <td className="py-3 pr-4 whitespace-nowrap">{runTime.format(new Date(r.startedAt))}</td>
                  <td className="py-3 pr-4">{r.delivered}</td>
                  <td className="py-3 pr-4">{r.reminders}</td>
                  <td className="py-3 pr-4">{r.skipped}</td>
                  <td className="py-3">
                    <RunProblems run={r} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul aria-label={`The last ${runs.length} daily runs, newest first`} className="divide-y divide-hairline border-y border-hairline text-[15px] sm:hidden">
            {runs.map((r) => (
              <li key={r.startedAt} className="py-3">
                <p className="font-semibold">{runTime.format(new Date(r.startedAt))}</p>
                <p className="text-text-muted">
                  {r.delivered} delivered · {r.reminders} {r.reminders === 1 ? "reminder" : "reminders"} · {r.skipped} skipped
                </p>
                <p>
                  Problems: <RunProblems run={r} />
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

const STATE_TEXT: Record<SetupCheck["state"], string> = { ok: "Done", todo: "To do", problem: "Fix" };
const STATE_CLASS: Record<SetupCheck["state"], string> = { ok: "text-success", todo: "text-text-muted", problem: "text-danger" };

async function loadSetupChecks(): Promise<SetupCheck[]> {
  const [markers] = await db().unsafe<Record<MigrationName, boolean>[]>(MIGRATION_MARKERS_SQL);
  if (!markers) throw new Error("migration check returned no row");
  return setupChecks({ env: process.env, migrations: markers });
}

/** What a live site still needs: settings in Vercel and database changes in Supabase. */
function SetupStatus({ checks }: { checks: SetupCheck[] }) {
  const left = checks.filter((c) => c.state !== "ok").length;
  return (
    <section aria-labelledby="setup-heading" className="border-t border-hairline pt-8">
      <h2 id="setup-heading" className="mb-1 text-[22px]">
        Setup check
      </h2>
      <p className="mb-4 text-text-muted">{left === 0 ? "Everything is set up." : `${left} ${left === 1 ? "thing" : "things"} left before others can sign up.`}</p>
      <ul className="mb-6 divide-y divide-hairline border-y border-hairline">
        {checks.map((c) => (
          <li key={c.label} className="flex gap-x-3 py-3 text-[15px]">
            <span className={`w-14 shrink-0 font-semibold ${STATE_CLASS[c.state]}`}>{STATE_TEXT[c.state]}</span>
            <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
              <span className="font-semibold">{c.label}:</span> {c.detail}
            </span>
          </li>
        ))}
      </ul>
      <ActionForm action={sendTestEmailAction} submit="Send me a test email" pendingLabel="Sending…" variant="secondary" />
    </section>
  );
}

export default async function AuthorHome() {
  const user = await requireAuthor();
  const [tree, runs, checks] = await Promise.all([loadContentTree(db(), user.id), loadRecentJobRuns(db()), loadSetupChecks()]);
  const categoryIds = tree.categories.map((c) => c.id);

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle note="Each category holds topics, and each topic holds a path of lessons. Learners see a topic once a lesson in it is published.">
        Categories and topics
      </PageTitle>
      <div className="space-y-12">
        {tree.categories.length === 0 && <p>Start by adding a category, such as Science or Languages. Topics go inside categories.</p>}
        {tree.categories.map((c, i) => {
          const top = tree.topics.filter((t) => t.categoryId === c.id);
          return (
            <section key={c.id} aria-labelledby={`cat-${c.id}`}>
              <div className="group/row mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <h2 id={`cat-${c.id}`} className="min-w-0 flex-1 basis-64 text-[24px] font-light tracking-[-0.01em]">
                  {c.name}
                </h2>
                <MoveButtons ids={categoryIds} index={i} label={c.name} reorder={reorderCategoriesAction} />
              </div>
              {top.length ? (
                <TopicTree topics={top} parent={{ categoryId: c.id }} all={tree.topics} />
              ) : (
                <p className="border-y border-hairline py-4 text-text-muted">No topics yet.</p>
              )}
              <div className="mt-6 grid items-start gap-6 sm:grid-cols-2">
                <ActionForm action={createTopicAction} submit="Add topic" variant="secondary" className="space-y-3">
                  <input type="hidden" name="place" value={`category:${c.id}`} />
                  <Field label={`New topic in ${c.name}`}>{(p) => <input {...p} name="name" required />}</Field>
                </ActionForm>
                <details className="group">
                  <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold underline-offset-4 hover:text-accent hover:underline">
                    <span aria-hidden className="inline-block transition-transform group-open:rotate-90">
                      ›
                    </span>
                    Rename or delete {c.name}
                  </summary>
                  <div className="mt-2 space-y-5">
                    <ActionForm action={renameCategoryAction} submit="Rename" variant="secondary" className="space-y-3">
                      <input type="hidden" name="id" value={c.id} />
                      <Field label="Name">{(p) => <input {...p} name="name" defaultValue={c.name} required />}</Field>
                    </ActionForm>
                    <ActionForm
                      action={deleteCategoryAction}
                      submit="Delete category"
                      pendingLabel="Deleting…"
                      variant="danger"
                      confirm={`Delete ${c.name}? Only empty categories can be deleted.`}
                      className="border-t border-hairline pt-5"
                    >
                      <input type="hidden" name="id" value={c.id} />
                    </ActionForm>
                  </div>
                </details>
              </div>
            </section>
          );
        })}
        <section aria-label="Add a category" className="border-t border-hairline pt-8">
          <ActionForm action={createCategoryAction} submit="Add category" variant="secondary" className="max-w-sm space-y-3">
            <Field label="New category">{(p) => <input {...p} name="name" required placeholder="e.g. Science" />}</Field>
          </ActionForm>
        </section>
        <RecentRuns runs={runs} />
        <SetupStatus checks={checks} />
      </div>
    </div>
  );
}
