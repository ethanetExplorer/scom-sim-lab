import { describe, expect, it } from "vitest";
import { TABS, TEST_TAB, tabFromHash } from "./tabs";
import { TOPICS } from "./topics";

describe("topic tabs (one thing at a time)", () => {
  it("every topic has 2–4 content tabs with unique ids and short labels", () => {
    for (const t of TOPICS) {
      const tabs = TABS[t.slug];
      expect(tabs, t.slug).toBeDefined();
      expect(tabs.length).toBeGreaterThanOrEqual(2);
      expect(tabs.length).toBeLessThanOrEqual(4);
      expect(new Set(tabs.map((x) => x.id)).size).toBe(tabs.length);
      for (const x of tabs) {
        expect(x.label.length).toBeLessThanOrEqual(16);
        expect(x.id).not.toBe(TEST_TAB.id);
      }
    }
  });
  it("tabFromHash picks a valid tab, else the first one", () => {
    const ids = ["diffusion", "implant", TEST_TAB.id];
    expect(tabFromHash("#implant", ids)).toBe("implant");
    expect(tabFromHash(`#${TEST_TAB.id}`, ids)).toBe(TEST_TAB.id);
    expect(tabFromHash("#nope", ids)).toBe("diffusion");
    expect(tabFromHash("", ids)).toBe("diffusion");
  });
});
