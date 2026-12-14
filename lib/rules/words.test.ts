import { describe, expect, it } from "vitest";
import { plural, sameWords } from "./words";

describe("plural", () => {
  it("uses the single form only for one", () => {
    expect(plural(1, "lesson")).toBe("1 lesson");
    expect(plural(0, "lesson")).toBe("0 lessons");
    expect(plural(3, "lesson")).toBe("3 lessons");
  });

  it("takes an irregular plural", () => {
    expect(plural(2, "quiz", "quizzes")).toBe("2 quizzes");
  });
});

describe("sameWords", () => {
  it("ignores case, spacing, punctuation and Markdown", () => {
    expect(sameWords("Know a star's life.", "  know a **star’s** life")).toBe(true);
  });

  it("tells different texts apart", () => {
    expect(sameWords("Know a star's life", "Know a star's life and death")).toBe(false);
  });

  it("never matches empty text", () => {
    expect(sameWords("", "")).toBe(false);
    expect(sameWords(null, "")).toBe(false);
  });
});
