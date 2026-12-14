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
