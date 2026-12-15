import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { TimeZoneField } from "@/components/time-zone-field";
import { Field, PageTitle } from "@/components/ui";
import { loadSettings } from "@/lib/jobs/settings";
import { addDays, formatDate } from "@/lib/rules/dates";
import { DISPLAY_NAME_MAX } from "@/lib/rules/onboarding";
import { timeZoneOptions } from "@/lib/rules/time-zones";
import { db } from "@/lib/server/db";
import { deleteAccountAction, pauseAction, resumeAction, saveSettingsAction } from "../actions";
import { requireLearner } from "../guard";
import { PauseFields } from "./pause-fields";

export const metadata: Metadata = { title: "Settings" };

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Settings (A5, A10, B3, D6, D9).
export default async function SettingsPage() {
  const user = await requireLearner();
  const s = await loadSettings(db(), user.id, new Date());
  if (!s) return null;
  const ids = Intl.supportedValuesOf("timeZone");
  if (!ids.includes(s.timeZone)) ids.unshift(s.timeZone);
  const zones = timeZoneOptions(ids, new Date());
  const year = Number(s.today.slice(0, 4));
  return (
    <div className="max-w-2xl">
      <PageTitle
        note={
          <>
            Choose your topics on{" "}
            <Link href="/explore" className="text-text underline underline-offset-4 hover:text-accent hover:no-underline">
              Topics
            </Link>
            .{" "}
            <Link href="/how-it-works" className="text-text underline underline-offset-4 hover:text-accent hover:no-underline">
              How Pisara picks your lesson
            </Link>
          </>
        }
      >
        Settings
      </PageTitle>

      <section aria-labelledby="you-heading" className="border-t border-hairline pt-8">
        <h2 id="you-heading" className="mb-6 text-[22px] font-semibold">
          You and your lessons
        </h2>
        <ActionForm action={saveSettingsAction} submit="Save settings" className="space-y-6">
          <p>
            <span className="font-semibold">Email</span>
            <span className="block text-text-muted">{s.email}</span>
          </p>
          <Field label="Your name (optional)" hint="Only used to greet you. Nobody else sees it.">
            {(p) => <input {...p} name="displayName" autoComplete="given-name" maxLength={DISPLAY_NAME_MAX} defaultValue={s.displayName ?? ""} />}
          </Field>
          <TimeZoneField options={zones} defaultValue={s.timeZone} />
          <Field label="Weekly recap day" hint="A few questions on the week's lessons, on Home.">
            {(p) => (
              <select {...p} name="weeklyRecapDay" defaultValue={String(s.weeklyRecapDay)}>
                {DAYS.map((d, i) => (
                  <option key={d} value={i}>
                    {d}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <label className="flex min-h-11 items-start gap-3 pb-2">
            <input type="checkbox" name="emailsEnabled" defaultChecked={s.emailsEnabled} className="mt-0.5 size-5 shrink-0 accent-text" />
            <span>
              <span className="font-semibold">Email me each lesson</span>
              <span className="block text-[15px] text-text-muted">With emails off, lessons still wait on Home.</span>
            </span>
          </label>
        </ActionForm>
      </section>

      <section aria-labelledby="pause-heading" className="mt-12 border-t border-hairline pt-8">
        <h2 id="pause-heading" className="mb-2 text-[22px] font-semibold">
          Pause lessons
        </h2>
        {s.pausedUntil ? (
          <>
            <p className="mb-5 rounded-[10px] bg-accent-fill px-4 py-3 text-accent-fill-text">
              Paused. Lessons start again on {formatDate(addDays(s.pausedUntil, 1), year)}.
            </p>
            <ActionForm action={resumeAction} submit="Resume now" variant="secondary" />
          </>
        ) : (
          <>
            <p className="mb-6 text-text-muted">Going away? No lessons arrive while paused, and your progress stays.</p>
            <ActionForm action={pauseAction} submit="Pause" variant="secondary" className="space-y-5">
              <PauseFields today={s.today} />
            </ActionForm>
          </>
        )}
      </section>

      <section aria-labelledby="account-heading" className="mt-12 border-t border-hairline pt-8">
        <h2 id="account-heading" className="mb-2 text-[22px] font-semibold">
          Account
        </h2>
        <form action="/auth/sign-out" method="post">
          <button className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-accent hover:no-underline">
            Sign out
          </button>
        </form>
        <div className="mt-12 border-t border-hairline pt-8">
          <p className="mb-5 text-text-muted">Deleting your account removes your topics, lessons, answers and progress for good.</p>
          <ActionForm
            action={deleteAccountAction}
            submit="Delete my account"
            pendingLabel="Deleting…"
            variant="danger"
            confirm="Delete your account and everything in it? This can't be undone."
          />
        </div>
      </section>
    </div>
  );
}
