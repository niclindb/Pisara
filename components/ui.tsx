// Small building blocks shared by every page, styled with the design scheme.

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

// Buttons are pills. The accent (primary) is for the one main action on a
// screen; everything else is ink.
const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";
const variants = {
  primary: "bg-bright text-bright-text hover:bg-text hover:text-page",
  secondary: "border border-text bg-page text-text hover:bg-text hover:text-page",
  quiet: "px-0! text-primary underline underline-offset-4 hover:no-underline hover:text-accent",
  danger: "border border-danger bg-surface text-danger hover:bg-danger-bg",
  bright: "bg-bright text-bright-text hover:opacity-90",
} as const;
export type ButtonVariant = keyof typeof variants;

export function Button({ variant = "primary", className = "", ...props }: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return <button {...props} className={`${base} ${variants[variant]} ${className}`} />;
}

export function LinkButton({ variant = "primary", className = "", ...props }: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link {...props} className={`${base} ${variants[variant]} ${className}`} />;
}

export function Card({ className = "", ...props }: ComponentProps<"section">) {
  return <section {...props} className={`rounded-card border border-hairline bg-surface p-5 sm:p-6 ${className}`} />;
}

/** The page's h1, light and large. `note` is a quiet line under it (never a label above it). */
export function PageTitle({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <header className="mb-8">
      <h1 className="text-[34px] font-light leading-[1.08] tracking-[-0.02em] sm:text-[42px]">{children}</h1>
      {note && <p className="mt-2 text-text-muted">{note}</p>}
    </header>
  );
}

const inputClass =
  "mt-1.5 block min-h-12 w-full rounded-[10px] border border-border bg-page px-4 py-2.5 text-text placeholder:text-text-muted transition-colors hover:border-text focus:border-text aria-[invalid=true]:border-danger";

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string | null;
  children: (props: { className: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <label className="block">
      <span className="font-semibold">{label}</span>
      {hint && (
        <span id={`${id}-hint`} className="block text-[15px] text-text-muted">
          {hint}
        </span>
      )}
      {children({ className: inputClass, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {error && (
        <span id={`${id}-error`} className="mt-1 block text-[15px] text-danger">
          {error}
        </span>
      )}
    </label>
  );
}

export function ErrorList({ problems }: { problems: string[] }) {
  if (!problems.length) return null;
  return (
    <div role="alert" className="rounded-card-sm border border-danger bg-danger-bg p-4 text-danger">
      {problems.length === 1 ? (
        <p>{problems[0]}</p>
      ) : (
        <>
          <p className="font-medium">Fix these first:</p>
          <ul className="mt-1 list-disc pl-5">
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/**
 * The logo, linking home. The river-stone logo is drawn as a mask filled with
 * the ink color, so it follows light and dark mode with one file.
 */
export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center py-1">
      <span className="sr-only">Pisara home</span>
      <span
        aria-hidden
        className="block h-[27px] w-[101px] bg-text [mask:url(/brand/pisara-logo-horizontal-navy.svg)_center/contain_no-repeat]"
      />
    </Link>
  );
}

export function StatusBadge({ status }: { status: "draft" | "published" | "unpublished" }) {
  const styles = {
    draft: "border border-border text-text-muted",
    published: "bg-success-bg text-success",
    unpublished: "bg-danger-bg text-danger",
  };
  const label = { draft: "Draft", published: "Published", unpublished: "Unpublished" };
  return <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${styles[status]}`}>{label[status]}</span>;
}
