import { describe, it, expect } from "vitest";
import { lithoLayers, LITHO_STEPS, FEATURE, WAFER_W } from "./litho";
import type { Layer } from "./materials";

const DEVELOP = LITHO_STEPS.findIndex((s) => s.key === "develop");
const STRIP = LITHO_STEPS.findIndex((s) => s.key === "strip");

function spans(layers: Layer[], material: string): [number, number][] {
  return layers
    .filter((l) => l.material === material && "x" in l && l.w > 0)
    .map((l): [number, number] => ("x" in l ? [l.x, l.x + l.w] : [0, 0]))
    .sort((a, b) => a[0] - b[0]);
}

describe("lithography model", () => {
  it("has the 10 steps from surface prep to strip/inspect", () => {
    expect(LITHO_STEPS.map((s) => s.key)).toEqual([
      "prep", "spin", "softbake", "align", "expose", "peb", "develop", "hardbake", "etch", "strip",
    ]);
  });
  it("has no resist before spin coating", () => {
    expect(spans(lithoLayers(0, { resist: "positive", mask: "dark" }), "resist")).toEqual([]);
  });
  it("positive resist + dark-field mask: resist removed only in the window", () => {
    const r = spans(lithoLayers(DEVELOP, { resist: "positive", mask: "dark" }), "resist");
    expect(r).toEqual([[0, FEATURE[0]], [FEATURE[1], WAFER_W]]);
  });
  it("negative resist + dark-field mask: resist kept only in the window", () => {
    const r = spans(lithoLayers(DEVELOP, { resist: "negative", mask: "dark" }), "resist");
    expect(r).toEqual([[FEATURE[0], FEATURE[1]]]);
  });
  it("positive resist + light-field mask: resist kept only under the chrome", () => {
    const r = spans(lithoLayers(DEVELOP, { resist: "positive", mask: "light" }), "resist");
    expect(r).toEqual([[FEATURE[0], FEATURE[1]]]);
  });
  it("after strip the resist is gone and the oxide keeps the resist's pattern", () => {
    const opts = { resist: "positive" as const, mask: "dark" as const };
    const L = lithoLayers(STRIP, opts);
    expect(spans(L, "resist")).toEqual([]);
    expect(spans(L, "sio2")).toEqual(spans(lithoLayers(DEVELOP, opts), "resist"));
  });
});
