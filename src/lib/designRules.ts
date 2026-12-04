/** Example design-rule values (µm). The slides leave most values blank ("__um"); contact size/enclosure are from the slides. */
export const RULES = {
  minWidth: 2,
  spacing: 2,
  polyDiffSpacing: 1,
  polyExtension: 2,
  diffExtension: 2,
  contactSize: 2,
  contactEnclosure: 1,
};

export type Params = { misalignX: number; misalignY: number; overEtch: number };
export type Rect = { x: number; y: number; w: number; h: number };
export type Violation = {
  rule: "width" | "spacing" | "extension" | "enclosure";
  effect: "short" | "open" | "high-R" | "capacitance";
  at: { x: number; y: number };
  msg: string;
};

/** Drawn (ideal) layout of one transistor plus a pair of metal lines, in µm. */
export const DRAWN = {
  diff: { x: 2, y: 5, w: 12, h: 4 },
  poly: { x: 7, y: 3, w: 2, h: 8 },
  contacts: [
    { x: 3, y: 6, w: 2, h: 2 },
    { x: 11, y: 6, w: 2, h: 2 },
  ],
  metal: [
    { x: 1, y: 13, w: 14, h: 2 },
    { x: 1, y: 17, w: 14, h: 2 },
  ],
};

const shift = (r: Rect, dx: number, dy: number): Rect => ({ ...r, x: r.x + dx, y: r.y + dy });
/** Over-etch e shrinks a drawn line by e on each side (e < 0 = under-etch, line grows). */
const etchLine = (r: Rect, e: number): Rect => ({ x: r.x + e, y: r.y + e, w: r.w - 2 * e, h: r.h - 2 * e });
/** Over-etch enlarges a contact hole by e on each side. */
const etchHole = (r: Rect, e: number): Rect => ({ x: r.x - e, y: r.y - e, w: r.w + 2 * e, h: r.h + 2 * e });

/** The layout as fabricated: poly and contact masks misaligned relative to diffusion, then etched. */
export function fabricated(p: Params) {
  const { misalignX: dx, misalignY: dy, overEtch: e } = p;
  return {
    diff: DRAWN.diff,
    poly: etchLine(shift(DRAWN.poly, dx, dy), e),
    contacts: DRAWN.contacts.map((c) => etchHole(shift(c, dx, dy), e)),
    metal: DRAWN.metal.map((m) => etchLine(m, e)),
  };
}

export function checkLayout(p: Params): Violation[] {
  const f = fabricated(p);
  const v: Violation[] = [];
  const d = f.diff;
  const poly = f.poly;

  // width: poly line and metal lines must stay continuous
  if (poly.w <= 0) v.push({ rule: "width", effect: "open", at: { x: DRAWN.poly.x + 1, y: 4 }, msg: "Poly gate etched away: no gate, transistor open" });
  f.metal.forEach((m, i) => {
    if (m.h <= 0) v.push({ rule: "width", effect: "open", at: { x: 8, y: DRAWN.metal[i].y + 1 }, msg: "Metal line etched through: open circuit" });
  });

  // spacing: metal lines must not merge
  const gap = f.metal[1].y - (f.metal[0].y + f.metal[0].h);
  if (gap <= 0) v.push({ rule: "spacing", effect: "short", at: { x: 8, y: 16 }, msg: "Metal lines merged: short circuit" });

  // extension: poly must extend past both edges of diffusion, otherwise S and D join around the gate
  const extTop = d.y - poly.y;
  const extBot = poly.y + poly.h - (d.y + d.h);
  if (poly.w > 0 && (extTop <= 0 || extBot <= 0))
    v.push({ rule: "extension", effect: "short", at: { x: poly.x + poly.w / 2, y: extTop <= 0 ? d.y : d.y + d.h }, msg: "Poly no longer crosses the diffusion: source shorted to drain" });

  // width: under-etch can leave a contact hole closed
  f.contacts.forEach((c, i) => {
    if (c.w <= 0 || c.h <= 0)
      v.push({ rule: "width", effect: "open", at: { x: DRAWN.contacts[i].x + 1, y: DRAWN.contacts[i].y + 1 }, msg: "Contact hole never opened: open circuit" });
  });

  // enclosure: each contact must sit fully inside the diffusion
  f.contacts.forEach((c) => {
    if (c.w <= 0 || c.h <= 0) return;
    const inside = c.x >= d.x && c.y >= d.y && c.x + c.w <= d.x + d.w && c.y + c.h <= d.y + d.h;
    if (!inside) v.push({ rule: "enclosure", effect: "high-R", at: { x: c.x + c.w / 2, y: c.y + c.h / 2 }, msg: "Contact hangs off the diffusion: smaller contact area, high resistance" });
  });

  // spacing: contact hole must not touch the poly gate
  f.contacts.forEach((c) => {
    if (poly.w <= 0 || c.w <= 0) return;
    const sep = c.x < poly.x ? poly.x - (c.x + c.w) : c.x - (poly.x + poly.w);
    if (sep <= 0) v.push({ rule: "spacing", effect: "short", at: { x: c.x + c.w / 2, y: c.y + c.h / 2 }, msg: "Contact touches the gate: gate shorted to source/drain" });
  });

  return v;
}
