import { DELIVERY_TIME_ZONE } from "@/lib/rules/constants";
import { daysBetween, localDate, type LocalDate } from "@/lib/rules/dates";
import { DAILY_GAMES, type DailyGame } from "./list";

// Everyone gets the same game on the same day, and it changes at midnight
// Eastern, the same clock as the 8am lesson. Day 0 of the rotation:
const FIRST_DAY: LocalDate = "2026-12-08";

/** The game for a calendar date (Eastern). Walks the list in order and wraps around. */
export function gameForDate(date: LocalDate, games: readonly DailyGame[] = DAILY_GAMES): DailyGame | undefined {
  if (games.length === 0) return undefined;
  const n = games.length;
  const i = ((daysBetween(FIRST_DAY, date) % n) + n) % n;
  return games[i];
}

/** Today's game at `now`. */
export function gameOfTheDay(now: Date, games: readonly DailyGame[] = DAILY_GAMES): DailyGame | undefined {
  return gameForDate(localDate(now, DELIVERY_TIME_ZONE), games);
}
