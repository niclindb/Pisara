// Checks for onboarding and topic settings (A2, A4, A5, A10).

export interface TopicChoice {
  topicId: string;
  /** 0 = Off, or one of INTEREST_LEVELS. Turning a topic on starts it at Regularly (3). */
  interest: number;
}

export interface OnboardingInput {
  topics: TopicChoice[];
  timeZone: string;
  /** 0 = Sunday … 6 = Saturday. Left out keeps Sunday. */
  weeklyRecapDay?: number;
  displayName?: string | null;
}

/**
 * How often a topic comes up, as three named levels (decided Dec 13, 2026).
 * The value is the topic's weight when the daily lesson is picked, so Often
 * comes up five times as often as Now and then.
 */
export const INTEREST_LEVELS = [
  { value: 1, label: "Now and then" },
  { value: 3, label: "Regularly" },
  { value: 5, label: "Often" },
] as const;

export const DEFAULT_INTEREST = 3;

/** "Regularly" for 3. Off for 0. */
export function interestLabel(interest: number): string {
  return INTEREST_LEVELS.find((l) => l.value === interest)?.label ?? "Off";
}

export const INTEREST_PROBLEM = "Pick Off, Now and then, Regularly or Often.";
export const DISPLAY_NAME_MAX = 50;

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return timeZone.length > 0;
  } catch {
    return false;
  }
}

export function isValidInterest(interest: number): boolean {
  return interest === 0 || INTEREST_LEVELS.some((l) => l.value === interest);
}

/** A display name, trimmed, or null when blank. Throws nothing; check with displayNameProblem. */
export function cleanDisplayName(name: string | null | undefined): string | null {
  const trimmed = (name ?? "").trim().replace(/\s+/g, " ");
  return trimmed.length ? trimmed : null;
}

export function displayNameProblem(name: string | null | undefined): string | null {
  const clean = cleanDisplayName(name);
  return clean && [...clean].length > DISPLAY_NAME_MAX ? `Keep your name to ${DISPLAY_NAME_MAX} characters.` : null;
}

/** What stops onboarding from finishing, as messages. `pickable` is the set of topics learners can turn on. */
export function onboardingProblems(input: OnboardingInput, pickable: ReadonlySet<string>): string[] {
  const out: string[] = [];
  const ids = input.topics.map((t) => t.topicId);
  if (new Set(ids).size !== ids.length) out.push("A topic is listed twice.");
  if (input.topics.some((t) => !isValidInterest(t.interest))) out.push(INTEREST_PROBLEM);
  if (input.topics.some((t) => t.interest > 0 && !pickable.has(t.topicId))) out.push("That topic isn't available yet.");
  if (!input.topics.some((t) => t.interest > 0)) out.push("Turn on at least one topic.");
  if (!isValidTimeZone(input.timeZone)) out.push("Pick your time zone.");
  if (input.weeklyRecapDay !== undefined && !(Number.isInteger(input.weeklyRecapDay) && input.weeklyRecapDay >= 0 && input.weeklyRecapDay <= 6)) {
    out.push("Pick a day for your weekly recap.");
  }
  const name = displayNameProblem(input.displayName);
  if (name) out.push(name);
  return out;
}
