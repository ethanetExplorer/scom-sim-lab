import { describe, expect, it } from "vitest";
import { PMOS_STEPS } from "./pmosFlow";

const idx = (re: RegExp) => PMOS_STEPS.findIndex((s) => re.test(s.title));

describe("PMOS poly-gate flow (slide 3.8)", () => {
  it("has the slide's 29 steps, starting with initialisation", () => {
    expect(PMOS_STEPS).toHaveLength(29);
    expect(PMOS_STEPS[0].title).toMatch(/Initialisation/);
    expect(PMOS_STEPS[28].title).toMatch(/Pad etch/i);
  });
  it("keeps the slide order of the key steps", () => {
    const order = [/Pad .*oxidation/i, /nitride.*LPCVD/i, /Channel.?stop/i, /Field oxidation/i, /Gate oxidation/i, /Poly.*LPCVD/i, /Source.*drain/i, /BPSG/i, /Reflow/i, /Al.*sputter/i, /Alloy/i, /Passivation/i];
    const at = order.map(idx);
    at.forEach((i) => expect(i).toBeGreaterThanOrEqual(0));
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });
  it("captions carry the slide numbers for the critical steps", () => {
    expect(PMOS_STEPS[idx(/Gate oxidation/i)].caption).toMatch(/200–600 Å/);
    expect(PMOS_STEPS[idx(/Channel.?stop/i)].caption).toMatch(/40–80 keV/);
    expect(PMOS_STEPS[idx(/Alloy/i)].caption).toMatch(/375–500 °C/);
  });
  it("every step draws a substrate and valid geometry", () => {
    for (const s of PMOS_STEPS) {
      expect(s.layers.length).toBeGreaterThan(0);
      const geo = JSON.stringify(s.layers);
      expect(geo).not.toMatch(/NaN|Infinity|undefined/);
    }
  });
  it("resist is removed as part of the poly etch and the contact etch (slides 29, 37)", () => {
    const hasResist = (i: number) => PMOS_STEPS[i].layers.some((l) => l.id === "resist");
    expect(hasResist(idx(/Poly etch/i))).toBe(false);
    expect(hasResist(idx(/Contact etch/i))).toBe(false);
    expect(PMOS_STEPS[idx(/Poly etch/i)].caption).toMatch(/resist.*removed/i);
  });
  it("gate poly only exists after the poly etch, and metal only after Al sputter", () => {
    const has = (i: number, id: string) => PMOS_STEPS[i].layers.some((l) => l.id === id);
    expect(has(idx(/Poly etch/i) - 1, "gate")).toBe(false);
    expect(has(idx(/Poly etch/i), "gate")).toBe(true);
    expect(has(idx(/Al.*sputter/i) - 1, "al")).toBe(false);
    expect(has(idx(/Al.*sputter/i), "al")).toBe(true);
  });
});
