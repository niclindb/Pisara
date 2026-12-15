import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { Field, Wordmark } from "@/components/ui";
import { loadEmailPreferences } from "@/lib/jobs/settings";
import { addDays } from "@/lib/rules/dates";
import { MAX_PAUSE_DAYS } from "@/lib/rules/settings";
import { db } from "@/lib/server/db";
import { env } from "@/lib/server/env";
import { emailsOffAction, emailsOnAction, pauseFromEmailAction } from "../actions";

export const metadata: Metadata = { title: "Email settings", robots: { index: false } };

// Email preferences (B3, D6), opened from any email without signing in.
// Opening it changes nothing: work and school mail scanners open every link in
// an email, so emails only turn off when the learner presses the button.
export default async function EmailPreferencesPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const prefs = await loadEmailPreferences(db(), decodeURIComponent(token), env.unsubscribeSecret(), new Date());
  return (
    <>
      <header className="mx-auto w-full max-w-5xl px-4 py-3 sm:px-6">
        <Wordmark />
      </header>
      <main id="main" className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 [&>*]:max-w-md">
        {!prefs ? (
          <>
            <h1 className="text-[40px] font-light leading-[1.05] tracking-[-0.02em]">This link doesn&rsquo;t work</h1>
            <p className="mt-3 text-text-muted">Use the Email settings link in your latest Pisara email, or sign in and open Settings.</p>
          </>
        ) : (
          <>
            {prefs.emailsEnabled ? (
              <section>
                <h1 className="text-[40px] font-light leading-[1.05] tracking-[-0.02em]">Email settings</h1>
                <p className="mt-3 mb-8">
                  Pisara emails <span className="font-semibold">{prefs.email}</span> each morning with your lesson.
                  {prefs.pausedUntil ? ` Lessons are paused through ${prefs.pausedUntil}.` : ""}
                </p>
                <ActionForm action={emailsOffAction.bind(null, token)} submit="Turn off emails" pendingLabel="Turning off…" />
              </section>
            ) : (
              <section>
                <h1 className="text-[40px] font-light leading-[1.05] tracking-[-0.02em]">Emails are off</h1>
                <p className="mt-3 mb-8">
                  We won&rsquo;t email <span className="font-semibold">{prefs.email}</span> any more. Lessons still wait on Home when
                  you sign in.
                </p>
                <ActionForm action={emailsOnAction.bind(null, token)} submit="Turn emails back on" />
              </section>
            )}
            <section aria-labelledby="break-heading" className="mt-12 border-t border-hairline pt-8">
              <h2 id="break-heading" className="mb-2 text-[22px] font-semibold">
                Or take a break
              </h2>
              <p className="mb-6 text-text-muted">Pause lessons and emails until a date, then they start again.</p>
              <ActionForm action={pauseFromEmailAction.bind(null, token)} submit="Pause" variant="secondary" className="space-y-5">
                <Field label="Last day with no lessons">
                  {(p) => (
                    <input {...p} type="date" name="pausedUntil" min={prefs.today} max={addDays(prefs.today, MAX_PAUSE_DAYS)} required />
                  )}
                </Field>
              </ActionForm>
            </section>
          </>
        )}
      </main>
    </>
  );
}
