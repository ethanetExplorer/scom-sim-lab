/**
 * 3.7 Doping: qualitative dopant profiles. Depth in µm, concentration in atoms/cm³, dose in atoms/cm².
 * Implant: Gaussian about the projected range Rp. Diffusion: erfc (pre-deposition, constant surface
 * concentration) and Gaussian (drive-in, constant total dose).
 */
export type Profile = [number, number][];

const UM_TO_CM = 1e-4;

/** erfc via Abramowitz & Stegun 7.1.26 (|error| < 1.5e-7). */
export function erfc(x: number): number {
  if (x < 0) return 2 - erfc(-x);
  const t = 1 / (1 + 0.3275911 * x);
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return poly * Math.exp(-x * x);
}

/** Projected range (µm). Roughly boron-like: ~0.3 µm at 100 keV. Illustrative, not from the slides. */
export function projectedRange(energyKeV: number): number {
  return 0.003 * Math.max(1, energyKeV);
}

/** Straggle ΔRp (µm): the spread grows with the range. */
export function straggle(energyKeV: number): number {
  return 0.25 * projectedRange(energyKeV) + 0.005;
}

function grid(xMax: number, n: number): number[] {
  return Array.from({ length: n + 1 }, (_, i) => (i / n) * xMax);
}

export function implantProfile(o: { energyKeV: number; dose: number; channeling?: boolean; xMax?: number; n?: number }): Profile {
  const Rp = projectedRange(o.energyKeV);
  const dRp = straggle(o.energyKeV);
  const xMax = o.xMax ?? (o.channeling ? 8 * Rp : Rp + 8 * dRp);
  const f = o.channeling ? 0.12 : 0; // fraction of ions that travel down crystal channels
  const lambda = Rp; // decay length of the channeling tail
  const gPeak = ((1 - f) * o.dose) / (Math.sqrt(2 * Math.PI) * dRp * UM_TO_CM);
  return grid(xMax, o.n ?? 400).map((x) => {
    let c = gPeak * Math.exp(-((x - Rp) ** 2) / (2 * dRp * dRp));
    if (f > 0 && x > Rp) c += ((f * o.dose) / (lambda * UM_TO_CM)) * Math.exp(-(x - Rp) / lambda);
    return [x, c];
  });
}

export function diffusionProfile(o: { phase: "predep" | "drivein"; Dt: number; Cs?: number; Q?: number; xMax?: number; n?: number }): Profile {
  const Dt = Math.max(1e-6, o.Dt); // µm²
  const L = 2 * Math.sqrt(Dt); // diffusion length (µm)
  const xMax = o.xMax ?? Math.max(1, 4 * L);
  if (o.phase === "predep") {
    const Cs = o.Cs ?? 1e20;
    return grid(xMax, o.n ?? 400).map((x) => [x, Cs * erfc(x / L)]);
  }
  const Q = o.Q ?? 1e15;
  const C0 = Q / Math.sqrt(Math.PI * Dt * UM_TO_CM * UM_TO_CM);
  return grid(xMax, o.n ?? 400).map((x) => [x, C0 * Math.exp(-(x * x) / (4 * Dt))]);
}

/** Dose delivered by a pre-deposition: Q = 2·Cs·√(Dt/π) (atoms/cm²). */
export function predepDose(Cs: number, Dt: number): number {
  return 2 * Cs * Math.sqrt((Math.max(0, Dt) * UM_TO_CM * UM_TO_CM) / Math.PI);
}

/** Area under a profile (atoms/cm²), trapezoid rule. */
export function totalDose(p: Profile): number {
  let s = 0;
  for (let i = 1; i < p.length; i++) s += ((p[i][1] + p[i - 1][1]) / 2) * (p[i][0] - p[i - 1][0]) * UM_TO_CM;
  return s;
}

/** Junction depth xj: the first depth where the dopant falls to the background concentration. */
export function junctionDepth(p: Profile, background: number): number {
  for (let i = 1; i < p.length; i++) {
    const [x0, c0] = p[i - 1];
    const [x1, c1] = p[i];
    if (c0 > background && c1 <= background) {
      const t = (Math.log(c0) - Math.log(background)) / (Math.log(c0) - Math.log(Math.max(c1, 1e-30)));
      return x0 + t * (x1 - x0);
    }
  }
  return p[0][1] <= background ? 0 : p[p.length - 1][0];
}
