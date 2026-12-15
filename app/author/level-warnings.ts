// A warning for authors when a topic's path steps back a level (display only).

import type { LessonRow } from "@/lib/jobs/author";
import { levelName } from "@/lib/rules/levels";

/**
 * A lesson whose level is lower than the last published lesson before it: the
 * path steps back a level there, which is usually a mistake in the order.
 */
export function levelWarnings(lessons: Pick<LessonRow, "id" | "level" | "status">[]): Map<string, string> {
  const out = new Map<string, string>();
  let lastPublished: number | null = null;
  for (const l of lessons) {
    if (lastPublished !== null && l.level < lastPublished) {
      out.set(l.id, `Level goes back from ${levelName(lastPublished)} to ${levelName(l.level)} here`);
    }
    if (l.status === "published") lastPublished = l.level;
  }
  return out;
}

/**
 * One sentence for the top of the path when any lesson steps back a level,
 * naming the lessons by their number: "3 lessons step down a level (10, 12
 * and 14). Readers see stages go backwards."
 */
export function levelWarningSummary(lessons: Pick<LessonRow, "id" | "level" | "status">[]): string | null {
  const warnings = levelWarnings(lessons);
  if (!warnings.size) return null;
  const numbers = lessons.flatMap((l, i) => (warnings.has(l.id) ? [String(i + 1)] : []));
  const list = numbers.length === 1 ? numbers[0]! : `${numbers.slice(0, -1).join(", ")} and ${numbers.at(-1)}`;
  return numbers.length === 1
    ? `Lesson ${list} steps down a level. Readers see stages go backwards.`
    : `${numbers.length} lessons step down a level (${list}). Readers see stages go backwards.`;
}
