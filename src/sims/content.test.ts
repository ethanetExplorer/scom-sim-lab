import { describe, expect, it } from "vitest";
import { content as pi } from "./process-integration/content";
import { content as etch } from "./etch/content";
import { content as doping } from "./doping/content";
import { IMPLANT_ISSUES } from "./doping/issues";

describe("Phase 2 page content matches the slides", () => {
  it("3.8 names the 4 categories of process steps", () => {
    const all = pi.keyIdeas.join(" ").toLowerCase();
    for (const c of ["layering", "doping", "patterning", "heat treatment"]) expect(all).toContain(c);
    expect(all).not.toMatch(/four stages/);
  });
  it("3.6 does not call wet etch cheap (slides: high chemical and disposal cost)", () => {
    expect(etch.keyIdeas.join(" ")).not.toMatch(/cheap/i);
  });
  it("3.7 lists all 5 implant issues, including energy contamination", () => {
    expect(IMPLANT_ISSUES.map((i) => i[0])).toEqual(["Crystal damage", "Channeling", "Shadowing", "Wafer charging", "Energy contamination"]);
    expect(doping.keyIdeas.join(" ")).toMatch(/energy contamination/i);
  });
  it("try-this prompts are plain text (no HTML tags, they are not rendered as HTML)", () => {
    for (const c of [pi, etch, doping]) for (const t of c.tryThis) expect(t).not.toMatch(/<[a-z]/i);
  });
});
