import type { TopicContent } from "@/components/TopicLayout";

export const content: TopicContent = {
  keyIdeas: [
    "Every process step is one of <b>4 categories</b>: layering, doping, patterning, heat treatment.",
    "<b>LOCOS</b>: nitride masks the active area, so thick field oxide grows only between transistors.",
    "<b>Self-aligned gate</b>: the poly gate masks its own channel during the boron S/D implant.",
    "<b>Gate oxidation</b> (200–600 Å, dry O₂ + HCl) is the most critical step.",
    "<b>BPSG reflow</b> planarises, <b>alloy</b> lowers contact resistance, <b>passivation</b> seals the chip.",
  ],
  tryThis: [
    "Step from 5 to 10. Why must the nitride be patterned before field oxidation, and where does the bird's beak come from?",
    "At step 18, explain why no extra mask is needed to keep boron out of the channel.",
    "Count the lithography steps. For each one, say which etch or implant it prepares for.",
  ],
  checks: [
    {
      q: "What is the purpose of the channel-stop implant?",
      options: ["To dope the poly gate", "To stop parasitic MOS transistors turning on in the field region", "To form the source and drain", "To getter sodium"],
      answer: 1,
      why: "Phosphorus (n⁺) under the field oxide raises the field threshold, so interconnects running over the field can't invert it.",
    },
    {
      q: "Why does the resist after the channel-stop implant need a 2-step strip (O₂ ash then piranha)?",
      options: ["It was never exposed", "Implanted resist hardens and is hard to remove", "It contains phosphorus", "It is a negative resist"],
      answer: 1,
      why: "Ion bombardment cross-links (hardens) the resist, so it is ashed in O₂ plasma first and then cleaned in piranha (CARO).",
    },
    {
      q: "What does the alloy/sinter step (375–500 °C, N₂ + 5% H₂) do?",
      options: ["Planarises the BPSG", "Lowers contact resistance and reduces interface states", "Grows the gate oxide", "Opens the bond pads"],
      answer: 1,
      why: "Heating in forming gas lets Al make good ohmic contact to Si, and hydrogen ties up dangling bonds at the Si/SiO₂ interface.",
    },
  ],
};
