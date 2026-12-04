"use client";
import { useState } from "react";
import CrossSection from "@/components/CrossSection";
import StepPlayer from "@/components/StepPlayer";
import { Legend } from "@/components/Controls";
import { MATERIALS, type MaterialId } from "@/lib/materials";
import { FLOW_H, FLOW_W, PMOS_STEPS } from "@/lib/pmosFlow";

const STAGES = [
  { name: "Isolation (LOCOS)", from: 0, to: 11 },
  { name: "Transistor", from: 12, to: 17 },
  { name: "Contacts & metal", from: 18, to: 25 },
  { name: "Passivation & pads", from: 26, to: 28 },
];
const LITHO = PMOS_STEPS.map((s, i) => (/lithography/i.test(s.title) ? i : -1)).filter((i) => i >= 0);
const LEGEND: MaterialId[] = ["si", "ntype", "ptype", "sio2", "nitride", "poly", "bpsg", "al", "resist"];
const LEGEND_LABEL: Partial<Record<MaterialId, string>> = { ntype: "n⁺ (channel stop)", ptype: "p⁺ (source/drain)", nitride: "Si₃N₄ / passivation", si: "n-Si" };

export function Flow() {
  const [i, setI] = useState(0);
  const step = PMOS_STEPS[i];
  const maskNo = LITHO.indexOf(i);
  return (
      <StepPlayer
        steps={PMOS_STEPS}
        index={i}
        onIndex={setI}
        intervalMs={3200}
        render={(s) => {
          const st = PMOS_STEPS[s];
          return (
            <div>
              <CrossSection layers={st.layers} width={FLOW_W} height={FLOW_H} ariaLabel={`PMOS cross-section after: ${st.title}`}>
                {st.beam &&
                  [40, 120, 200, 280, 360, 440].map((x) => (
                    <g key={x}>
                      <line x1={x} y1={2} x2={x} y2={20} stroke="var(--warn)" strokeWidth={2} markerEnd="url(#pmos-ion)" />
                    </g>
                  ))}
                {st.beam && <text x={FLOW_W - 6} y={14} textAnchor="end" className="svg-label-strong" fill="var(--warn)">{st.beam} implant</text>}
                <defs>
                  <marker id="pmos-ion" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--warn)" /></marker>
                </defs>
                {st.labels?.map((l) => (
                  <text key={l.text + l.x} x={l.x} y={l.y} textAnchor={l.anchor ?? "start"} className="svg-label-strong">{l.text}</text>
                ))}
              </CrossSection>
              <Legend items={LEGEND.map((m) => ({ label: LEGEND_LABEL[m] ?? MATERIALS[m].label, fill: MATERIALS[m].fill }))} />
            </div>
          );
        }}
        side={
          <div className="space-y-3 text-sm">
            <div className="font-medium">Jump to a stage</div>
            <div className="grid gap-1.5">
              {STAGES.map((g) => {
                const on = i >= g.from && i <= g.to;
                return (
                  <button
                    key={g.name}
                    onClick={() => setI(g.from)}
                    className={`rounded-lg border px-3 py-2 text-left transition ${on ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-[var(--line)] hover:bg-[var(--panel-2)]"}`}
                  >
                    <div className="font-medium">{g.name}</div>
                    <div className="text-xs text-[var(--ink-3)]">steps {g.from + 1}–{g.to + 1}</div>
                  </button>
                );
              })}
            </div>
            <div className="rounded-lg bg-[var(--panel-2)] p-3 text-xs text-[var(--ink-2)]">
              {maskNo >= 0 ? (
                <><b className="text-[var(--ink)]">Mask {maskNo + 1} of {LITHO.length}.</b> This flow needs {LITHO.length} masks: field, poly, contact, metal, pad.</>
              ) : (
                <>Lithography steps (masks): {LITHO.map((n) => n + 1).join(", ")}. Each pattern is followed by an etch or implant.</>
              )}
            </div>
            <div className="text-xs text-[var(--ink-3)]">Tip: use ← → keys. Current: {step.title}</div>
          </div>
        }
      />
  );
}

export function WhyOrder() {
  return (
      <section className="panel p-4 text-sm">
        <h3 className="mb-2 font-semibold">Why it's done this way</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><b>LOCOS isolation</b><p className="text-[var(--ink-2)]">Nitride blocks oxygen, so thick field oxide grows only between transistors. The channel-stop implant under it stops parasitic transistors forming.</p></div>
          <div><b>Self-aligned gate</b><p className="text-[var(--ink-2)]">The poly gate is patterned before the S/D implant, so it masks its own channel: source and drain line up with the gate with no alignment error.</p></div>
          <div><b>BPSG + reflow</b><p className="text-[var(--ink-2)]">B and P let the glass flow at 900–1000 °C to smooth steps for the metal (better step coverage); P also getters sodium.</p></div>
          <div><b>Alloy & passivation</b><p className="text-[var(--ink-2)]">Forming-gas alloy lowers contact resistance and interface states. Passivation seals the chip; only the bond pads are opened.</p></div>
        </div>
      </section>
  );
}
