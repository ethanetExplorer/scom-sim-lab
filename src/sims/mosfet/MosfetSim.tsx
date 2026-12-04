"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Legend, Segmented, SimFrame, Slider } from "@/components/Controls";
import Plot from "@/components/Plot";
import { MATERIALS } from "@/lib/materials";
import { VT, drainCurrent, mosState, type MosMode, type MosType } from "@/lib/mosfet";

const W = 520, H = 280;

export default function MosfetSim() {
  const [type, setType] = useState<MosType>("nmos");
  const [mode, setMode] = useState<MosMode>("enhancement");
  const [vgs, setVgs] = useState(0);
  const [L, setL] = useState(2); // µm (illustrative)
  const [tox, setTox] = useState(20); // nm (illustrative)
  const [Wd, setWd] = useState(4); // µm

  const st = mosState({ type, mode, vgs });
  const vt = VT({ type, mode });
  const n = type === "nmos";
  const sub = n ? "ptype" : "ntype";
  const sd = n ? "ntype" : "ptype";
  const carrier = n ? "electrons (−)" : "holes (+)";

  // geometry
  const surf = 120;
  const chanPx = 50 + L * 50; // 75..200
  const sdW = 120;
  const cx = W / 2;
  const sx0 = cx - chanPx / 2 - sdW, sx1 = cx - chanPx / 2;
  const dx0 = cx + chanPx / 2, dx1 = dx0 + sdW;
  const oxPx = 3 + tox * 0.4;
  const gateX0 = sx1 - 6, gateX1 = dx0 + 6;

  const ivCurve = useMemo(() => {
    const pts: [number, number][] = [];
    for (let v = -5; v <= 5.001; v += 0.1) pts.push([v, drainCurrent({ type, mode, vgs: v }, Wd / L)]);
    return pts;
  }, [type, mode, Wd, L]);
  const iNow = drainCurrent({ type, mode, vgs }, Wd / L);
  const iMax = Math.max(...ivCurve.map((p) => p[1]), 1);

  const dots = Array.from({ length: 6 }, (_, i) => i);

  return (
    <div className="space-y-6">
      <SimFrame
        title="MOSFET cross-section"
        figure={
          <div>
            <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${type.toUpperCase()} ${mode}, ${st.on ? "ON" : "OFF"}`}>
              {/* substrate */}
              <rect x={0} y={surf} width={W} height={H - surf - 20} fill={MATERIALS[sub].fill} opacity={0.55} />
              <rect x={0} y={H - 20} width={W} height={20} fill={MATERIALS.al.fill} />
              <text x={W / 2} y={H - 6} textAnchor="middle" className="svg-label-strong">B (bulk / body)</text>
              <text x={10} y={H - 30} className="svg-label">{n ? "p-type substrate" : "n-type substrate (n-well)"}</text>
              {/* S/D */}
              <path d={`M${sx0} ${surf} h${sdW} v40 q0 16 -16 16 h${-(sdW - 32)} q-16 0 -16 -16 z`} fill={MATERIALS[sd].fill} />
              <path d={`M${dx0} ${surf} h${sdW} v40 q0 16 -16 16 h${-(sdW - 32)} q-16 0 -16 -16 z`} fill={MATERIALS[sd].fill} />
              <text x={(sx0 + sx1) / 2} y={surf + 34} textAnchor="middle" className="svg-label-strong">{n ? "n+" : "p+"}</text>
              <text x={(dx0 + dx1) / 2} y={surf + 34} textAnchor="middle" className="svg-label-strong">{n ? "n+" : "p+"}</text>
              {/* channel */}
              <motion.rect x={sx1} y={surf} width={chanPx} height={9} fill={MATERIALS[sd].fill} animate={{ opacity: st.channelStrength }} transition={{ duration: 0.3 }} />
              {st.on && <text x={cx} y={surf + 24} textAnchor="middle" className="svg-label">channel ({n ? "n" : "p"}-type inversion layer)</text>}
              {/* field oxide, gate oxide, gate */}
              <rect x={0} y={surf - 24} width={sx0 + 10} height={24} fill={MATERIALS.sio2.fill} />
              <rect x={dx1 - 10} y={surf - 24} width={W - dx1 + 10} height={24} fill={MATERIALS.sio2.fill} />
              <rect x={gateX0} y={surf - oxPx} width={gateX1 - gateX0} height={oxPx} fill={MATERIALS.sio2.fill} stroke="rgba(0,0,0,.2)" strokeWidth={0.5} />
              <rect x={gateX0} y={surf - oxPx - 34} width={gateX1 - gateX0} height={34} fill={MATERIALS.poly.fill} />
              {/* contacts */}
              <rect x={(sx0 + sx1) / 2 - 18} y={surf - 50} width={36} height={50} fill={MATERIALS.al.fill} />
              <rect x={(dx0 + dx1) / 2 - 18} y={surf - 50} width={36} height={50} fill={MATERIALS.al.fill} />
              <text x={(sx0 + sx1) / 2} y={surf - 58} textAnchor="middle" className="svg-label-strong">S</text>
              <text x={(dx0 + dx1) / 2} y={surf - 58} textAnchor="middle" className="svg-label-strong">D</text>
              <text x={cx} y={surf - oxPx - 42} textAnchor="middle" className="svg-label-strong">G  (V_GS = {vgs.toFixed(1)} V)</text>
              {/* gate charge hint */}
              {Math.abs(vgs) > 0.2 && (
                <text x={cx} y={surf - oxPx - 14} textAnchor="middle" fontSize={14} fontWeight={700} fill="#fff">
                  {(vgs > 0 ? "+ " : "− ").repeat(Math.min(6, Math.ceil(Math.abs(vgs))))}
                </text>
              )}
              {/* L and tox dims */}
              <line x1={sx1} x2={dx0} y1={surf + 64} y2={surf + 64} stroke="var(--ink)" markerEnd="" />
              <line x1={sx1} x2={sx1} y1={surf + 58} y2={surf + 70} stroke="var(--ink)" />
              <line x1={dx0} x2={dx0} y1={surf + 58} y2={surf + 70} stroke="var(--ink)" />
              <text x={cx} y={surf + 80} textAnchor="middle" className="svg-label-strong">L = {L.toFixed(1)} µm</text>
              <text x={gateX1 + 6} y={surf - 2} className="svg-label">t_ox</text>
              {/* carriers */}
              {st.on &&
                dots.map((i) => (
                  <motion.circle
                    key={`${type}-${i}`}
                    r={3.5}
                    cy={surf + 4.5}
                    fill={n ? "#1d4ed8" : "#be185d"}
                    initial={{ cx: sx1 - 10, opacity: 0 }}
                    animate={{ cx: [sx1 - 10, dx0 + 10], opacity: [0, 1, 1, 0] }}
                    transition={{ duration: 2.2 - st.channelStrength * 1.4, repeat: Infinity, delay: i * 0.33, ease: "linear" }}
                  />
                ))}
              <g transform={`translate(${W - 92} 18)`}>
                <rect width={84} height={28} rx={14} fill={st.on ? "var(--good)" : "var(--panel-2)"} stroke="var(--line)" />
                <text x={42} y={19} textAnchor="middle" fontWeight={700} fontSize={13} fill={st.on ? "#fff" : "var(--ink-2)"}>{st.on ? "ON" : "OFF"}</text>
              </g>
            </svg>
            <Legend
              items={[
                { label: "n-type", fill: MATERIALS.ntype.fill },
                { label: "p-type", fill: MATERIALS.ptype.fill },
                { label: "SiO₂", fill: MATERIALS.sio2.fill },
                { label: "Poly gate", fill: MATERIALS.poly.fill },
                { label: "Metal", fill: MATERIALS.al.fill },
              ]}
            />
            <p className="mt-2 text-sm text-[var(--ink-2)]">
              {n ? "A positive gate voltage attracts electrons to the surface under the gate." : "A negative gate voltage attracts holes to the surface under the gate."}{" "}
              Once V_GS passes the threshold V_T = {vt > 0 ? "+" : ""}{vt} V, a channel of {carrier} links source and drain.
              {mode === "depletion" && " In depletion mode the channel is built in, so the transistor is ON at 0 V and the gate must push carriers away to turn it OFF."}
            </p>
          </div>
        }
        controls={
          <>
            <Segmented label="Type" value={type} onChange={(v) => { setType(v); setVgs(0); }} options={[{ value: "nmos", label: "NMOS" }, { value: "pmos", label: "PMOS" }]} />
            <Segmented label="Mode" value={mode} onChange={setMode} options={[{ value: "enhancement", label: "Enhancement" }, { value: "depletion", label: "Depletion" }]} />
            <Slider label="Gate voltage V_GS" value={vgs} min={-5} max={5} step={0.1} onChange={setVgs} format={(v) => `${v.toFixed(1)} V`} hint={`Threshold V_T = ${vt > 0 ? "+" : ""}${vt} V (illustrative)`} />
            <div className="border-t border-[var(--line)] pt-3 text-xs font-semibold uppercase tracking-wide text-[var(--ink-3)]">Key parameters</div>
            <Slider label="Channel length L" value={L} min={0.5} max={3} step={0.1} onChange={setL} format={(v) => `${v.toFixed(1)} µm`} />
            <Slider label="Channel width W" value={Wd} min={1} max={10} step={0.5} onChange={setWd} format={(v) => `${v.toFixed(1)} µm`} />
            <Slider label="Gate oxide t_ox" value={tox} min={5} max={50} step={1} onChange={setTox} format={(v) => `${v} nm`} />
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel p-4">
          <h3 className="mb-2 text-sm font-semibold">Drain current vs gate voltage (illustrative)</h3>
          <Plot xDomain={[-5, 5]} yDomain={[0, iMax * 1.05]} xLabel="V_GS (V)" yLabel="I_D (a.u.)" series={[{ points: ivCurve }]} marker={{ x: vgs, y: iNow }} height={220} />
          <p className="mt-1 text-xs text-[var(--ink-3)]">Current only flows past V_T. A wider (W↑) or shorter (L↓) channel carries more current.</p>
        </section>
        <section className="panel p-4">
          <h3 className="mb-3 text-sm font-semibold">Top view: W × L</h3>
          <svg viewBox="0 0 260 160" className="mx-auto h-auto w-full max-w-sm">
            <rect x={40} y={80 - Wd * 6} width={180} height={Wd * 12} fill={MATERIALS[sd].fill} opacity={0.8} />
            <rect x={130 - L * 12} y={80 - Wd * 6 - 12} width={L * 24} height={Wd * 12 + 24} fill={MATERIALS.poly.fill} opacity={0.9} />
            <text x={130} y={80 - Wd * 6 - 16} textAnchor="middle" className="svg-label">poly gate</text>
            <text x={30} y={84} textAnchor="end" className="svg-label">W</text>
            <text x={130} y={156} textAnchor="middle" className="svg-label">L →</text>
          </svg>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-lg bg-[var(--panel-2)] p-2"><dt className="text-xs text-[var(--ink-3)]">Transistor area ∝ W·L</dt><dd className="font-mono font-semibold">{(Wd * L).toFixed(1)} µm²</dd></div>
            <div className="rounded-lg bg-[var(--panel-2)] p-2"><dt className="text-xs text-[var(--ink-3)]">Relative packing density</dt><dd className="font-mono font-semibold">{(8 / (Wd * L)).toFixed(2)}×</dd></div>
          </dl>
          <p className="mt-2 text-xs text-[var(--ink-3)]">Scaling down L, W and t_ox packs more transistors per chip, which raises circuit complexity.</p>
        </section>
      </div>
    </div>
  );
}
