import type { TopicContent } from "@/components/TopicLayout";

export const content: TopicContent = {
  keyIdeas: [
    "<b>Boron</b> → p-type. <b>Phosphorus, arsenic, antimony</b> → n-type.",
    "<b>Diffusion</b>: pre-deposition (erfc) then drive-in (Gaussian: deeper, same dose).",
    "<b>Implantation</b>: energy sets the depth, dose sets the amount. Low temperature, then anneal.",
    "<b>Junction depth x<sub>j</sub></b>: where the dopant equals the background concentration.",
    "Implant issues: crystal damage, channeling (tilt 7°), shadowing, wafer charging, energy contamination.",
  ],
  tryThis: [
    "In Drive-in, drag the drive-in Dt from 0 to its maximum. What happens to surface concentration, xⱼ and the dose? Which one stays fixed?",
    "Set the implant to 0° with no screen oxide, then add the screen oxide. What changed in the profile, and why?",
    "Double the energy, then raise the dose tenfold. Which one moves the peak and which one raises it?",
  ],
  checks: [
    {
      q: "During drive-in (no dopant source), which quantity stays constant?",
      options: ["Surface concentration", "Junction depth", "Total dose Q", "Profile shape"],
      answer: 2,
      why: "Drive-in only redistributes dopant already in the wafer, so Q is fixed. The surface concentration falls and x_j grows.",
    },
    {
      q: "Why is the wafer tilted about 7° during ion implantation?",
      options: ["To increase the dose", "To avoid channeling down open lattice directions", "To reduce wafer charging", "To repair crystal damage"],
      answer: 1,
      why: "Tilting means ions don't line up with the crystal channels, so they collide and stop near Rp instead of travelling uncontrollably deep.",
    },
    {
      q: "Which is an advantage of ion implantation over diffusion?",
      options: ["No crystal damage", "Cheaper equipment", "Precise, repeatable control of dose and depth at low temperature", "Deep junctions without any anneal"],
      answer: 2,
      why: "Dose is measured during implantation and energy sets the depth. The trade-off is crystal damage that needs annealing.",
    },
  ],
};
