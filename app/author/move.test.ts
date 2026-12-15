import { describe, expect, it } from "vitest";
import { moveTo } from "./move";

const ids = ["a", "b", "c", "d", "e"];

describe("moveTo", () => {
  it("moves one step up or down", () => {
    expect(moveTo(ids, 2, 1)).toEqual(["a", "c", "b", "d", "e"]);
    expect(moveTo(ids, 2, 3)).toEqual(["a", "b", "d", "c", "e"]);
  });

  it("moves straight to a far position", () => {
    expect(moveTo(ids, 4, 0)).toEqual(["e", "a", "b", "c", "d"]);
    expect(moveTo(ids, 0, 4)).toEqual(["b", "c", "d", "e", "a"]);
    expect(moveTo(ids, 1, 3)).toEqual(["a", "c", "d", "b", "e"]);
  });

  it("leaves the order alone for the same place, and clamps past the ends", () => {
    expect(moveTo(ids, 2, 2)).toEqual(ids);
    expect(moveTo(ids, 1, 99)).toEqual(["a", "c", "d", "e", "b"]);
    expect(moveTo(ids, 3, -5)).toEqual(["d", "a", "b", "c", "e"]);
    expect(moveTo(ids, 9, 0)).toEqual(ids);
  });

  it("doesn't change the list it was given", () => {
    const copy = [...ids];
    moveTo(copy, 0, 4);
    expect(copy).toEqual(ids);
  });
});
