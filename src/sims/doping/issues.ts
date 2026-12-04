/** Ion-implantation issues and their fixes (slides 3.7). [name, problem, fix] */
export const IMPLANT_ISSUES: [string, string, string][] = [
  ["Crystal damage", "Ions knock Si atoms out of place.", "Anneal: repairs lattice, activates dopants, drives them in."],
  ["Channeling", "Ions travel deep down open lattice channels → uncontrolled profile.", "Screen oxide/nitride (~10 nm), heavy ions, or tilt the wafer ~7°."],
  ["Shadowing", "Tall structures block a tilted beam → non-uniform implant.", "Rotate the wafer; post-implant diffusion."],
  ["Wafer charging", "Positive charge builds up on the wafer surface.", "Electron flood gun neutralises the charge; controlled voltage."],
  ["Energy contamination", "Ions arrive with a range of energies, so depth is less controlled.", "Energy filters, correct extraction voltage, high vacuum."],
];
