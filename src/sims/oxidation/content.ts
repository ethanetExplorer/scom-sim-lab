import type { TopicContent } from "@/components/TopicLayout";

export const content: TopicContent = {
  keyIdeas: [
    "<b>Dry</b> (O₂): slower, higher-quality oxide. <b>Wet</b> (steam): faster, lower quality.",
    "Rate depends on existing thickness: <b>linear</b> when thin, <b>parabolic</b> when thick (Deal–Grove).",
    "Four oxide charges: <b>Qf</b>, <b>Qm</b>, <b>Qit</b>, <b>Qot</b>, each with its own remedy.",
    "<b>Oxidation</b> forms SiO₂ on Si, used for passivation, insulation, masking and isolation.",
    "<b>Layering</b> = growth or deposition. In <b>growth</b>, wafer surface atoms react with the process gas.",
  ],
  tryThis: [
    "Load the 'Dry 1100 °C, 5 h' example. Confirm the working gives x₀ ≈ 0.61 µm, then switch to wet and see how much thicker it gets.",
    "Pick dry, 1000 °C, set xi = 0 and press Grow from 0. Watch the regime badge change from linear to parabolic as the oxide thickens.",
    "Click Qm, then 'Apply gate bias'. Why would these drifting ions make V_T unstable?",
  ],
  checks: [
    {
      q: "Which oxidation method gives the higher-quality oxide, suitable for a gate oxide?",
      options: ["Wet oxidation in steam", "Dry oxidation in O₂", "Both give identical quality", "PECVD oxide"],
      answer: 1,
      why: "Dry oxidation grows slowly but gives a denser, higher-quality oxide. Wet oxidation is faster but lower quality.",
    },
    {
      q: "For a thick oxide, the Deal–Grove model says growth is…",
      options: ["Linear: x₀ ∝ t", "Parabolic: x₀² ∝ t", "Exponential", "Independent of time"],
      answer: 1,
      why: "When the oxide is thick, the oxidant must diffuse through it, so x₀² ≈ B·t (parabolic regime).",
    },
    {
      q: "Na⁺ and K⁺ contamination causing V_T drift is best reduced by…",
      options: ["Sintering in forming gas at 400 °C", "Annealing in N₂", "Adding chlorine during oxidation", "Lower oxidation temperature"],
      answer: 2,
      why: "Mobile ionic charge (Qm) is reduced by chlorine-containing gases, which neutralise and immobilise the ions.",
    },
    {
      q: "Interface trapped charge (Qit) comes from dangling bonds. How is it reduced?",
      options: ["High-temperature oxidation", "Sintering in H₂/N₂ forming gas", "Chlorine gettering", "Wet oxidation"],
      answer: 1,
      why: "Sintering at ~400 °C in forming gas lets H atoms bond to the dangling bonds at the interface.",
    },
  ],
};
