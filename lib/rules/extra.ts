// Whether a learner can start an extra lesson right now (B7), for the pages
// that offer Start. The job in lib/jobs/extra.ts enforces the same rule.

import { INBOX_LIMIT } from "./constants";

/** Room for one more: the inbox isn't full and today's extra lessons aren't used up. */
export function canStartExtra(waitingCount: number, extrasLeftToday: number): boolean {
  return waitingCount < INBOX_LIMIT && extrasLeftToday > 0;
}
