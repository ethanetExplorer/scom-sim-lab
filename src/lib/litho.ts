import type { Layer } from "./materials";

export type LithoOpts = { resist: "positive" | "negative"; mask: "light" | "dark" };

export const WAFER_W = 520;
/** The drawn feature on the mask: chrome on a light-field mask, a clear window on a dark-field mask. */
export const FEATURE: [number, number] = [200, 320];

const SI_Y = 150, SI_H = 80;
const OX_Y = 125, OX_H = 25;
const RES_H = 30;

export const LITHO_STEPS = [
  { key: "prep", title: "Surface preparation", caption: "Clean and dehydration-bake the wafer above 100 °C, then prime with HMDS so the resist sticks (hydrophobic surface). Here the layer to pattern is SiO₂ on Si." },
  { key: "spin", title: "Spin coat", caption: "Resist is dispensed at the centre and the wafer spins; centrifugal force spreads it and the excess flies off. Spin speed and viscosity set the thickness." },
  { key: "softbake", title: "Soft bake (prebake)", caption: "Gentle heating evaporates solvent, hardens the resist and improves adhesion so the film does not lift." },
  { key: "align", title: "Mask alignment", caption: "The mask is aligned to patterns already on the wafer. Every layer must line up with the one before." },
  { key: "expose", title: "UV exposure", caption: "UV passes through the clear parts of the mask and changes the resist's chemistry (the photoactive compound reacts)." },
  { key: "peb", title: "Post-exposure bake (optional)", caption: "An extra bake that smooths standing-wave ripples on the resist sidewalls." },
  { key: "develop", title: "Develop", caption: "Developer removes the soluble resist. Positive: exposed areas dissolve. Negative: exposed areas were hardened (cross-linked), so unexposed areas dissolve." },
  { key: "hardbake", title: "Hard bake → inspect", caption: "Hard bake drives out remaining moisture and improves adhesion so the resist survives etching. Then inspection checks alignment, linewidth (CD) and defects. This is the last step of photolithography itself." },
  { key: "etch", title: "Etch (after lithography)", caption: "The remaining resist acts as the etch mask: SiO₂ not protected by resist is removed, transferring the pattern into the wafer layer." },
  { key: "strip", title: "Strip resist (after lithography)", caption: "Resist is removed. The oxide now carries the mask pattern, ready for the next process step (e.g. doping through the window)." },
] as const;

/** Exposed x-ranges for a mask type. */
export function exposedSpans(mask: LithoOpts["mask"]): [number, number][] {
  return mask === "dark" ? [[FEATURE[0], FEATURE[1]]] : [[0, FEATURE[0]], [FEATURE[1], WAFER_W]];
}

function complement(spans: [number, number][]): [number, number][] {
  const out: [number, number][] = [];
  let x = 0;
  for (const [a, b] of [...spans].sort((p, q) => p[0] - q[0])) {
    if (a > x) out.push([x, a]);
    x = Math.max(x, b);
  }
  if (x < WAFER_W) out.push([x, WAFER_W]);
  return out;
}

/** Where resist remains after develop. */
export function keptResist(o: LithoOpts): [number, number][] {
  const exp = exposedSpans(o.mask);
  return o.resist === "positive" ? complement(exp) : exp;
}

export function lithoLayers(step: number, o: LithoOpts): Layer[] {
  const L: Layer[] = [{ id: "si", material: "si", x: 0, y: SI_Y, w: WAFER_W, h: SI_H }];
  const kept = keptResist(o);
  const etched = step >= 8;
  const oxSpans: [number, number][] = etched ? kept : [[0, WAFER_W]];
  oxSpans.forEach(([a, b], i) => L.push({ id: `ox${i}-${a}`, material: "sio2", x: a, y: OX_Y, w: b - a, h: OX_H }));

  if (step >= 1 && step <= 8) {
    const h = step === 1 ? RES_H + 6 : RES_H;
    const y = OX_Y - h;
    if (step < 4) {
      L.push({ id: "res-full", material: "resist", x: 0, y, w: WAFER_W, h });
    } else if (step < 6) {
      const exp = exposedSpans(o.mask);
      exp.forEach(([a, b]) => L.push({ id: `res-exp-${a}`, material: "resist", x: a, y, w: b - a, h, opacity: 0.45 }));
      complement(exp).forEach(([a, b]) => L.push({ id: `res-un-${a}`, material: "resist", x: a, y, w: b - a, h }));
    } else {
      kept.forEach(([a, b]) => L.push({ id: `res-kept-${a}`, material: "resist", x: a, y, w: b - a, h }));
    }
  }
  return L;
}
