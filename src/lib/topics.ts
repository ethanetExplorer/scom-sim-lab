export type Topic = {
  slug: string;
  code: string;
  title: string;
  blurb: string;
  exam: "Test" | "Final Test";
  phase: 1 | 2;
};

export const TOPICS: Topic[] = [
  { slug: "mosfet", code: "1a", title: "Microelectronic Devices", blurb: "Drive a MOSFET's gate and watch the channel form.", exam: "Test", phase: 1 },
  { slug: "design-rules", code: "1b", title: "IC Layout & Design Rules", blurb: "Misalign the masks and see shorts and opens appear.", exam: "Test", phase: 1 },
  { slug: "wafer-fab", code: "3.1", title: "Wafer Fabrication Overview", blurb: "From beach sand to mirror-polished wafer.", exam: "Test", phase: 1 },
  { slug: "oxidation", code: "3.2", title: "Growth (Oxidation)", blurb: "Grow oxide with the Deal–Grove model and see the working.", exam: "Test", phase: 1 },
  { slug: "pvd", code: "3.3", title: "Physical Vapor Deposition", blurb: "Fire argon ions at a target and coat a trench.", exam: "Test", phase: 1 },
  { slug: "cvd", code: "3.4", title: "Chemical Vapor Deposition", blurb: "Follow a precursor molecule; compare APCVD, LPCVD, PECVD.", exam: "Test", phase: 1 },
  { slug: "photolithography", code: "3.5", title: "Photolithography", blurb: "Step through every litho step with any resist and mask.", exam: "Test", phase: 1 },
  { slug: "etch", code: "3.6", title: "Etching", blurb: "Tune anisotropy and selectivity; watch the profile.", exam: "Final Test", phase: 2 },
  { slug: "doping", code: "3.7", title: "Diffusion & Ion Implantation", blurb: "Shape dopant profiles with heat or ion energy.", exam: "Final Test", phase: 2 },
  { slug: "process-integration", code: "3.8", title: "Process Integration", blurb: "Build a PMOS poly-gate transistor step by step.", exam: "Final Test", phase: 2 },
];

export function topicBySlug(slug: string): Topic | undefined {
  return TOPICS.find((t) => t.slug === slug);
}

export function neighbours(slug: string): { prev?: Topic; next?: Topic } {
  const i = TOPICS.findIndex((t) => t.slug === slug);
  return { prev: i > 0 ? TOPICS[i - 1] : undefined, next: i >= 0 && i < TOPICS.length - 1 ? TOPICS[i + 1] : undefined };
}
