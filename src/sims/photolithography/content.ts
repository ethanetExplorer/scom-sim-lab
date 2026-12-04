import type { TopicContent } from "@/components/TopicLayout";

export const content: TopicContent = {
  keyIdeas: [
    "<b>Positive resist</b>: exposed areas dissolve. <b>Negative resist</b>: exposed areas harden.",
    "<b>Patterning</b> transfers a circuit pattern: mask → photoresist (by UV) → wafer layer (by etch).",
    "Photolithography: prep → spin → soft bake → align & expose → (PEB) → develop → hard bake → <b>inspect</b>. Then <b>etch</b> and <b>strip</b> transfer the pattern.",
    "Each mask must be <b>aligned</b> precisely to patterns already on the wafer.",
    "Inspection checks <b>alignment</b>, <b>linewidth (CD)</b> and <b>defects</b>.",
  ],
  tryThis: [
    "Jump to Develop. Flip Positive ↔ Negative, then Light-field ↔ Dark-field. Which two combinations give the same result?",
    "Play from the start with positive resist and a dark-field mask. What happens to the oxide in the window, and why might you want that?",
    "At the Exposure step, name the resist component that is actually reacting to the UV.",
  ],
  checks: [
    {
      q: "With positive photoresist, which areas are removed in the developer?",
      options: ["Unexposed areas", "Exposed areas", "Both", "Neither: positive resist is removed by etching"],
      answer: 1,
      why: "UV makes positive resist soluble, so exposed areas dissolve. The resist pattern matches the chrome on the mask.",
    },
    {
      q: "What is the purpose of the soft bake?",
      options: ["Harden resist for etching", "Evaporate solvent and improve adhesion", "Remove standing waves", "Expose the resist"],
      answer: 1,
      why: "Soft bake drives out solvent so the resist film is firmer and sticks better. Hard bake (after develop) toughens it for etching.",
    },
    {
      q: "A dark-field mask is…",
      options: ["Mostly clear with chrome features", "Mostly chrome with clear features", "A reticle for negative resist only", "Coated in photoresist"],
      answer: 1,
      why: "Dark-field means the field is chrome (opaque) and the features are clear windows. Light-field is the opposite.",
    },
    {
      q: "Why is HMDS applied during surface preparation?",
      options: ["To clean particles", "To act as the UV absorber", "To promote resist adhesion", "To dope the surface"],
      answer: 2,
      why: "HMDS primes the dehydrated surface (makes it hydrophobic) so the resist adheres well.",
    },
  ],
};
