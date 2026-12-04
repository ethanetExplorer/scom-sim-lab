/**
 * 3.8 Process integration: the PMOS poly-gate flow, 29 steps in slide order.
 * Each step lists the cross-section layers present after it (SVG units, 520 × 250, Si surface at y = 120).
 */
import type { Layer } from "./materials";

export type FlowLabel = { x: number; y: number; text: string; anchor?: "start" | "middle" | "end" };
export type FlowStep = { title: string; caption: string; layers: Layer[]; labels?: FlowLabel[]; beam?: string };

export const FLOW_W = 520;
export const FLOW_H = 250;
const SI = 120;
const CONTACTS: [number, number][] = [[190, 216], [304, 330]];
const LINES: [number, number][] = [[180, 226], [294, 340]];
const PAD: [number, number] = [302, 332];

type Fn = (x: number) => number;
const r = (v: number) => Math.round(v * 10) / 10;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
/** 0 in the field, 1 in the active area, with a bird's-beak transition at each edge. */
const act: Fn = (x) => Math.min(smooth((x - 136) / 36), smooth((384 - x) / 36));

function xs(x0: number, x1: number, extra: number[] = []): number[] {
  const out = new Set<number>([x0, x1]);
  for (let x = Math.ceil(x0 / 4) * 4; x < x1; x += 4) out.add(x);
  for (const e of extra) if (e > x0 && e < x1) { out.add(e - 0.01); out.add(e + 0.01); }
  return [...out].sort((a, b) => a - b);
}
const EDGES = [...CONTACTS.flat(), ...LINES.flat(), 236, 284];

/** A filled band between two curves from x0 to x1. */
function band(top: Fn, bot: Fn, x0: number, x1: number): string {
  const p = xs(x0, x1, EDGES);
  return `M${p.map((x) => `${r(x)} ${r(top(x))}`).join(" L")} L${[...p].reverse().map((x) => `${r(x)} ${r(bot(x))}`).join(" L")} Z`;
}
/** A band with gaps cut out of it (contact holes, pad openings). */
function bandCuts(top: Fn, bot: Fn, x0: number, x1: number, cuts: [number, number][]): string {
  const segs: [number, number][] = [];
  let a = x0;
  for (const [c0, c1] of [...cuts].sort((p, q) => p[0] - q[0])) {
    if (c0 > a) segs.push([a, Math.min(c0, x1)]);
    a = Math.max(a, c1);
  }
  if (a < x1) segs.push([a, x1]);
  return segs.map(([s0, s1]) => band(top, bot, s0, s1)).join(" ");
}
const k = (v: number): Fn => () => v;
const rects = (rs: [number, number, number, number][]) => rs.map(([x, y, w, h]) => `M${x} ${y} h${w} v${h} h${-w} Z`).join(" ");
/** Conformal coating of thickness t over a surface (rolling-ball offset). */
function conformal(surface: Fn, t: number): Fn {
  return (x) => {
    let best = Infinity;
    for (let u = x - t; u <= x + t; u += 2) {
      const d = Math.sqrt(Math.max(0, t * t - (u - x) * (u - x)));
      best = Math.min(best, surface(Math.min(FLOW_W, Math.max(0, u))) - d);
    }
    return best;
  };
}
function blur(f: Fn, w: number): Fn {
  return (x) => {
    let s = 0, n = 0;
    for (let u = x - w; u <= x + w; u += 4) { s += f(Math.min(FLOW_W, Math.max(0, u))); n++; }
    return s / n;
  };
}

// ---- surfaces ----
const foxTop: Fn = (x) => lerp(84, 116, act(x)); // LOCOS (pad oxide in the active area)
const foxBot: Fn = (x) => lerp(152, 120, act(x));
const fox2Top: Fn = (x) => lerp(87, 120, act(x)); // after the pad-oxide etch
const oxTop: Fn = (x) => Math.min(116, fox2Top(x)); // top of field oxide / gate oxide
const inGate = (x: number) => x >= 236 && x <= 284;
const preBpsg: Fn = (x) => (inGate(x) ? 102 : oxTop(x));
const bpsgConf = conformal(preBpsg, 26);
const bpsgFlow = blur(bpsgConf, 56);
const inSeg = (x: number, segs: [number, number][]) => segs.some(([a, b]) => x >= a && x <= b);
const alTop: Fn = (x) => bpsgFlow(x) - 12;
const alBot: Fn = (x) => (inSeg(x, CONTACTS) ? SI : bpsgFlow(x));
const preTop: Fn = (x) => (inSeg(x, LINES) ? alTop(x) : bpsgFlow(x));
const passTop = conformal(preTop, 14);

