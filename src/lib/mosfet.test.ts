import { describe, it, expect } from "vitest";
import { mosState, VT } from "./mosfet";

describe("mosState", () => {
  it("enhancement NMOS is off at 0 V and on at +3 V", () => {
    expect(mosState({ type: "nmos", mode: "enhancement", vgs: 0 }).on).toBe(false);
    expect(mosState({ type: "nmos", mode: "enhancement", vgs: 3 }).on).toBe(true);
  });
  it("enhancement PMOS is off at 0 V and on at −3 V", () => {
    expect(mosState({ type: "pmos", mode: "enhancement", vgs: 0 }).on).toBe(false);
    expect(mosState({ type: "pmos", mode: "enhancement", vgs: -3 }).on).toBe(true);
  });
  it("depletion NMOS is already on at 0 V and turns off below its negative threshold", () => {
    expect(mosState({ type: "nmos", mode: "depletion", vgs: 0 }).on).toBe(true);
    expect(mosState({ type: "nmos", mode: "depletion", vgs: -3 }).on).toBe(false);
  });
  it("uses illustrative thresholds of ±1 V", () => {
    expect(VT({ type: "nmos", mode: "enhancement" })).toBe(1);
    expect(VT({ type: "pmos", mode: "enhancement" })).toBe(-1);
    expect(VT({ type: "nmos", mode: "depletion" })).toBe(-1);
    expect(VT({ type: "pmos", mode: "depletion" })).toBe(1);
  });
  it("keeps channel strength within 0..1 across the slider range", () => {
    for (const type of ["nmos", "pmos"] as const)
      for (const mode of ["enhancement", "depletion"] as const)
        for (let v = -5; v <= 5; v += 0.25) {
          const s = mosState({ type, mode, vgs: v }).channelStrength;
          expect(s).toBeGreaterThanOrEqual(0);
          expect(s).toBeLessThanOrEqual(1);
        }
  });
});
