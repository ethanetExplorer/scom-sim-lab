"use client";
import { useState } from "react";
import { Segmented } from "@/components/Controls";
import { MATERIALS } from "@/lib/materials";

/** Trench in oxide; film profile differs: evaporation is line-of-sight, sputtering arrives from many angles. */
export default function StepCoverage() {
  const [m, setM] = useState<"evap" | "sputter">("evap");
  const t = 14; // top film thickness
  const side = m === "evap" ? 2 : 8;
  const bot = m === "evap" ? 12 : 9;
  const overhang = m === "evap" ? 4 : 2;
  // oxide with trench x 180..300, depth 90 (y 80..170)
  const film = [
    `M40 ${80 - t} H${180 + overhang} L180 80 H40 Z`,
    `M${300 - overhang} ${80 - t} H480 V80 H300 Z`,
    `M180 80 h${side} V${170 - bot} h${-side} Z`,
    `M300 80 h${-side} V${170 - bot} h${side} Z`,
    `M180 ${170 - bot} H300 V170 H180 Z`,
  ];
  return (
    <section className="panel overflow-hidden">
      <h3 className="border-b border-[var(--line)] px-4 py-2.5 text-sm font-semibold">Step coverage over a trench</h3>
      <div className="grid lg:grid-cols-[1fr_300px]">
        <div className="p-4">
          <svg viewBox="0 0 520 230" className="h-auto w-full" role="img" aria-label={`Step coverage for ${m}`}>
            <rect x={40} y={170} width={440} height={50} fill={MATERIALS.si.fill} />
            <path d="M40 80 H180 V170 H40 Z M300 80 H480 V170 H300 Z" fill={MATERIALS.sio2.fill} />
            {film.map((d, i) => <path key={i} d={d} fill={MATERIALS.al.fill} stroke="rgba(0,0,0,.3)" strokeWidth={0.8} />)}
            {m === "evap"
              ? [120, 200, 240, 280, 360].map((x) => <line key={x} x1={x} y1={8} x2={x} y2={56} stroke="var(--ink-3)" strokeWidth={1.5} markerEnd="url(#ar)" />)
              : [-40, -20, 0, 20, 40].map((a, i) => (
                  <line key={i} x1={240 + a * 2.2} y1={8} x2={240 + a * 0.6} y2={56} stroke="var(--ink-3)" strokeWidth={1.5} markerEnd="url(#ar)" />
                ))}
            <defs>
              <marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)" />
              </marker>
            </defs>
            {m === "evap" && (
              <>
                <text x={196} y={130} className="svg-label-strong" style={{ fill: "var(--bad)" }}>thin</text>
                <text x={196} y={143} className="svg-label" style={{ fill: "var(--bad)" }}>sidewall</text>
              </>
            )}
            <text x={44} y={212} className="svg-label">Si</text>
            <text x={44} y={98} className="svg-label">SiO₂</text>
          </svg>
        </div>
        <div className="space-y-3 border-t border-[var(--line)] p-4 text-sm lg:border-l lg:border-t-0">
          <Segmented value={m} onChange={setM} options={[{ value: "evap", label: "Evaporation" }, { value: "sputter", label: "Sputtering" }]} />
          {m === "evap" ? (
            <p className="text-[var(--ink-2)]">Atoms travel in straight lines from a small source, so trench <b>sidewalls are shadowed</b>: poor step coverage, risking thin spots or opens. Simpler, but limited for alloys.</p>
          ) : (
            <p className="text-[var(--ink-2)]">Atoms leave a large target at many angles (and scatter in the gas), so sidewalls get coated: <b>better step coverage</b>. Sputtering can also deposit <b>alloys and dielectrics</b>, so it is the preferred PVD method.</p>
          )}
        </div>
      </div>
    </section>
  );
}
