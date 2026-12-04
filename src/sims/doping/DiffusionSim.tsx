"use client";
import { useMemo, useState } from "react";
import { Legend, Segmented, SimFrame, Slider } from "@/components/Controls";
import Plot from "@/components/Plot";
import { MATERIALS } from "@/lib/materials";
import { diffusionProfile, junctionDepth, predepDose, type Profile } from "@/lib/doping";

const CS = 1e20; // surface concentration held at solid solubility during pre-dep
const CB = 1e16; // n-type background
const X_MAX = 3.5; // µm shown
const thin = (p: Profile, every = 3) => p.filter((_, i) => i % every === 0);

export default function DiffusionSim() {
  const [phase, setPhase] = useState<"predep" | "drivein">("predep");
  const [dtPre, setDtPre] = useState(0.01);
  const [dtDrive, setDtDrive] = useState(0.05);

  const Q = predepDose(CS, dtPre);
  const pre = useMemo(() => diffusionProfile({ phase: "predep", Dt: dtPre, Cs: CS, xMax: X_MAX }), [dtPre]);
  const drv = useMemo(() => diffusionProfile({ phase: "drivein", Dt: dtPre + dtDrive, Q, xMax: X_MAX }), [dtPre, dtDrive, Q]);
  const prof = phase === "predep" ? pre : drv;
  const xj = junctionDepth(prof, CB);
  const cSurf = prof[0][1];

  // cross-section scale: 3.5 µm → 150 px
  const sx = 150 / X_MAX;
  const win: [number, number] = [200, 320];
  const depthPx = Math.min(150, xj * sx);
  const lateral = 0.8 * depthPx; // lateral diffusion under the mask ≈ 0.8 xj
  const doped = `M${win[0] - lateral} 60 Q${win[0] - lateral} ${60 + depthPx} ${win[0]} ${60 + depthPx} H${win[1]} Q${win[1] + lateral} ${60 + depthPx} ${win[1] + lateral} 60 Z`;

  const figure = (
    <div className="grid gap-4 xl:grid-cols-2">
      <div>
        <svg viewBox="0 0 520 230" className="h-auto w-full" role="img" aria-label="Diffusion through an oxide window">
          <rect x={0} y={60} width={520} height={170} fill={MATERIALS.ntype.fill} opacity={0.55} />
          <path d={doped} fill={MATERIALS.ptype.fill} stroke="rgba(0,0,0,.2)" strokeWidth={0.6} />
          <rect x={0} y={38} width={win[0]} height={22} fill={MATERIALS.sio2.fill} stroke="rgba(0,0,0,.18)" strokeWidth={0.6} />
          <rect x={win[1]} y={38} width={520 - win[1]} height={22} fill={MATERIALS.sio2.fill} stroke="rgba(0,0,0,.18)" strokeWidth={0.6} />
          {phase === "predep" && [0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={win[0] + 12 + k * 19} cy={30} r={3.5} fill="var(--m-ptype)" stroke="var(--ink-2)" strokeWidth={0.5} />)}
          <text x={260} y={20} textAnchor="middle" className="svg-label">{phase === "predep" ? "dopant source (e.g. BN disc → B₂O₃)" : "source removed; oxide grows in the window"}</text>
          <text x={12} y={54} className="svg-label">SiO₂ mask</text>
          <line x1={win[0] - lateral} x2={win[0]} y1={70} y2={70} stroke="var(--bad)" strokeWidth={1.5} />
          {lateral > 20 && <text x={win[0] - lateral / 2} y={84} textAnchor="middle" className="svg-label-strong" fill="var(--bad)">lateral</text>}
          <line x1={win[1] + 6} x2={win[1] + 6} y1={60} y2={60 + depthPx} stroke="var(--accent)" strokeWidth={1.5} />
          <text x={win[1] + 12} y={Math.min(214, 60 + depthPx + 14)} className="svg-label-strong" fill="var(--accent)">xⱼ = {xj.toFixed(2)} µm</text>
          <text x={12} y={220} className="svg-label">n-type Si (background {CB.toExponential(0)} cm⁻³)</text>
        </svg>
        <Legend items={[{ label: "p-type (boron diffused)", fill: MATERIALS.ptype.fill }, { label: "n-type substrate", fill: MATERIALS.ntype.fill }, { label: "SiO₂", fill: MATERIALS.sio2.fill }]} />
      </div>
      <Plot
        xDomain={[0, X_MAX]}
        yDomain={[1e15, 1e21]}
        logY
        xLabel="depth (µm)"
        yLabel="C (cm⁻³)"
        series={[
          ...(phase === "drivein" ? [{ points: thin(pre), color: "var(--ink-3)", dashed: true, label: "after pre-dep" }] : []),
          { points: thin(prof), color: "var(--accent)", label: phase === "predep" ? "erfc" : "Gaussian" },
          { points: Array.from({ length: 11 }, (_, k) => [(k / 10) * X_MAX, CB] as [number, number]), color: "var(--ink-2)", dashed: true, label: "background" },
        ]}
        marker={{ x: Math.min(xj, X_MAX), y: CB, label: "xⱼ" }}
      />
    </div>
  );

  return (
    <SimFrame
      title="Diffusion: pre-deposition → drive-in"
      figure={figure}
      controls={
        <>
          <Segmented
            label="Phase"
            value={phase}
            onChange={setPhase}
            options={[
              { value: "predep", label: "1 · Pre-deposition" },
              { value: "drivein", label: "2 · Drive-in" },
            ]}
          />
          <Slider label="Pre-dep Dt" value={dtPre} min={0.001} max={0.05} step={0.001} onChange={setDtPre} format={(v) => `${v.toFixed(3)} µm²`} hint="Constant source at the surface. Sets how much dopant (dose) goes in." />
          {phase === "drivein" && (
            <Slider label="Drive-in Dt" value={dtDrive} min={0} max={0.25} step={0.005} onChange={setDtDrive} format={(v) => `${v.toFixed(3)} µm²`} hint="High-temperature heating with the source removed. Redistributes the dopant deeper." />
          )}
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-lg bg-[var(--panel-2)] px-2.5 py-1.5"><dt className="text-xs text-[var(--ink-3)]">Surface C</dt><dd className="font-mono">{cSurf.toExponential(1)}</dd></div>
            <div className="rounded-lg bg-[var(--panel-2)] px-2.5 py-1.5"><dt className="text-xs text-[var(--ink-3)]">Dose Q (cm⁻²)</dt><dd className="font-mono">{Q.toExponential(1)}</dd></div>
          </dl>
          <p className="text-xs text-[var(--ink-2)]">
            {phase === "predep"
              ? "Pre-dep: surface concentration fixed at solid solubility (constant source) → erfc profile. More time = more dose."
              : "Drive-in: dose fixed (limited source) → Gaussian. Surface C falls, xⱼ grows. Deglaze (HF) the glassy layer after diffusion."}
          </p>
        </>
      }
    />
  );
}
