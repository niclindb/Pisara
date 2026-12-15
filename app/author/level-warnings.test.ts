import { describe, expect, it } from "vitest";
import { levelWarningSummary, levelWarnings } from "./level-warnings";

const l = (id: string, level: number, status: "draft" | "published" | "unpublished" = "published") => ({ id, level, status });

describe("levelWarnings", () => {
  it("flags a lesson below the last published lesson's level", () => {
    const w = levelWarnings([l("a", 1), l("b", 3), l("c", 2)]);
    expect([...w]).toEqual([["c", "Level goes back from Advanced to Intermediate here"]]);
  });

  it("ignores drafts and unpublished lessons as the level to compare with", () => {
    expect(levelWarnings([l("a", 1), l("b", 3, "draft"), l("c", 3, "unpublished"), l("d", 1)]).size).toBe(0);
  });

  it("warns on a draft that steps back, and keeps comparing with the last published one", () => {
    const w = levelWarnings([l("a", 2), l("b", 1, "draft"), l("c", 1)]);
    expect([...w.keys()]).toEqual(["b", "c"]);
  });

  it("says nothing for a path that only goes up or stays level", () => {
    expect(levelWarnings([l("a", 1), l("b", 1), l("c", 2), l("d", 3)]).size).toBe(0);
  });
});

describe("levelWarningSummary", () => {
  it("says nothing when no lesson steps back", () => {
    expect(levelWarningSummary([l("a", 1), l("b", 2)])).toBeNull();
  });

  it("names one lesson by its number", () => {
    expect(levelWarningSummary([l("a", 1), l("b", 3), l("c", 2)])).toBe("Lesson 3 steps down a level. Readers see stages go backwards.");
  });

  it("counts and lists several", () => {
    const path = [l("a", 2), l("b", 3), l("c", 2), l("d", 3), l("e", 2), l("f", 3), l("g", 2)];
    expect(levelWarningSummary(path)).toBe("3 lessons step down a level (3, 5 and 7). Readers see stages go backwards.");
  });
});
