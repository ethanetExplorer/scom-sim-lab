import type { TopicContent } from "@/components/TopicLayout";

export const content: TopicContent = {
  keyIdeas: [
    "<b>CVD</b>: precursor gases react <b>on</b> a heated surface to form a solid film (a chemical, not physical, process).",
    "Stages: delivery → transport → adsorption → surface reaction → by-product desorption.",
    "Energy from heat, plasma, or both. Rate is <b>transport-limited</b> or <b>reaction-rate-limited</b>.",
    "<b>APCVD</b>: fast, poor coverage. <b>LPCVD</b>: excellent coverage, hot. <b>PECVD</b>: low temperature, OK over Al.",
    "<b>Epitaxy</b>: single crystal on single crystal (homo/hetero). Used for buried layers, latch-up reduction, bandgap engineering.",
  ],
  tryThis: [
    "Play the molecule journey. At which stage does the H₂ leave, and why must it leave?",
    "Compare the trench coverage for all three reactors. Why does lowering pressure improve coverage? (Think mean free path.)",
    "Do all four 'Pick the technique' scenarios without looking at the comparison table.",
  ],
  checks: [
    {
      q: "Why can't LPCVD be used to deposit passivation over aluminium?",
      options: ["LPCVD can't deposit nitride", "Its 600–700 °C process is too hot: Al melts at 660 °C", "It needs atmospheric pressure", "It causes spiking"],
      answer: 1,
      why: "PECVD supplies part of the energy by plasma, so it runs at 250–350 °C, safe over Al.",
    },
    {
      q: "LPCVD has better step coverage than APCVD mainly because…",
      options: ["It is hotter", "The lower pressure gives a longer mean free path", "It uses plasma", "It uses liquid precursors"],
      answer: 1,
      why: "At low pressure, molecules travel further between collisions and reach all surfaces more evenly.",
    },
    {
      q: "Growing epitaxial SiGe on a Si wafer is an example of…",
      options: ["Homoepitaxy", "Heteroepitaxy", "Sputtering", "Oxidation"],
      answer: 1,
      why: "Heteroepitaxy is a different material on the substrate, which strains the lattice.",
    },
    {
      q: "Which is the main disadvantage of PECVD?",
      options: ["Very high temperature", "Poor step coverage", "Particulate contamination", "Cannot deposit nitride"],
      answer: 2,
      why: "The plasma can generate particles. Its temperature is low and coverage is good.",
    },
  ],
};
