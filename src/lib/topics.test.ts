import { describe, it, expect } from "vitest";
import { TOPICS } from "./topics";

describe("TOPICS", () => {
  it("lists the 10 course topics in order", () => {
    expect(TOPICS.map((t) => t.code)).toEqual(["1a", "1b", "3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8"]);
  });
  it("has unique slugs", () => {
    expect(new Set(TOPICS.map((t) => t.slug)).size).toBe(TOPICS.length);
  });
  it("tags 1a–3.5 as Test and 3.6–3.8 as Final Test", () => {
    expect(TOPICS.slice(0, 7).every((t) => t.exam === "Test")).toBe(true);
    expect(TOPICS.slice(7).every((t) => t.exam === "Final Test")).toBe(true);
  });
});
