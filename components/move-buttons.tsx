"use client";

// Reordering without dragging (WCAG 2.5.7): Move up / Move down for one step,
// and "Move to…" for a jump straight to a position. With a mouse the controls
// stay out of sight until the row is hovered or has focus (the row needs the
// `group/row` class); on touch screens they always show.

import { useEffect, useRef, useState, useTransition } from "react";
import { moveTo } from "@/app/author/move";

type Result = { ok: true } | { ok: false; problems: string[] };

export function MoveButtons({
  ids,
  index,
  label,
  reorder,
}: {
  ids: string[];
  index: number;
  /** What's being moved, for screen readers: "Move Stars up". */
  label: string;
  reorder: (ids: string[]) => Promise<unknown>;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // The control last used, focused again once the row lands in its new place.
  const lastUsed = useRef<HTMLButtonElement | HTMLSelectElement | null>(null);
  const up = useRef<HTMLButtonElement>(null);
  const down = useRef<HTMLButtonElement>(null);
  const select = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    const el = lastUsed.current;
    if (!el || document.activeElement === el) return;
    if (document.activeElement && document.activeElement !== document.body) return;
    // A moved button may now be disabled (at the top or bottom): fall back to the other one.
    (el.disabled ? (el === up.current ? down.current : up.current) : el)?.focus();
  }, [index]);

  if (ids.length < 2) return null;

  const move = (to: number, from: HTMLButtonElement | HTMLSelectElement | null) => {
    if (to === index) return;
    lastUsed.current = from;
    setError(null);
    start(async () => {
      try {
        const r = (await reorder(moveTo(ids, index, to))) as Result | undefined;
        if (r && !r.ok) setError(r.problems[0] ?? "That didn't move. Try again.");
      } catch {
        setError("That didn't move. Reload the page and try again.");
      }
    });
  };

  const btn =
    "inline-flex size-11 items-center justify-center rounded-full border border-border bg-page text-text transition-colors hover:border-text hover:bg-text hover:text-page disabled:pointer-events-none disabled:opacity-40";
  // Shown on touch, and on hover or focus with a mouse; always while moving or after a problem.
  const reveal =
    pending || error
      ? ""
      : "pointer-fine:opacity-0 pointer-fine:transition-opacity pointer-fine:group-hover/row:opacity-100 pointer-fine:group-focus-within/row:opacity-100";
  return (
    <span className={`inline-flex shrink-0 flex-wrap items-center gap-x-1 gap-y-1 ${reveal}`}>
      <button ref={up} type="button" className={btn} onClick={() => move(index - 1, up.current)} disabled={pending || index === 0} aria-label={`Move ${label} up`}>
        <Arrow up />
      </button>
      <button
        ref={down}
        type="button"
        className={btn}
        onClick={() => move(index + 1, down.current)}
        disabled={pending || index === ids.length - 1}
        aria-label={`Move ${label} down`}
      >
        <Arrow />
      </button>
      <select
        ref={select}
        value=""
        disabled={pending}
        aria-label={`Move ${label} to position`}
        onChange={(e) => move(Number(e.target.value), select.current)}
        className="ml-1 min-h-11 cursor-pointer rounded-full border border-border bg-page py-0 pr-3 pl-4 text-[15px] font-semibold text-text transition-colors hover:border-text disabled:opacity-40"
      >
        <option value="" disabled>
          Move to…
        </option>
        {ids.map((_, k) => (
          <option key={k} value={k} disabled={k === index}>
            {k + 1}
            {k === index ? " (here)" : k === 0 ? " (first)" : k === ids.length - 1 ? " (last)" : ""}
          </option>
        ))}
      </select>
      <span role="status" className={pending || error ? `basis-full text-[15px] ${error ? "text-danger" : "text-text-muted"}` : "sr-only"}>
        {pending ? "Moving…" : error}
      </span>
    </span>
  );
}

/** A drawn arrow, so it matches the line's stroke weight rather than a font's glyph. */
function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`size-4 ${up ? "" : "rotate-180"}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
    </svg>
  );
}
