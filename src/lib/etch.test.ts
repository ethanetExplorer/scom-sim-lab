import { describe, expect, it } from "vitest";
import { anisotropy, etchProfile, etchRate, selectivity, uniformity, ETCH_GEOM } from "./etch";

describe("etch metrics (slide formulas)", () => {
  it("etch rate = thickness / time", () => {
    expect(etchRate(5000, 2)).toBe(2500);
  });
  it("uniformity = (max - min) / (max + min) x 100%", () => {
    expect(uniformity(110, 90)).toBeCloseTo(10);
  });
  it("selectivity = ER(film) / ER(underlayer)", () => {
    expect(selectivity(600, 30)).toBe(20);
  });
  it("anisotropy = 1 - lateral / vertical", () => {
    expect(anisotropy(0, 1)).toBe(1);
    expect(anisotropy(1, 1)).toBe(0);
  });
  it("guards against a zero denominator", () => {
    expect(Number.isFinite(uniformity(0, 0))).toBe(true);
    expect(Number.isFinite(selectivity(10, 0))).toBe(false); // infinite selectivity is a real limit
    expect(Number.isNaN(anisotropy(1, 0))).toBe(false);
  });
});

describe("etchProfile", () => {
  const depth = 40;
  it("perfectly anisotropic etch has no undercut", () => {
    const p = etchProfile({ A: 1, S: 20, overEtch: 0.3, depth });
    expect(p.undercut).toBe(0);
    expect(p.bias).toBe(0);
  });
  it("isotropic etch undercuts by the etch depth", () => {
    const p = etchProfile({ A: 0, S: 20, overEtch: 0, depth });
    expect(p.undercut).toBeCloseTo(depth);
    expect(p.bias).toBeCloseTo(2 * depth);
  });
  it("over-etch digs into the underlayer by overEtch x depth / S", () => {
    const p = etchProfile({ A: 1, S: 10, overEtch: 0.5, depth });
    expect(p.underLoss).toBeCloseTo((0.5 * depth) / 10);
  });
  it("mask erosion never exceeds the mask thickness", () => {
    const p = etchProfile({ A: 1, S: 1, overEtch: 1, depth });
    expect(p.maskLoss).toBeLessThanOrEqual(ETCH_GEOM.maskT);
  });
  it("once the mask erodes away, the film under it starts thinning", () => {
    const kept = etchProfile({ A: 1, S: 50, overEtch: 1, depth });
    expect(kept.filmTopLoss).toBe(0);
    const lost = etchProfile({ A: 1, S: 4, overEtch: 1, depth }); // 80 units of etch vs 14 x 4 = 56 to clear the mask
    expect(lost.filmTopLoss).toBeCloseTo(2 * depth - ETCH_GEOM.maskT * 4);
  });
  it("film disappears completely when the etch eats through the mask and then the whole film", () => {
    const p = etchProfile({ A: 0.5, S: 1, overEtch: 1, depth });
    expect(p.filmTopLoss).toBe(depth);
    expect(p.film).toBe("");
  });
  it("paths contain no NaN at slider extremes", () => {
    for (const A of [0, 1]) for (const S of [1, 100]) for (const overEtch of [0, 1]) {
      const p = etchProfile({ A, S, overEtch, depth });
      expect(`${p.film}${p.mask}${p.under}`).not.toMatch(/NaN|Infinity/);
    }
  });
});
