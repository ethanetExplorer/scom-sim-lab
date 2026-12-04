"use client";
import { useState } from "react";
import { Legend, Segmented, SimFrame, Slider } from "@/components/Controls";
import { MATERIALS } from "@/lib/materials";
import { ETCH_GEOM, etchProfile } from "@/lib/etch";

type Preset = "wet" | "plasma" | "rie" | "custom";
const PRESETS: Record<Exclude<Preset, "custom">, { A: number; S: number; note: string }> = {
  wet: { A: 0, S: 50, note: "Wet (chemical): isotropic, very selective. Undercuts the mask by about the film thickness." },
  plasma: { A: 0.4, S: 15, note: "Plasma (chemical, radicals): mostly isotropic, better selectivity than RIE." },
  rie: { A: 0.95, S: 6, note: "RIE (chemical + ion bombardment): near-vertical walls, but poorer selectivity, so the mask and underlayer erode." },
};

export default function EtchProfile() {
  const [preset, setPreset] = useState<Preset>("wet");
  const [A, setA] = useState(PRESETS.wet.A);
  const [S, setS] = useState(PRESETS.wet.S);
  const [over, setOver] = useState(0.2);
  const depth = 50;
  const p = etchProfile({ A, S, overEtch: over, depth });
  const { W, filmTop, open, underBottom, maskT } = ETCH_GEOM;
  const L = 1 - A;

  function pick(v: Preset) {
    setPreset(v);
    if (v !== "custom") {
      setA(PRESETS[v].A);
      setS(PRESETS[v].S);
    }
  }

  const maskGone = p.maskLoss >= maskT;
  const figure = (
    <div>
      <svg viewBox={`0 0 ${W} ${underBottom + 10}`} className="h-auto w-full" role="img" aria-label="Etched film cross-section">
        <path d={p.under} fill={MATERIALS.sio2.fill} stroke="rgba(0,0,0,.18)" strokeWidth={0.6} />
        <path d={p.film} fill={MATERIALS.poly.fill} stroke="rgba(0,0,0,.18)" strokeWidth={0.6} />
        {p.mask && <path d={p.mask} fill={MATERIALS.resist.fill} stroke="rgba(0,0,0,.18)" strokeWidth={0.6} />}
        {/* original mask outline */}
        <rect x={0} y={filmTop - maskT} width={open[0]} height={maskT} fill="none" stroke="var(--ink-3)" strokeDasharray="3 3" strokeWidth={0.8} />
        <rect x={open[1]} y={filmTop - maskT} width={W - open[1]} height={maskT} fill="none" stroke="var(--ink-3)" strokeDasharray="3 3" strokeWidth={0.8} />
        {/* mask edge guides */}
        {[open[0], open[1]].map((x) => (
          <line key={x} x1={x} x2={x} y1={filmTop - maskT - 18} y2={p.filmBot + 8} stroke="var(--accent)" strokeDasharray="2 3" strokeWidth={0.8} />
        ))}
        {p.undercut > 8 && p.film && (
          <g>
            <line x1={open[0] - p.undercut} x2={open[0]} y1={filmTop + 6} y2={filmTop + 6} stroke="var(--bad)" strokeWidth={1.5} />
            <text x={open[0] - p.undercut / 2} y={filmTop + 18} textAnchor="middle" className="svg-label-strong" fill="var(--bad)">undercut</text>
          </g>
        )}
        <text x={(open[0] + open[1]) / 2} y={filmTop - maskT - 24} textAnchor="middle" className="svg-label">mask opening</text>
        <text x={W - 12} y={filmTop - maskT - 6} textAnchor="end" className="svg-label">{maskGone ? "mask eroded away: film attacked!" : "photoresist mask"}</text>
        <text x={W - 12} y={filmTop + depth / 2 + 4} textAnchor="end" className="svg-label">{p.film ? "film being etched" : "film etched away completely!"}</text>
        <text x={12} y={p.filmBot + 30} className="svg-label">underlayer (SiO₂)</text>
        {p.underLoss > 0.5 && (
          <text x={(open[0] + open[1]) / 2} y={p.filmBot + p.underLoss + 16} textAnchor="middle" className="svg-label-strong" fill="var(--warn)">
            underlayer loss
          </text>
        )}
      </svg>
      <Legend items={[{ label: "Photoresist", fill: MATERIALS.resist.fill }, { label: "Film (poly)", fill: MATERIALS.poly.fill }, { label: "SiO₂ underlayer", fill: MATERIALS.sio2.fill }]} />
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        {[
          ["Lateral ratio L", L.toFixed(2)],
          ["Undercut / side", p.film ? `${(p.undercut / depth).toFixed(2)} × t` : "— (no film left)"],
          ["Bias (total)", p.film ? `${(p.bias / depth).toFixed(2)} × t` : "—"],
          ["Underlayer lost", `${((p.underLoss / depth) * 100).toFixed(1)}% of t`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg bg-[var(--panel-2)] px-2.5 py-1.5">
            <dt className="text-xs text-[var(--ink-3)]">{k}</dt>
            <dd className="font-mono">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );

  return (
    <SimFrame
      title="Etch a masked film"
      figure={figure}
      controls={
        <>
          <Segmented<Preset>
            label="Etch type"
            value={preset}
            onChange={pick}
            options={[
              { value: "wet", label: "Wet" },
              { value: "plasma", label: "Plasma" },
              { value: "rie", label: "RIE" },
              { value: "custom", label: "Custom" },
            ]}
          />
          {preset !== "custom" && <p className="text-xs text-[var(--ink-2)]">{PRESETS[preset].note}</p>}
          <Slider label="Degree of anisotropy A" value={A} min={0} max={1} step={0.05} onChange={(v) => { setA(v); setPreset("custom"); }} format={(v) => v.toFixed(2)} hint="A = 1 − lateral ER / vertical ER" />
          <Slider label="Selectivity S (film : mask/underlayer)" value={S} min={1} max={60} step={1} onChange={(v) => { setS(v); setPreset("custom"); }} format={(v) => `${v} : 1`} />
          <Slider label="Over-etch" value={over} min={0} max={1} step={0.05} onChange={setOver} format={(v) => `${Math.round(v * 100)}%`} hint="Extra time after the film clears, to make sure every point on the wafer is etched through" />
        </>
      }
      footer={
        <span className="text-[var(--ink-2)]">
          Dimensions shown relative to film thickness <i>t</i>. Isotropic (L = 1): undercut ≈ <i>t</i> on each side. Perfectly anisotropic (L = 0): no undercut, walls follow the mask edge.
        </span>
      }
    />
  );
}