// ---- layers ----
const L = {
  sub: { id: "sub", material: "si", x: 0, y: SI, w: FLOW_W, h: FLOW_H - SI } as Layer,
  pad: { id: "pad", material: "sio2", x: 0, y: 116, w: FLOW_W, h: 4 } as Layer,
  nitFull: { id: "nit", material: "nitride", x: 0, y: 104, w: FLOW_W, h: 12 } as Layer,
  nitAct: { id: "nit", material: "nitride", x: 150, y: 104, w: 220, h: 12 } as Layer,
  nitLifted: { id: "nit", material: "nitride", path: band((x) => Math.min(116, foxTop(x)) - 12, (x) => Math.min(116, foxTop(x)), 150, 370) } as Layer,
  resField: { id: "resist", material: "resist", x: 150, y: 90, w: 220, h: 14 } as Layer,
  csShallow: { id: "cs", material: "ntype", path: rects([[0, 120, 150, 8], [370, 120, 150, 8]]) } as Layer,
  csDeep: { id: "cs", material: "ntype", path: bandCuts((x) => foxBot(x), (x) => foxBot(x) + 8, 0, FLOW_W, [[164, 356]]) } as Layer,
  fox: { id: "fox", material: "sio2", path: band(foxTop, foxBot, 0, FLOW_W) } as Layer,
  fox2: { id: "fox", material: "sio2", path: bandCuts(fox2Top, foxBot, 0, FLOW_W, [[178, 342]]) } as Layer,
  gox: { id: "gox", material: "sio2", x: 150, y: 116, w: 220, h: 4 } as Layer,
  goxCut: { id: "gox", material: "sio2", path: bandCuts(k(116), k(120), 150, 370, CONTACTS) } as Layer,
  poly: { id: "poly", material: "poly", path: band((x) => oxTop(x) - 14, oxTop, 0, FLOW_W) } as Layer,
  resGate: { id: "resist", material: "resist", x: 236, y: 86, w: 48, h: 16 } as Layer,
  gate: { id: "gate", material: "poly", x: 236, y: 102, w: 48, h: 14 } as Layer,
  sd: { id: "sd", material: "ptype", path: rects([[174, 120, 62, 14], [284, 120, 62, 14]]) } as Layer,
  sdDriven: { id: "sd", material: "ptype", path: rects([[170, 120, 70, 20], [280, 120, 70, 20]]) } as Layer,
  bpsg: { id: "bpsg", material: "bpsg", path: band(bpsgConf, k(SI), 0, FLOW_W) } as Layer,
  bpsgFlow: { id: "bpsg", material: "bpsg", path: band(bpsgFlow, k(SI), 0, FLOW_W) } as Layer,
  bpsgCut: { id: "bpsg", material: "bpsg", path: bandCuts(bpsgFlow, k(SI), 0, FLOW_W, CONTACTS) } as Layer,
  resContact: { id: "resist", material: "resist", path: bandCuts((x) => bpsgFlow(x) - 14, bpsgFlow, 0, FLOW_W, CONTACTS) } as Layer,
  al: { id: "al", material: "al", path: band(alTop, alBot, 0, FLOW_W) } as Layer,
  alLines: { id: "al", material: "al", path: LINES.map(([a, b]) => band(alTop, alBot, a, b)).join(" ") } as Layer,
  resMetal: { id: "resist", material: "resist", path: LINES.map(([a, b]) => band((x) => alTop(x) - 14, alTop, a, b)).join(" ") } as Layer,
  pass: { id: "pass", material: "nitride", path: band(passTop, bpsgFlow, 0, FLOW_W) } as Layer,
  passPad: { id: "pass", material: "nitride", path: bandCuts(passTop, bpsgFlow, 0, FLOW_W, [PAD]) } as Layer,
  resPad: { id: "resist", material: "resist", path: bandCuts((x) => passTop(x) - 12, passTop, 0, FLOW_W, [PAD]) } as Layer,
};

// draw order: later entries paint over earlier ones
const ORDER = ["sub", "sd", "cs", "bpsg", "fox", "pad", "gox", "poly", "gate", "nit", "pass", "al", "resist"];
const stack = (...ls: Layer[]) => [...ls].sort((a, b) => ORDER.indexOf(a.id!) - ORDER.indexOf(b.id!));

const lbl = (x: number, y: number, text: string, anchor: FlowLabel["anchor"] = "start"): FlowLabel => ({ x, y, text, anchor });
const SUB = lbl(10, 236, "n-Si substrate (lightly doped)");

