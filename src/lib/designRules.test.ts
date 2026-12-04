import { describe, it, expect } from "vitest";
import { RULES, checkLayout } from "./designRules";

describe("design-rule checker", () => {
  it("finds nothing wrong with a perfectly aligned, correctly etched layout", () => {
    expect(checkLayout({ misalignX: 0, misalignY: 0, overEtch: 0 })).toEqual([]);
  });
  it("flags an extension violation (S/D short) when poly shifts past its extension", () => {
    const v = checkLayout({ misalignX: 0, misalignY: RULES.polyExtension + 0.5, overEtch: 0 });
    expect(v.some((x) => x.rule === "extension" && x.effect === "short")).toBe(true);
  });
  it("flags an enclosure violation (high resistance) when the contact moves more than 1 µm", () => {
    const v = checkLayout({ misalignX: 1.2, misalignY: 0, overEtch: 0 });
    expect(v.some((x) => x.rule === "enclosure" && x.effect === "high-R")).toBe(true);
  });
  it("flags a width violation (open) when over-etch eats through a 2 µm line", () => {
    const v = checkLayout({ misalignX: 0, misalignY: 0, overEtch: 1.1 });
    expect(v.some((x) => x.rule === "width" && x.effect === "open")).toBe(true);
  });
  it("uses the slide contact values: 2×2 µm contact with 1 µm enclosure", () => {
    expect(RULES.contactSize).toBe(2);
    expect(RULES.contactEnclosure).toBe(1);
  });
  it("reports an open when under-etch means the contact hole never opens", () => {
    const v = checkLayout({ misalignX: 0, misalignY: 0, overEtch: -1.1 });
    expect(v.some((x) => x.rule === "width" && x.effect === "open" && x.msg.includes("Contact"))).toBe(true);
  });
});
