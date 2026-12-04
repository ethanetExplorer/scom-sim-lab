import type { TopicContent } from "@/components/TopicLayout";

export const content: TopicContent = {
  keyIdeas: [
    "Four stages: <b>material prep → wafer prep → wafer fab → assembly & packaging</b>.",
    "Sand → <b>MGS</b> (98%) → <b>EGS</b> (99.9999%, polycrystalline) → single crystal → sliced, ground, polished wafers.",
    "<b>CZ</b>: most common, dopants added, large wafers. <b>FZ</b>: purer, less economical. Fab categories: layering, patterning, doping, heat treatment.",
    "<b>Wafer fabrication</b>: controlled, repeated processes that build complete circuits directly on the wafer.",
    "In an <b>IC</b>, all components and interconnects are fabricated <b>concurrently</b>.",
  ],
  tryThis: [
    "In the CZ puller, push the pull rate from slow to fast. What happens to the ingot diameter?",
    "Switch to float zone. Why does having no crucible make the silicon purer?",
    "Score 10/10 in the sorting game. Which two heat treatments are named by their temperature?",
  ],
  checks: [
    {
      q: "Electronic-grade silicon (EGS) is about…",
      options: ["98% pure, single crystal", "99.9999% pure, polycrystalline", "99.9999% pure, single crystal", "50% pure sand"],
      answer: 1,
      why: "EGS is pure enough but still polycrystalline, so it is recrystallised by CZ or FZ.",
    },
    {
      q: "Which crystal growth method is most common for large wafers?",
      options: ["Float zone", "Czochralski", "Epitaxy", "Sputtering"],
      answer: 1,
      why: "CZ is fast, controllable, allows doping and gives large diameters economically.",
    },
    {
      q: "What is the purpose of the wafer flat or notch?",
      options: ["To hold the wafer in the saw", "To align the first mask and show orientation/type", "To getter contaminants", "To reduce kerf"],
      answer: 1,
      why: "The flat/notch is the reference for the first mask and indicates crystal orientation and conductivity type.",
    },
    {
      q: "Annealing after ion implantation belongs to which category?",
      options: ["Layering", "Patterning", "Doping", "Heat treatment"],
      answer: 3,
      why: "Heat treatment (~1000 °C anneal) repairs implant damage and activates dopants.",
    },
  ],
};
