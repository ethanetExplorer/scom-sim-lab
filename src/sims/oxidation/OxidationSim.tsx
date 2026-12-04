"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { RATE_CONSTANTS, growthCurve, regime, solveSteps, tau, thickness, timeFor, toMicron, type Ambient, type Unit } from "@/lib/dealGrove";
import { Button, Legend, Segmented, SimFrame, Slider } from "@/components/Controls";
import Plot from "@/components/Plot";
import { MATERIALS } from "@/lib/materials";

const T_MAX = 10;

function fmtThk(um: number) {
  return um < 0.1 ? `${(um * 10000).toFixed(0)} Å` : `${um.toFixed(3)} µm`;
}

export default function OxidationSim() {
  const [ambient, setAmbient] = useState<Ambient>("dry");
  const [temp, setTemp] = useState(1100);
  const [t, setT] = useState(5);
  const [xiVal, setXiVal] = useState(0.5);
  const [xiUnit, setXiUnit] = useState<Unit>("um");
  const [mode, setMode] = useState<"x0" | "t">("x0");
  const [target, setTarget] = useState(0.6);
  const [playing, setPlaying] = useState(false);
  const raf = useRef<number | null>(null);

  const temps = Object.keys(RATE_CONSTANTS[ambient]).map(Number).sort((a, b) => b - a);
  const safeTemp = temps.includes(temp) ? temp : temps[0];
  const { A, B } = RATE_CONSTANTS[ambient][safeTemp];
  const xi = Math.max(0, toMicron(Number.isFinite(xiVal) ? xiVal : 0, xiUnit));
  const tauV = tau(xi, A, B);

  const solvedT = mode === "t" ? timeFor(target, xi, A, B) : null;
  const tShown = mode === "t" && typeof solvedT === "number" ? solvedT : t;
  const x0 = thickness(tShown, xi, A, B);
  const tDomain = Math.max(T_MAX, mode === "t" && typeof solvedT === "number" ? Math.ceil(solvedT * 1.15) : 0);

  const curve = useMemo(() => growthCurve(xi, A, B, tDomain, 120), [xi, A, B, tDomain]);
  const other: Ambient = ambient === "dry" ? "wet" : "dry";
  const otherK = RATE_CONSTANTS[other][safeTemp];
  const otherCurve = useMemo(() => (otherK ? growthCurve(xi, otherK.A, otherK.B, tDomain, 120) : null), [xi, otherK, tDomain]);
  const yMax = Math.max(curve[curve.length - 1][1], otherCurve ? otherCurve[otherCurve.length - 1][1] : 0, 0.05) * 1.1;

  const reg = regime(tShown, A, B, tauV);

  // playback
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((v) => {
        const nv = v + dt * (v < 1 ? 0.35 : 1.2);
        if (nv >= T_MAX) {
          setPlaying(false);
          return T_MAX;
        }
        return nv;
      });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [playing]);

  // cross-section geometry
  const W = 520, H = 250, surf = 120;
  const xMaxScale = Math.max(curve[curve.length - 1][1], otherCurve ? otherCurve[otherCurve.length - 1][1] : 0, 0.15);
  const pxPerUm = 150 / xMaxScale;
  const oxPx = x0 * pxPerUm;
  const below = 0.44 * oxPx, above = 0.56 * oxPx;
  const steps = solveSteps(mode, { A, B, xi, t, x0: target, ambient, temp: safeTemp });

  function loadExample(n: 1 | 2) {
    setPlaying(false);
    if (n === 1) {
      setAmbient("dry"); setTemp(1100); setXiVal(0.5); setXiUnit("um"); setT(5); setMode("x0");
    } else {
      setAmbient("wet"); setTemp(1000); setXiVal(1000); setXiUnit("A"); setTarget(0.6); setMode("t");
    }
  }

  const gas = ambient === "dry" ? "O₂" : "H₂O";
  const molecules = Array.from({ length: 14 }, (_, i) => ({ x: 20 + ((i * 37) % 480), d: (i % 5) * 0.4 }));

  return (
    <div className="space-y-6">
      <SimFrame
        title="Thermal oxidation furnace"
        figure={
          <div>
            <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Cross-section: ${fmtThk(x0)} oxide on silicon`}>
              <defs>
                <style>{`@keyframes fall{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(70px);opacity:0}}`}</style>
              </defs>
              {/* gas */}
              {molecules.map((m, i) => (
                <text key={i} x={m.x} y={18} className="svg-label" style={{ animation: `fall ${ambient === "wet" ? 1.6 : 2.6}s linear ${m.d}s infinite`, fill: "var(--accent)" }}>
                  {gas}
                </text>
              ))}
              <rect x={0} y={surf + below} width={W} height={H - surf - below} fill={MATERIALS.si.fill} />
              <rect x={0} y={surf - above} width={W} height={oxPx} fill={MATERIALS.sio2.fill} stroke="rgba(0,0,0,.15)" />
              <line x1={0} x2={W - 110} y1={surf} y2={surf} stroke="var(--ink)" strokeDasharray="5 4" strokeWidth={1.2} />
              <text x={8} y={surf - 4} className="svg-label-strong">original Si surface</text>
              {oxPx > 34 && (
                <>
                  <text x={230} y={surf - 4} className="svg-label">↑ 56% above</text>
                  <text x={230} y={surf + 12} className="svg-label">↓ 44% below (Si consumed)</text>
                </>
              )}
              {/* dimension */}
              <g transform={`translate(${W - 60} 0)`}>
                <line x1={0} x2={0} y1={surf - above} y2={surf + below} stroke="var(--ink)" strokeWidth={1.5} />
                <line x1={-6} x2={6} y1={surf - above} y2={surf - above} stroke="var(--ink)" />
                <line x1={-6} x2={6} y1={surf + below} y2={surf + below} stroke="var(--ink)" />
                <text x={-8} y={Math.max(14, surf - above - 8)} textAnchor="middle" className="svg-label-strong">x₀ = {fmtThk(x0)}</text>
              </g>
              <text x={8} y={H - 10} className="svg-label">Si substrate</text>
              <text x={W - 8} y={H - 10} textAnchor="end" className="svg-label">scale: 1 µm = {pxPerUm.toFixed(0)} px</text>
            </svg>
            <Legend items={[{ label: "Si", fill: MATERIALS.si.fill }, { label: "SiO₂", fill: MATERIALS.sio2.fill }]} />
            <div className="mt-3 rounded-lg bg-[var(--panel-2)] px-3 py-2 font-mono text-sm">
              {ambient === "dry" ? "Si(s) + O₂(g) → SiO₂(s)" : "Si(s) + 2H₂O(g) → SiO₂(s) + 2H₂(g)"}
            </div>
          </div>
        }
        controls={
          <>
            <Segmented label="Ambient" value={ambient} onChange={(v) => { setAmbient(v); if (!RATE_CONSTANTS[v][temp]) setTemp(1100); }} options={[{ value: "dry", label: "Dry (O₂)" }, { value: "wet", label: "Wet (steam)" }]} />
            <Segmented label="Temperature (°C)" value={safeTemp} onChange={setTemp} options={temps.map((v) => ({ value: v, label: v }))} />
            <div className="rounded-lg bg-[var(--panel-2)] px-3 py-2 font-mono text-xs text-[var(--ink-2)]">
              A = {A} µm · B = {B} µm²/hr · B/A = {(B / A).toFixed(4)} µm/hr
            </div>
            <div>
              <div className="mb-1 text-sm font-medium">Initial oxide xi</div>
              <div className="flex gap-2">
                <input type="number" min={0} step="any" value={xiVal} onChange={(e) => setXiVal(Number(e.target.value))} className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] px-2 py-1.5 font-mono text-sm" aria-label="Initial oxide thickness" />
                <select value={xiUnit} onChange={(e) => setXiUnit(e.target.value as Unit)} className="rounded-lg border border-[var(--line)] bg-[var(--panel)] px-2 text-sm" aria-label="Unit">
                  <option value="um">µm</option>
                  <option value="nm">nm</option>
                  <option value="A">Å</option>
                </select>
              </div>
              {xiUnit !== "um" && <div className="mt-1 font-mono text-xs text-[var(--ink-3)]">= {xi} µm</div>}
            </div>
            <Segmented label="Solve for" value={mode} onChange={setMode} options={[{ value: "x0", label: "Thickness x₀" }, { value: "t", label: "Time t" }]} />
            {mode === "x0" ? (
              <div>
                <Slider label="Oxidation time t" value={Number(t.toFixed(2))} min={0} max={T_MAX} step={0.05} onChange={(v) => { setPlaying(false); setT(v); }} format={(v) => `${v.toFixed(2)} h`} />
                <div className="mt-2">
                  <Button onClick={() => { if (!playing) setT(0); setPlaying((p) => !p); }}>{playing ? "Pause" : "Grow from 0 ▶"}</Button>
                </div>
              </div>
            ) : (
              <label className="block">
                <div className="mb-1 text-sm font-medium">Target final thickness x₀ (µm)</div>
                <input type="number" min={0} step="any" value={target} onChange={(e) => setTarget(Number(e.target.value))} className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] px-2 py-1.5 font-mono text-sm" />
              </label>
            )}
            <div className="flex flex-wrap gap-2 border-t border-[var(--line)] pt-3">
              <span className="w-full text-xs text-[var(--ink-3)]">Load a slide example</span>
              <Button variant="ghost" onClick={() => loadExample(1)}>Dry 1100 °C, 5 h</Button>
              <Button variant="ghost" onClick={() => loadExample(2)}>Wet 1000 Å → 0.6 µm</Button>
            </div>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Deal–Grove growth curve</h3>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${reg === "linear" ? "bg-[var(--accent-soft)] text-[var(--accent)]" : reg === "parabolic" ? "bg-[color-mix(in_srgb,var(--warn)_20%,transparent)] text-[var(--warn)]" : "bg-[var(--panel-2)] text-[var(--ink-2)]"}`}>
              {reg === "linear" ? "Linear regime: A·x₀ term dominates, x₀ ≈ (B/A)(t+τ)" : reg === "parabolic" ? "Parabolic regime: x₀² term dominates, x₀² ≈ B(t+τ)" : "Between linear & parabolic"}
            </span>
          </div>
          <Plot
            xDomain={[0, tDomain]}
            yDomain={[0, yMax]}
            xLabel="time t (h)"
            yLabel="oxide x₀ (µm)"
            series={[
              { points: curve, label: ambient === "dry" ? "dry" : "wet" },
              ...(otherCurve ? [{ points: otherCurve, label: other, color: "var(--ink-3)", dashed: true }] : []),
            ]}
            marker={{ x: tShown, y: x0, label: `${x0.toFixed(3)} µm` }}
          />
          <p className="mt-2 text-xs leading-relaxed text-[var(--ink-3)]">
            Growth slows as the oxide thickens: oxidant must diffuse through the existing SiO₂ to reach the Si. Thin oxide is reaction-limited (linear); thick oxide is
            diffusion-limited (parabolic). Dashed line: the other ambient at the same temperature.
          </p>
        </section>

        <section className="panel p-4">
          <h3 className="mb-3 text-sm font-semibold">Show working</h3>
          <div className="mb-3 rounded-lg bg-[var(--panel-2)] px-3 py-2 text-center font-mono text-sm">x₀² + A·x₀ = B(t + τ),  τ = (xi² + A·xi)/B</div>
          <ol className="space-y-2">
            {steps.map((s) => (
              <li key={s.label} className="grid grid-cols-[110px_1fr] gap-2 text-sm">
                <span className="font-medium text-[var(--ink-2)]">{s.label}</span>
                <span>
                  <span className="font-mono">{s.expr}</span>
                  {s.value && <span className="ml-2 font-mono font-semibold text-[var(--accent)]">{s.value}</span>}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
