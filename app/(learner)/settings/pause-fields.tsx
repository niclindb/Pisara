"use client";

// How long to pause (D6): a week, two weeks, a month, or a date of their own,
// with the day lessons start again spelled out. Sends `pausedUntil`, the last
// day with no lessons.

import { useState } from "react";
import { addDays, daysBetween, formatDate, type LocalDate } from "@/lib/rules/dates";
import { MAX_PAUSE_DAYS } from "@/lib/rules/settings";

const PRESETS = [
  { id: "1w", label: "1 week", days: 7 },
  { id: "2w", label: "2 weeks", days: 14 },
  { id: "1m", label: "A month", days: 30 },
] as const;

const pill =
  "flex min-h-11 items-center rounded-full border border-border px-4 text-[15px] font-semibold text-text-muted transition-colors peer-[:hover:not(:checked)]:border-text peer-[:hover:not(:checked)]:text-text peer-checked:border-text peer-checked:bg-text peer-checked:text-page peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring";

const inputClass =
  "mt-1.5 block min-h-12 w-full max-w-xs rounded-[10px] border border-border bg-page px-4 py-2.5 text-text transition-colors hover:border-text focus:border-text";

export function PauseFields({ today }: { today: LocalDate }) {
  const [choice, setChoice] = useState<string>(PRESETS[0].id);
  const [date, setDate] = useState("");
  const preset = PRESETS.find((p) => p.id === choice);
  // The last day with no lessons.
  const until = preset ? addDays(today, preset.days - 1) : /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null;
  const valid = until !== null && daysBetween(today, until) >= 0 && daysBetween(today, until) <= MAX_PAUSE_DAYS;
  const year = Number(today.slice(0, 4));

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="font-semibold">How long</legend>
        <div className="mt-2 flex flex-wrap gap-1">
          {[...PRESETS, { id: "date", label: "Until a date" }].map((p) => (
            <label key={p.id} className="relative">
              <input
                type="radio"
                name="pauseFor"
                value={p.id}
                checked={choice === p.id}
                onChange={() => setChoice(p.id)}
                className="peer absolute inset-0 cursor-pointer opacity-0"
              />
              <span className={pill}>{p.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {preset ? (
        <input type="hidden" name="pausedUntil" value={until ?? ""} />
      ) : (
        <label className="block">
          <span className="font-semibold">Last day with no lessons</span>
          <input
            type="date"
            name="pausedUntil"
            min={today}
            max={addDays(today, MAX_PAUSE_DAYS)}
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass}
          />
        </label>
      )}
      <p aria-live="polite" className="text-text-muted">
        {valid && until ? `Lessons start again on ${formatDate(addDays(until, 1), year)}.` : ""}
      </p>
    </div>
  );
}
