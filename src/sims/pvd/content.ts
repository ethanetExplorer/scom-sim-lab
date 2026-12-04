import type { TopicContent } from "@/components/TopicLayout";

export const content: TopicContent = {
  keyIdeas: [
    "<b>PVD</b>: solid → vapour → transported → deposited. Mainly for metal interconnects, metal gates and plugs.",
    "<b>Evaporation</b> (thermal / e-beam) heats the source in vacuum. <b>Sputtering</b> (DC / RF magnetron) knocks atoms off a target with Ar⁺ ions.",
    "Sputtering is preferred: better step coverage, and it can deposit alloys and dielectrics.",
    "Pure Al problems: <b>spiking</b> (Si diffusion) and <b>electromigration</b> (high current density).",
    "Fixes: Al alloys, <b>W plugs</b>, then <b>Cu</b> with barrier layers and the <b>dual-damascene</b> process.",
  ],
  tryThis: [
    "In sputtering, drop the pressure to 'very low'. What happens to the ions, and why does sputtering need some argon?",
    "Switch to thermal evaporation and compare the film profile across the wafer with sputtering.",
    "Step through the interconnect story and name the fix for each problem before reading the caption.",
  ],
  checks: [
    {
      q: "In sputtering, target atoms are removed by…",
      options: ["Heating the target until it melts", "Momentum transfer from bombarding Ar⁺ ions", "Chemical reaction with precursor gases", "UV exposure"],
      answer: 1,
      why: "Ar⁺ ions accelerated to the negatively biased target knock atoms off: a physical (not chemical) process.",
    },
    {
      q: "Which can deposit an insulating material?",
      options: ["DC magnetron sputtering", "RF magnetron sputtering", "Thermal evaporation of Al", "None of them"],
      answer: 1,
      why: "RF sputtering works for conducting and insulating targets; DC sputtering needs a conducting target.",
    },
    {
      q: "Electromigration in Al lines is reduced by…",
      options: ["Adding ~4% Cu to the Al", "Making the lines longer and thinner", "Using evaporation instead", "Removing the barrier layer"],
      answer: 0,
      why: "Al–Cu (or Al–Ti) alloys resist the atom drift caused by high electron current.",
    },
    {
      q: "Why is Cu patterned with dual damascene rather than etched?",
      options: ["Cu cannot be deposited", "Cu is hard to etch cleanly, leaving residue", "Cu is an insulator", "Damascene is cheaper for Al"],
      answer: 1,
      why: "Subtractive etching of Cu leaves residual Cu, so trenches/vias are etched in dielectric, filled with Cu and polished.",
    },
  ],
};
