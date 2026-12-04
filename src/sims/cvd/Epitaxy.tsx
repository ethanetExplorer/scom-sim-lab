"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Segmented } from "@/components/Controls";

export default function Epitaxy() {
  const [k, setK] = useState<"homo" | "hetero">("homo");
  const cols = 12, sp = 34;
  const sub = Array.from({ length: 4 * cols }, (_, i) => ({ x: 30 + (i % cols) * sp, y: 200 - Math.floor(i / cols) * 26 }));
  // hetero: larger natural lattice squeezed horizontally to match → stretched vertically (strain)
  const epi = Array.from({ length: 3 * cols }, (_, i) => ({ x: 30 + (i % cols) * sp, y: 96 - Math.floor(i / cols) * (k === "hetero" ? 32 : 26) }));
  return (
    <section className="panel overflow-hidden">
      <h3 className="border-b border-[var(--line)] px-4 py-2.5 text-sm font-semibold">Epitaxy: growing single crystal on single crystal</h3>
      <div className="grid lg:grid-cols-[1fr_320px]">
        <div className="p-4">
          <svg viewBox="0 0 440 230" className="h-auto w-full" role="img" aria-label={`${k}epitaxy lattice`}>
            {sub.map((p, i) => <circle key={`s${i}`} cx={p.x} cy={p.y} r={8} fill="var(--m-si)" />)}
            <line x1={10} x2={430} y1={110} y2={110} stroke="var(--ink-3)" strokeDasharray="4 4" />
            {epi.map((p, i) => (
              <motion.circle key={`e${k}${i}`} cx={p.x} r={8} fill={k === "homo" ? "var(--m-si)" : "var(--m-cu)"} stroke={k === "homo" ? "var(--accent)" : "none"} strokeWidth={2} initial={{ cy: p.y - 40, opacity: 0 }} animate={{ cy: p.y, opacity: 1 }} transition={{ delay: (Math.floor(i / cols) * 0.4) + (i % cols) * 0.02 }} />
            ))}
            <text x={432} y={216} textAnchor="end" className="svg-label">Si substrate</text>
            <text x={432} y={24} textAnchor="end" className="svg-label">{k === "homo" ? "epi Si (same lattice)" : "e.g. SiGe: strained to match"}</text>
          </svg>
        </div>
        <div className="space-y-3 border-t border-[var(--line)] p-4 text-sm lg:border-l lg:border-t-0">
          <Segmented value={k} onChange={setK} options={[{ value: "homo", label: "Homoepitaxy" }, { value: "hetero", label: "Heteroepitaxy" }]} />
          <p className="text-[var(--ink-2)]">
            {k === "homo"
              ? "Same material as the substrate (Si on Si). The new layer continues the crystal seamlessly, but you can dope it differently, e.g. a lightly doped layer on a heavily doped substrate."
              : "A different material on the substrate. Its atoms are forced to line up with the substrate, straining the lattice. Strain boosts carrier mobility: bandgap engineering."}
          </p>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-3)]">Used for</div>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-[var(--ink-2)]">
              <li>Abrupt doping profiles and <b>buried layers</b> (bipolar: lower collector resistance)</li>
              <li>Reducing <b>latch-up</b> in CMOS (thin lightly doped epi on heavily doped substrate)</li>
              <li><b>Strained lattices</b> / bandgap engineering</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
