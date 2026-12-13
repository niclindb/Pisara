import { describe, expect, it } from "vitest";
import { DAILY_GAMES } from "./list";
import { gameForDate, gameOfTheDay } from "./pick";

describe("game of the day", () => {
  it("starts the rotation on the first day and moves one game a day", () => {
    expect(gameForDate("2026-12-08")?.id).toBe(DAILY_GAMES[0]!.id);
    expect(gameForDate("2026-12-09")?.id).toBe(DAILY_GAMES[1]!.id);
  });

  it("wraps around after the last game, and handles dates before the start", () => {
    const n = DAILY_GAMES.length;
    const start = new Date(Date.UTC(2026, 11, 8));
    const after = new Date(start.getTime() + n * 86_400_000).toISOString().slice(0, 10);
    expect(gameForDate(after)?.id).toBe(DAILY_GAMES[0]!.id);
    expect(gameForDate("2026-12-07")?.id).toBe(DAILY_GAMES[n - 1]!.id);
  });

  it("changes at midnight Eastern, not UTC", () => {
    // 03:00 UTC on Dec 9 is still Dec 8 in New York.
    expect(gameOfTheDay(new Date("2026-12-09T03:00:00Z"))?.id).toBe(DAILY_GAMES[0]!.id);
    expect(gameOfTheDay(new Date("2026-12-09T05:30:00Z"))?.id).toBe(DAILY_GAMES[1]!.id);
  });

  it("returns nothing for an empty list", () => {
    expect(gameForDate("2026-12-08", [])).toBeUndefined();
  });

  it("has unique ids and https links", () => {
    const ids = DAILY_GAMES.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const g of DAILY_GAMES) expect(g.url).toMatch(/^https:\/\//);
  });

  it("never puts the same category on two days in a row", () => {
    for (let i = 0; i < DAILY_GAMES.length; i++) {
      const next = DAILY_GAMES[(i + 1) % DAILY_GAMES.length]!;
      expect(next.category, `${DAILY_GAMES[i]!.id} → ${next.id}`).not.toBe(DAILY_GAMES[i]!.category);
    }
  });
});
