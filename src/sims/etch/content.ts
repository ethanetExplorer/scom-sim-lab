import type { TopicContent } from "@/components/TopicLayout";

export const content: TopicContent = {
  keyIdeas: [
    "<b>Etch</b> removes the film wherever the mask doesn't protect it.",
    "<b>Anisotropy</b> = 1 − lateral ER / vertical ER. Isotropic: L = 1. Perfectly anisotropic: L = 0.",
    "<b>Wet</b>: simple and very selective, but isotropic (undercuts). <b>Dry</b>: anisotropic, but poorer selectivity.",
    "ER = thickness / time. Uniformity = (Max − Min)/(Max + Min) × 100%. Selectivity = ER(film) / ER(other).",
    "<b>RIE</b> = chemical radicals + directional ions. <b>CMP</b> planarises; watch for dishing, erosion, scratches.",
  ],
  tryThis: [
    "Choose Wet, then slide anisotropy to 1. How does the undercut change, and why is that impossible for a real wet etch?",
    "Choose RIE and push over-etch to 100%. What happens to the underlayer? Now raise selectivity: what fixes it?",
    "A wafer etches at 1100 Å/min at the edge and 900 Å/min at the centre. Work out the uniformity before checking with the calculator.",
  ],
  checks: [
    {
      q: "Lateral ER = 20 Å/min, vertical ER = 100 Å/min. Degree of anisotropy?",
      options: ["0.2", "0.8", "5", "1.2"],
      answer: 1,
      why: "A = 1 − 20/100 = 0.8, so the etch is anisotropic (0 < L < 1) with a little undercut.",
    },
    {
      q: "Why is high selectivity important during over-etch?",
      options: ["It makes the etch faster", "It stops the underlayer and mask being eaten while the last of the film clears", "It makes the etch isotropic", "It improves resist adhesion"],
      answer: 1,
      why: "Over-etch exposes the underlayer. With high selectivity, the film keeps etching but the underlayer barely does.",
    },
    {
      q: "Which is a disadvantage of dry (plasma) etch compared with wet etch?",
      options: ["Isotropic undercut", "Poor for small geometries", "Lower selectivity and possible ion damage", "Large volumes of chemical waste"],
      answer: 2,
      why: "Dry etch gives anisotropic profiles for small features, but ion bombardment lowers selectivity and can damage the wafer and charge the oxide.",
    },
  ],
};
