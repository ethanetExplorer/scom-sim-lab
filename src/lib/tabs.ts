/** Each topic page shows one tab at a time. Ids double as URL hashes (#implant). */
export type TabMeta = { id: string; label: string };

export const TEST_TAB: TabMeta = { id: "test-yourself", label: "Test yourself" };

export const TABS: Record<string, TabMeta[]> = {
  mosfet: [
    { id: "transistor", label: "Transistor" },
    { id: "technologies", label: "Bipolar vs MOS" },
    { id: "ic-basics", label: "IC basics" },
  ],
  "design-rules": [
    { id: "checker", label: "Layout checker" },
    { id: "rules", label: "Rule types" },
    { id: "contacts", label: "Contact cuts" },
  ],
  "wafer-fab": [
    { id: "stages", label: "IC stages" },
    { id: "sand", label: "Sand → wafer" },
    { id: "crystal", label: "Crystal growth" },
  ],
  oxidation: [
    { id: "grow", label: "Grow oxide" },
    { id: "charges", label: "Oxide charges" },
    { id: "dry-wet", label: "Dry vs wet" },
  ],
  pvd: [
    { id: "sputter", label: "Sputtering" },
    { id: "coverage", label: "Step coverage" },
    { id: "interconnects", label: "Interconnects" },
  ],
  cvd: [
    { id: "stages", label: "CVD stages" },
    { id: "reactors", label: "Reactors" },
    { id: "epitaxy", label: "Epitaxy" },
  ],
  photolithography: [
    { id: "process", label: "Process" },
    { id: "materials", label: "Resist & masks" },
  ],
  etch: [
    { id: "profile", label: "Etch profile" },
    { id: "calculators", label: "Calculators" },
    { id: "wet-dry", label: "Wet vs dry" },
    { id: "rie", label: "RIE & CMP" },
  ],
  doping: [
    { id: "diffusion", label: "Diffusion" },
    { id: "implant", label: "Implantation" },
    { id: "compare", label: "Compare" },
    { id: "implanter", label: "Implanter" },
  ],
  "process-integration": [
    { id: "flow", label: "PMOS flow" },
    { id: "why", label: "Why this order" },
  ],
};

export function tabFromHash(hash: string, ids: string[]): string {
  const h = hash.replace(/^#/, "");
  return ids.includes(h) ? h : ids[0];
}
