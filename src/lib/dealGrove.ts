export type Ambient = "dry" | "wet";
export type Unit = "um" | "nm" | "A";

/** Rate constants copied verbatim from the Topic 3.2 slide tables. A in µm, B in µm²/hr. */
export const RATE_CONSTANTS: Record<Ambient, Record<number, { A: number; B: number }>> = {
  wet: {
    1200: { A: 0.05, B: 0.72 },
    1100: { A: 0.11, B: 0.51 },
    1000: { A: 0.226, B: 0.287 },
    920: { A: 0.5, B: 0.203 },
  },
  dry: {
    1200: { A: 0.04, B: 0.045 },
    1100: { A: 0.09, B: 0.027 },
    1000: { A: 0.165, B: 0.0117 },
    920: { A: 0.235, B: 0.0049 },
    800: { A: 0.37, B: 0.0011 },
  },
};

export function toMicron(value: number, unit: Unit): number {
  if (unit === "nm") return value / 1000;
  if (unit === "A") return value / 10000;
  return value;
}

/** τ = (xi² + A·xi) / B, in hours. */
export function tau(xi: number, A: number, B: number): number {
  return (xi * xi + A * xi) / B;
}

/** Positive root of x² + A·x − B(t + τ) = 0. */
export function thickness(t: number, xi: number, A: number, B: number): number {
  const c = B * (t + tau(xi, A, B));
  if (c <= 0) return 0;
  return (-A + Math.sqrt(A * A + 4 * c)) / 2;
}

export function timeFor(x0: number, xi: number, A: number, B: number): number | { error: string } {
  if (x0 <= xi) return { error: "Target must be thicker than the initial oxide" };
  return (x0 * x0 + A * x0) / B - tau(xi, A, B);
}

/** Which term of x² + A·x dominates: A·x (linear, thin oxide) or x² (parabolic, thick oxide). */
export function regime(t: number, A: number, B: number, tauVal: number): "linear" | "parabolic" | "transition" {
  const T = t + tauVal;
  const x = T > 0 ? (-A + Math.sqrt(A * A + 4 * B * T)) / 2 : 0;
  if (x < A / 2) return "linear";
  if (x > 2 * A) return "parabolic";
  return "transition";
}

export function growthCurve(xi: number, A: number, B: number, tMax: number, n = 100): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = (tMax * i) / n;
    pts.push([t, thickness(t, xi, A, B)]);
  }
  return pts;
}

export type WorkStep = { label: string; expr: string; value: string };

const f = (v: number, d = 4) => Number(v.toFixed(d)).toString();

export function solveSteps(
  mode: "x0" | "t",
  p: { A: number; B: number; xi: number; t?: number; x0?: number; ambient: Ambient; temp: number },
): WorkStep[] {
  const { A, B, xi } = p;
  const tv = tau(xi, A, B);
  const steps: WorkStep[] = [
    { label: "1. Units", expr: "thickness in µm, time in hours", value: `xi = ${f(xi)} µm` },
    { label: "2. Look up A, B", expr: `${p.ambient === "dry" ? "Dry (O₂)" : "Wet (steam)"} table at ${p.temp} °C`, value: `A = ${A} µm, B = ${B} µm²/hr` },
    { label: "3. τ", expr: `τ = (xi² + A·xi)/B = (${f(xi)}² + ${A}×${f(xi)})/${B}`, value: `τ = ${f(tv, 3)} hr` },
  ];
  if (mode === "x0") {
    const t = p.t ?? 0;
    const rhs = B * (t + tv);
    const x0 = thickness(t, xi, A, B);
    steps.push(
      { label: "4. Right-hand side", expr: `B(t + τ) = ${B} × (${f(t, 3)} + ${f(tv, 3)})`, value: `= ${f(rhs)}` },
      { label: "5. Quadratic", expr: `x₀² + ${A}x₀ − ${f(rhs)} = 0`, value: "" },
      { label: "6. Solve", expr: `x₀ = ½[−A + √(A² + 4·${f(rhs)})]`, value: `x₀ = ${f(x0, 3)} µm` },
    );
  } else {
    const x0 = p.x0 ?? 0;
    const r = timeFor(x0, xi, A, B);
    steps.push({ label: "4. Substitute x₀", expr: `${f(x0)}² + ${A}×${f(x0)} = ${B}(t + ${f(tv, 3)})`, value: "" });
    if (typeof r === "number") {
      const h = Math.floor(r);
      const m = Math.round((r - h) * 60);
      steps.push({ label: "5. Solve for t", expr: `t = (x₀² + A·x₀)/B − τ`, value: `t = ${f(r, 3)} hr ≈ ${h} h ${m} min` });
    } else {
      steps.push({ label: "5. Solve for t", expr: r.error, value: "—" });
    }
  }
  return steps;
}