// state after the active area is defined (steps 7–9), reused below
const afterLocos = [L.sub, L.csDeep, L.fox];
const gateStack = [L.sub, L.csDeep, L.fox2, L.gox, L.gate];

export const PMOS_STEPS: FlowStep[] = [
  { title: "Initialisation", caption: "Start with a lightly n-doped Si wafer, 2.5e14–3e15 atoms/cm³, <100> orientation (fewer interface traps).", layers: stack(L.sub), labels: [SUB] },
  { title: "Wafer scribing", caption: "A laser writes the wafer ID. Scribing makes particles, so the wafer must be cleaned afterwards.", layers: stack(L.sub), labels: [SUB, lbl(10, 112, "laser ID mark ▾")] },
  { title: "Initial clean", caption: "Remove particles and contamination before the first high-temperature step.", layers: stack(L.sub), labels: [SUB] },
  { title: "Pad (stress-relief) oxidation", caption: "900–1050 °C, dry or wet, 200–500 Å. Protects the Si and relieves stress between the Si and the nitride.", layers: stack(L.sub, L.pad), labels: [SUB, lbl(10, 112, "pad oxide")] },
  { title: "Silicon nitride (Si₃N₄) LPCVD", caption: "LPCVD nitride, 700–800 °C, 800–1000 Å. It will mask the active area during field oxidation (oxygen can't get through nitride).", layers: stack(L.sub, L.pad, L.nitFull), labels: [SUB, lbl(10, 100, "Si₃N₄")] },
  { title: "Field / active-area lithography", caption: "Coat ~2000 Å resist, expose and develop. Resist is left over the future active area (where the transistor goes).", layers: stack(L.sub, L.pad, L.nitFull, L.resField), labels: [SUB, lbl(260, 84, "resist", "middle")] },
  { title: "Nitride etch", caption: "Dry (plasma) etch removes the nitride outside the active area. A little pad oxide is etched too.", layers: stack(L.sub, L.pad, L.nitAct, L.resField), labels: [SUB, lbl(60, 108, "field region", "middle")] },
  { title: "Channel-stop implant", caption: "Phosphorus, 40–80 keV, 2e12–5e13 cm⁻² into the field regions (n⁺). Raises the field threshold so parasitic MOS transistors can't turn on. Resist + nitride block the active area.", layers: stack(L.sub, L.pad, L.nitAct, L.resField, L.csShallow), labels: [SUB, lbl(10, 140, "n⁺ channel stop")], beam: "P⁺" },
  { title: "Resist strip", caption: "Implanted resist hardens, so a 2-step strip: O₂ plasma ash, then piranha (CARO) clean.", layers: stack(L.sub, L.pad, L.nitAct, L.csShallow), labels: [SUB] },
  { title: "Field oxidation (LOCOS)", caption: "Wet, 850–1050 °C, 5000–10000 Å. Thick oxide grows only where there is no nitride; it also drives in the channel stop. Oxide creeping under the nitride edge forms the bird's beak.", layers: stack(L.sub, L.csDeep, L.fox, L.nitLifted), labels: [SUB, lbl(10, 104, "field oxide"), lbl(150, 76, "bird's beak", "middle")] },
  { title: "Nitride etch (strip)", caption: "HF removes the oxidised nitride skin, hot phosphoric acid removes the nitride, then HF removes some pad oxide (which may contain P from the acid).", layers: stack(...afterLocos), labels: [SUB, lbl(260, 108, "active area", "middle")] },
  { title: "Pad oxide etch", caption: "HF removes the remaining pad oxide, exposing bare Si in the active area.", layers: stack(L.sub, L.csDeep, L.fox2), labels: [SUB] },
  { title: "Gate oxidation", caption: "The most critical step: 900–1000 °C, dry O₂ with HCl, 200–600 Å. Must be very clean and uniform.", layers: stack(L.sub, L.csDeep, L.fox2, L.gox), labels: [SUB, lbl(260, 110, "gate oxide", "middle")] },
  { title: "Poly LPCVD", caption: "Polysilicon, 625–1000 °C, 2000–6000 Å, deposited over everything.", layers: stack(L.sub, L.csDeep, L.fox2, L.gox, L.poly), labels: [SUB, lbl(260, 96, "polysilicon", "middle")] },
  { title: "Poly doping (implant)", caption: "Arsenic implant, 40–80 keV, 2e15–2e16 cm⁻², to cut the poly sheet resistance to about 20 Ω/□.", layers: stack(L.sub, L.csDeep, L.fox2, L.gox, L.poly), labels: [SUB, lbl(260, 96, "n⁺ poly", "middle")], beam: "As⁺" },
  { title: "Poly lithography", caption: "Coat ~10000 Å resist; pattern the gate.", layers: stack(L.sub, L.csDeep, L.fox2, L.gox, L.poly, L.resGate), labels: [SUB, lbl(260, 80, "resist", "middle")] },
  { title: "Poly etch", caption: "Anisotropic plasma etch: steep sidewalls and tight linewidth control, because the gate length sets the transistor. The resist mask is removed after the etch.", layers: stack(...gateStack), labels: [SUB, lbl(296, 112, "poly gate")] },
  { title: "Source/drain implant", caption: "Boron, 5–40 keV, 2e15–8e15 cm⁻². The gate masks the channel, so S/D line up with it automatically (self-aligned). Field oxide masks the field.", layers: stack(...gateStack, L.sd), labels: [SUB, lbl(205, 150, "p⁺ source", "middle"), lbl(315, 150, "p⁺ drain", "middle")], beam: "B⁺" },
  { title: "BPSG CVD", caption: "Borophosphosilicate glass, 400 °C, 4000–8000 Å. Insulates the poly from the metal; P getters sodium.", layers: stack(...gateStack, L.sd, L.bpsg), labels: [SUB, lbl(10, 74, "BPSG")] },
  { title: "Reflow", caption: "900–1000 °C. B and P lower the glass's flow temperature, so it smooths out (planarises). Also anneals/drives in the S/D and poly implants.", layers: stack(...gateStack, L.sdDriven, L.bpsgFlow), labels: [SUB, lbl(10, 74, "BPSG (reflowed)")] },
  { title: "Contact-cut lithography", caption: "Coat ~16000 Å resist; open windows over the source and drain.", layers: stack(...gateStack, L.sdDriven, L.bpsgFlow, L.resContact), labels: [SUB] },
  { title: "Contact etch", caption: "Plasma (dry) etch through the BPSG (and gate oxide) down to the p⁺ silicon. The resist is removed after the etch.", layers: stack(L.sub, L.csDeep, L.fox2, L.goxCut, L.gate, L.sdDriven, L.bpsgCut), labels: [SUB, lbl(203, 64, "contact", "middle")] },
  { title: "Al sputter", caption: "6000–10000 Å of aluminium sputtered over the wafer, filling the contacts.", layers: stack(L.sub, L.csDeep, L.fox2, L.goxCut, L.gate, L.sdDriven, L.bpsgCut, L.al), labels: [SUB, lbl(10, 52, "Al")] },
  { title: "Alloy / sinter", caption: "375–500 °C in forming gas (N₂ + 5% H₂). Lowers the Al–Si contact resistance and reduces interface states.", layers: stack(L.sub, L.csDeep, L.fox2, L.goxCut, L.gate, L.sdDriven, L.bpsgCut, L.al), labels: [SUB, lbl(10, 52, "Al")] },
  { title: "Metal lithography", caption: "Coat ~20000 Å resist; pattern the interconnect lines.", layers: stack(L.sub, L.csDeep, L.fox2, L.goxCut, L.gate, L.sdDriven, L.bpsgCut, L.al, L.resMetal), labels: [SUB] },
  { title: "Metal etch", caption: "Dry or wet etch, depending on feature size, leaves separate Al lines to source and drain.", layers: stack(L.sub, L.csDeep, L.fox2, L.goxCut, L.gate, L.sdDriven, L.bpsgCut, L.alLines), labels: [SUB, lbl(203, 46, "S", "middle"), lbl(317, 46, "D", "middle")] },
  { title: "Passivation", caption: "PECVD oxide and/or nitride, ~13000 Å, P-doped as a sodium getter. Protects the chip from moisture, ions and scratches.", layers: stack(L.sub, L.csDeep, L.fox2, L.goxCut, L.gate, L.sdDriven, L.bpsgCut, L.alLines, L.pass), labels: [SUB, lbl(10, 40, "passivation")] },
  { title: "Pad lithography", caption: "Coat ~26000 Å resist; open windows over the bond pads.", layers: stack(L.sub, L.csDeep, L.fox2, L.goxCut, L.gate, L.sdDriven, L.bpsgCut, L.alLines, L.pass, L.resPad), labels: [SUB] },
  { title: "Pad etch", caption: "Dry etch opens the passivation over the bond pads so wires can be bonded. The PMOS transistor is complete.", layers: stack(L.sub, L.csDeep, L.fox2, L.goxCut, L.gate, L.sdDriven, L.bpsgCut, L.alLines, L.passPad), labels: [SUB, lbl(317, 26, "bond pad", "middle")] },
];
