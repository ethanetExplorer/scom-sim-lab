import type { TopicContent } from "@/components/TopicLayout";

export const content: TopicContent = {
  keyIdeas: [
    "<b>IC layout</b> is the top-view drawing of every layer; each layer (diffusion, poly, contact, metal, well) becomes its own <b>photomask</b>.",
    "<b>Design rules</b> are the interface between circuit designers and process engineers.",
    "They guarantee a working circuit under <b>worst-case</b> misalignment, over-etch, undercut and diffusion spreading.",
    "Rule types: <b>minimum width</b>, <b>spacing</b>, <b>extension</b>, <b>enclosure/overlap</b> (and minimum area).",
    "<b>Contact cuts</b> are openings in SiO₂: normal contacts, vias, butting and buried contacts.",
  ],
  tryThis: [
    "Push misalignment Y slowly. The first failure appears just past 1 µm: which rule ran out of margin? Keep going: what breaks just past 2 µm, and which rule protects against it?",
    "Set over-etch to 1.1 µm. Which features fail first, and which rule would you make bigger to survive it?",
    "Switch the view to 'Poly mask'. Count how many masks this one small transistor needs.",
  ],
  checks: [
    {
      q: "Why must poly extend beyond the edge of the diffusion region?",
      options: ["To reduce gate capacitance", "So source and drain cannot short around the gate if masks misalign", "To make the contact larger", "To increase doping"],
      answer: 1,
      why: "If the gate doesn't fully cross the diffusion, S and D diffusions join around its end: a short.",
    },
    {
      q: "A misaligned contact cut typically causes…",
      options: ["Higher contact resistance or an open", "Lower threshold voltage", "Thicker oxide", "Faster switching"],
      answer: 0,
      why: "A contact pushed partly off its layer has less contact area, so resistance rises (or the connection opens).",
    },
    {
      q: "Design rules act as the interface between…",
      options: ["Sales and marketing", "Circuit designers and process engineers", "Packaging and test", "Mask shop and customers"],
      answer: 1,
      why: "Designers follow the rules; process engineers guarantee that anything obeying them can be manufactured.",
    },
    {
      q: "A via connects…",
      options: ["Metal to diffusion", "Poly to diffusion with no metal", "Metal 1 to metal 2", "Two wafers"],
      answer: 2,
      why: "Vias link metal layers in multi-metal processes. Metal-to-diffusion is a normal contact.",
    },
  ],
};
