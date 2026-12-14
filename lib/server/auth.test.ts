import { describe, expect, it } from "vitest";
import { afterSignIn, normalizeEmail } from "./auth";
import { safeNext, signInFor, signUpFor, topicFromNext } from "./paths";

describe("sign-in helpers", () => {
  it("tidies and checks email addresses", () => {
    expect(normalizeEmail("  Nick@Example.COM ")).toBe("nick@example.com");
    expect(normalizeEmail("nick@example")).toBeNull();
    expect(normalizeEmail("not an email")).toBeNull();
  });

  it("sends new learners to onboarding and everyone else Home", () => {
    const user = { id: "u", email: "a@b.co", role: "learner" as const, onboarded: false };
    expect(afterSignIn(null, null)).toBe("/sign-in/expired");
    expect(afterSignIn(user, "/settings")).toBe("/onboarding");
    expect(afterSignIn({ ...user, onboarded: true }, null)).toBe("/home");
    expect(afterSignIn({ ...user, onboarded: true }, "/settings")).toBe("/settings");
    expect(afterSignIn({ ...user, role: "author" }, null)).toBe("/author");
  });

  it("starts a new learner who signed up from a topic with that topic", () => {
    const topic = "5f95bd5b-a4ea-4509-8338-d57d8dafe30a";
    const user = { id: "u", email: "a@b.co", role: "learner" as const, onboarded: false };
    expect(signUpFor(topic)).toBe(`/sign-in?start=1&next=%2Fexplore%2F${topic}`);
    expect(topicFromNext(`/explore/${topic}`)).toBe(topic);
    expect(topicFromNext(`/explore/${topic}/preview`)).toBe(topic);
    expect(topicFromNext("/explore/not-a-topic")).toBeNull();
    expect(topicFromNext(`//evil.com/explore/${topic}`)).toBeNull();
    expect(afterSignIn(user, `/explore/${topic}`)).toBe(`/onboarding?topic=${topic}`);
    expect(afterSignIn({ ...user, onboarded: true }, `/explore/${topic}`)).toBe(`/explore/${topic}`);
  });

  it("only follows same-site paths after sign-in", () => {
    expect(safeNext("/lessons/1")).toBe("/lessons/1");
    expect(safeNext("//evil.com")).toBeNull();
    expect(safeNext("https://evil.com")).toBeNull();
    expect(safeNext("/\\evil.com")).toBeNull();
    expect(safeNext(null)).toBeNull();
  });

  it("builds a sign-in address that comes back to the page", () => {
    expect(signInFor("/author/topics/abc")).toBe("/sign-in?next=%2Fauthor%2Ftopics%2Fabc");
    expect(signInFor("https://evil.example")).toBe("/sign-in");
    expect(signInFor(null)).toBe("/sign-in");
  });
});
