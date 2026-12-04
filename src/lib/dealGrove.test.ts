import { describe, it, expect } from "vitest";
import { RATE_CONSTANTS, tau, thickness, timeFor, toMicron, growthCurve, regime } from "./dealGrove";

describe("Deal–Grove", () => {
  it("reproduces the slide example: dry 1100 °C, xi 0.5 µm, 5 h → 0.61 µm", () => {
    const { A, B } = RATE_CONSTANTS.dry[1100];
    expect(tau(0.5, A, B)).toBeCloseTo(10.93, 2);
    expect(thickness(5, 0.5, A, B)).toBeCloseTo(0.61, 2);
  });
  it("reproduces the slide question: wet 1000 °C, 1000 Å → 0.6 µm takes 1.613 h", () => {
    const { A, B } = RATE_CONSTANTS.wet[1000];
    const xi = toMicron(1000, "A");
    expect(xi).toBeCloseTo(0.1, 10);
    expect(tau(xi, A, B)).toBeCloseTo(0.114, 3);
    expect(timeFor(0.6, xi, A, B)).toBeCloseTo(1.613, 3);
  });
  it("grows nothing in zero time from bare silicon", () => {
    const { A, B } = RATE_CONSTANTS.wet[1100];
    expect(thickness(0, 0, A, B)).toBe(0);
  });
  it("refuses a target thinner than the initial oxide", () => {
    const { A, B } = RATE_CONSTANTS.dry[1000];
    expect(timeFor(0.3, 0.5, A, B)).toEqual({ error: "Target must be thicker than the initial oxide" });
  });
  it("converts nm to µm", () => {
    expect(toMicron(500, "nm")).toBe(0.5);
  });
  it("produces a NaN-free curve from bare silicon", () => {
    const { A, B } = RATE_CONSTANTS.dry[800];
    const pts = growthCurve(0, A, B, 10);
    expect(pts.length).toBe(101);
    expect(pts.every(([t, x]) => Number.isFinite(t) && Number.isFinite(x))).toBe(true);
  });
  it("labels thin oxide as linear and thick oxide as parabolic", () => {
    const { A, B } = RATE_CONSTANTS.dry[1100];
    expect(regime(0.005, A, B, 0)).toBe("linear");
    expect(regime(100, A, B, 0)).toBe("parabolic");
  });
  it("uses the slide tables verbatim", () => {
    expect(Object.keys(RATE_CONSTANTS.wet).map(Number).sort((a, b) => a - b)).toEqual([920, 1000, 1100, 1200]);
    expect(Object.keys(RATE_CONSTANTS.dry).map(Number).sort((a, b) => a - b)).toEqual([800, 920, 1000, 1100, 1200]);
    expect(RATE_CONSTANTS.wet[920]).toEqual({ A: 0.5, B: 0.203 });
    expect(RATE_CONSTANTS.dry[800]).toEqual({ A: 0.37, B: 0.0011 });
  });
  it("shows a visible linear stage: dry 1000 °C from bare Si is linear-dominated at 0.5 h", () => {
    const { A, B } = RATE_CONSTANTS.dry[1000];
    expect(regime(0.5, A, B, 0)).toBe("linear");
    expect(regime(10, A, B, 0)).not.toBe("linear");
  });
});
