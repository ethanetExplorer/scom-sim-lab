import type { TopicContent } from "@/components/TopicLayout";

export const content: TopicContent = {
  keyIdeas: [
    "MOSFET terminals: <b>Source, Drain, Gate, Bulk</b>. <b>NMOS</b> turns ON with high V_G; <b>PMOS</b> with low V_G.",
    "<b>Bipolar</b>: fast, power-hungry. <b>MOS</b>: low power, dense. <b>BiCMOS</b>: both.",
    "Key parameters: channel length <b>L</b>, width <b>W</b>, gate oxide thickness <b>t_ox</b>. Scaling raises packing density.",
    "<b>ICs</b>: transistors, resistors, capacitors and interconnects made together on one silicon chip.",
    "Uses: microprocessors, microcontrollers, AI chips, memory, sensors, communication circuits.",
  ],
  tryThis: [
    "NMOS enhancement: slowly raise V_GS from 0. At what voltage does the channel appear? Then try PMOS. Which way must V_GS go?",
    "Switch to depletion mode at V_GS = 0. Why is it already ON, and which way must you move V_GS to switch it OFF?",
    "Halve L and watch the transistor area and the current curve. Why does the industry keep shrinking L?",
  ],
  checks: [
    {
      q: "An enhancement-mode NMOS turns ON when the gate voltage is…",
      options: ["High (above V_T)", "Low (below V_T)", "Exactly 0 V", "Equal to the bulk voltage"],
      answer: 0,
      why: "A positive gate attracts electrons to form an n-channel between the n+ source and drain.",
    },
    {
      q: "Which IC technology gives low power and high packing density?",
      options: ["Bipolar", "MOS", "BiCMOS", "None of them"],
      answer: 1,
      why: "MOS is low power and dense. Bipolar is fast but power-hungry; BiCMOS combines both.",
    },
    {
      q: "Which is NOT one of the four MOSFET terminals?",
      options: ["Source", "Gate", "Collector", "Bulk"],
      answer: 2,
      why: "The collector is a bipolar transistor terminal. A MOSFET has source, drain, gate and bulk.",
    },
    {
      q: "Reducing the channel length L mainly…",
      options: ["Lowers packing density", "Raises packing density and circuit complexity", "Thickens the gate oxide", "Turns NMOS into PMOS"],
      answer: 1,
      why: "Smaller devices take less area, so more of them fit on a chip.",
    },
  ],
};
