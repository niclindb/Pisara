import { describe, expect, it } from "vitest";
import { INBOX_LIMIT } from "./constants";
import { canStartExtra } from "./extra";

describe("canStartExtra", () => {
  it("allows one with room in the inbox and extras left", () => {
    expect(canStartExtra(0, 2)).toBe(true);
    expect(canStartExtra(INBOX_LIMIT - 1, 1)).toBe(true);
  });

  it("stops when the inbox is full", () => {
    expect(canStartExtra(INBOX_LIMIT, 2)).toBe(false);
  });

  it("stops when today's extras are used", () => {
    expect(canStartExtra(0, 0)).toBe(false);
  });
});
