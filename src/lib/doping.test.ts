import { describe, expect, it } from "vitest";
import { diffusionProfile, implantProfile, junctionDepth, projectedRange, totalDose } from "./doping";

const peakDepth = (p: [number, number][]) => p.reduce((best, pt) => (pt[1] > best[1] ? pt : best))[0];

describe("implantProfile", () => {
  it("peak depth (projected range) increases with energy", () => {
    const lo = peakDepth(implantProfile({ energyKeV: 20, dose: 1e14 }));
    const hi = peakDepth(implantProfile({ energyKeV: 150, dose: 1e14 }));
    expect(hi).toBeGreaterThan(lo);
    expect(projectedRange(150)).toBeGreaterThan(projectedRange(20));
  });
  it("area under the profile equals the dose (so it scales with dose)", () => {
    const a = totalDose(implantProfile({ energyKeV: 80, dose: 1e14 }));
    const b = totalDose(implantProfile({ energyKeV: 80, dose: 5e14 }));
    expect(a / 1e14).toBeCloseTo(1, 2);
    expect(b / a).toBeCloseTo(5, 3);
  });
  it("channeling adds a deep tail beyond the Gaussian", () => {
    const xDeep = projectedRange(80) * 3;
    const conc = (p: [number, number][]) => p.reduce((b, pt) => (Math.abs(pt[0] - xDeep) < Math.abs(b[0] - xDeep) ? pt : b))[1];
    expect(conc(implantProfile({ energyKeV: 80, dose: 1e14, channeling: true }))).toBeGreaterThan(
      10 * conc(implantProfile({ energyKeV: 80, dose: 1e14 })),
    );
  });
});

describe("diffusionProfile", () => {
  it("pre-deposition keeps the surface concentration at Cs", () => {
    const p = diffusionProfile({ phase: "predep", Dt: 0.01, Cs: 1e20 });
    expect(p[0][1]).toBeCloseTo(1e20, -15);
  });
  it("drive-in conserves the dose while the junction gets deeper", () => {
    const short = diffusionProfile({ phase: "drivein", Dt: 0.05, Q: 1e15 });
    const long = diffusionProfile({ phase: "drivein", Dt: 0.5, Q: 1e15 });
    expect(totalDose(short) / 1e15).toBeCloseTo(1, 2);
    expect(totalDose(long) / 1e15).toBeCloseTo(1, 2);
    expect(junctionDepth(long, 1e16)).toBeGreaterThan(junctionDepth(short, 1e16));
  });
  it("drive-in lowers the surface concentration", () => {
    const short = diffusionProfile({ phase: "drivein", Dt: 0.05, Q: 1e15 });
    const long = diffusionProfile({ phase: "drivein", Dt: 0.5, Q: 1e15 });
    expect(long[0][1]).toBeLessThan(short[0][1]);
  });
  it("junction depth is where the dopant falls to the background", () => {
    const p = diffusionProfile({ phase: "predep", Dt: 0.01, Cs: 1e20 });
    const xj = junctionDepth(p, 1e16);
    expect(xj).toBeGreaterThan(0);
    const at = p.find((pt) => pt[0] >= xj)!;
    expect(at[1]).toBeLessThan(1.2e16);
  });
});
