/** 3.6 Etch: the slide formulas, plus a 2D etch-profile model for the cross-section sim. */

/** Etch rate = thickness removed / time. */
export function etchRate(thickness: number, time: number): number {
  return time > 0 ? thickness / time : 0;
}

/** Uniformity (%) = (MaxER − MinER) / (MaxER + MinER) × 100. Smaller is more uniform. */
export function uniformity(maxER: number, minER: number): number {
  const sum = maxER + minER;
  return sum > 0 ? ((maxER - minER) / sum) * 100 : 0;
}

/** Selectivity = ER of the film being etched / ER of the other material (mask or underlayer). */
export function selectivity(erTarget: number, erOther: number): number {
  return erOther > 0 ? erTarget / erOther : Infinity;
}

/** Degree of anisotropy = 1 − lateral ER / vertical ER. 1 = perfectly anisotropic, 0 = isotropic. */
export function anisotropy(lateral: number, vertical: number): number {
  return vertical > 0 ? 1 - lateral / vertical : 0;
}

/** Cross-section geometry (SVG units). */
export const ETCH_GEOM = {
  W: 520,
  maskT: 14,
  filmTop: 80,
  open: [210, 310] as [number, number],
  underBottom: 220,
};

const r = (v: number) => Math.round(v * 100) / 100;

/**
 * A masked film etched through its full depth, then over-etched.
 * A = degree of anisotropy (0–1), S = selectivity of the film over the mask and the underlayer,
 * overEtch = extra etch time as a fraction of the time to clear the film.
 */
export function etchProfile(o: { A: number; S: number; overEtch: number; depth: number }) {
  const { W, maskT, filmTop, open, underBottom } = ETCH_GEOM;
  const A = Math.min(1, Math.max(0, o.A));
  const S = Math.max(1, o.S);
  const over = Math.max(0, o.overEtch);
  const d = o.depth;
  const L = 1 - A; // lateral etch ratio (lateral rate / vertical rate)
  const filmBot = filmTop + d;
  const vTotal = d * (1 + over); // vertical distance the etch "would" travel in the total time

  const undercut = L * vTotal; // at the top of the film (it has been exposed the longest)
  const lBot = L * d * over; // at the bottom: lateral etch only during the over-etch
  const underLoss = (d * over) / S;
  const maskLoss = Math.min(maskT, vTotal / S);
  const bias = 2 * undercut;
  // After the mask is gone, the film it protected is etched from the top for the remaining time.
  const filmTopLoss = Math.min(d, Math.max(0, vTotal - maskT * S));
  const fT = r(filmTop + filmTopLoss);

  const [x0, x1] = open;
  const tL = x0 - undercut, bL = x0 - lBot;
  const tR = x1 + undercut, bR = x1 + lBot;
  // Each sidewall: start vertical at the top, end horizontal at the bottom (bowl shape when isotropic).
  const film = filmTopLoss >= d ? "" :
    `M0 ${fT} H${r(tL)} Q${r(tL)} ${filmBot} ${r(bL)} ${filmBot} H0 Z ` +
    `M${W} ${fT} H${r(tR)} Q${r(tR)} ${filmBot} ${r(bR)} ${filmBot} H${W} Z`;
  const mTop = filmTop - maskT + maskLoss;
  const mask = maskLoss >= maskT ? "" : `M0 ${r(mTop)} H${x0} V${filmTop} H0 Z M${x1} ${r(mTop)} H${W} V${filmTop} H${x1} Z`;
  const recess = r(filmBot + underLoss);
  const under =
    underLoss > 0.05
      ? `M0 ${filmBot} H${r(bL)} Q${r(bL)} ${recess} ${r(bL + Math.min(underLoss, 20))} ${recess} H${r(bR - Math.min(underLoss, 20))} Q${r(bR)} ${recess} ${r(bR)} ${filmBot} H${W} V${underBottom} H0 Z`
      : `M0 ${filmBot} H${W} V${underBottom} H0 Z`;

  return { film, mask, under, undercut, bias, underLoss, maskLoss, filmTopLoss, filmBot, lBot };
}
