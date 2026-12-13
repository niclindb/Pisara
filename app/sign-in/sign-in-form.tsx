"use client";

import { useActionState, useEffect, useRef } from "react";
import { Button, Field } from "@/components/ui";
import { sendSignInLink, type SignInState } from "./actions";

/**
 * "Use a different email" goes back to the form in the browser, with the
 * address filled in to fix; everything else asks the server for a link.
 */
async function signIn(prev: SignInState, form: FormData): Promise<SignInState> {
  if (form.get("intent") === "change") return { status: "idle", email: String(form.get("email") ?? "") };
  return sendSignInLink(prev, form);
}

export function SignInForm({ next = null }: { next?: string | null }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, { status: "idle" });
  const emailRef = useRef<HTMLInputElement>(null);

  // After an error or "Use a different email", put the cursor back in the address to fix it.
  useEffect(() => {
    if (state.status !== "sent" && state.email !== undefined) emailRef.current?.focus();
  }, [state]);

  if (state.status === "sent") {
    return (
      <div role="status" className="space-y-4">
        <h2 className="text-[26px] font-light tracking-[-0.01em]">Check your email</h2>
        <p>
          We sent a sign-in link to <strong className="break-all">{state.email}</strong>. It works once, for 15 minutes, on any device.
        </p>
        <p className="text-[15px] text-text-muted">Not there after a minute? Look in your spam folder.</p>
        <form action={action} className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <input type="hidden" name="email" value={state.email} />
          {next && <input type="hidden" name="next" value={next} />}
          <Button variant="secondary" disabled={pending}>
            {pending ? "Sending…" : "Send again"}
          </Button>
          <Button variant="quiet" name="intent" value="change" disabled={pending} className="px-0!">
            Use a different email
          </Button>
        </form>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <Field label="Email" error={state.status === "error" ? state.message : null}>
        {(p) => (
          <input
            {...p}
            // Remount with what they typed, so the form's reset after sending can't blank it.
            key={state.email ?? ""}
            defaultValue={state.email ?? ""}
            ref={emailRef}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
          />
        )}
      </Field>
      <Button disabled={pending} className="w-full sm:w-auto">
        {pending ? "Sending…" : "Send me a link"}
      </Button>
      <p className="text-[15px] text-text-muted">New here? The same link creates your account.</p>
    </form>
  );
}
