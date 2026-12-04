"use client";
import { useState } from "react";
import { Segmented } from "@/components/Controls";

const TECH = {
  bipolar: { name: "Bipolar", speed: 5, power: 5, density: 2, note: "High speed, but high power consumption limits how many fit on a chip." },
  mos: { name: "MOS (CMOS)", speed: 3, power: 1, density: 5, note: "Low power and high packing density: the mainstream choice for VLSI." },
  bicmos: { name: "BiCMOS", speed: 4.5, power: 3, density: 3.5, note: "Combines both: bipolar for fast drivers, MOS for dense low-power logic. More process steps." },
} as const;

function Bar({ label, v, good }: { label: string; v: number; good: "high" | "low" }) {
  return (
    <div className="grid grid-cols-[110px_1fr] items-center gap-2 text-sm">
      <span className="text-[var(--ink-2)]">{label}</span>
      <div className="h-2.5 rounded-full bg-[var(--panel-2)]">
        <div className="h-2.5 rounded-full transition-all" style={{ width: `${v * 20}%`, background: (good === "high" ? v >= 4 : v <= 2) ? "var(--good)" : v >= 4 && good === "low" ? "var(--bad)" : "var(--accent)" }} />
      </div>
    </div>
  );
}

export default function TechCompare() {
  const [k, setK] = useState<keyof typeof TECH>("mos");
  const t = TECH[k];
  return (
    <section className="panel p-4">
      <h3 className="mb-3 text-sm font-semibold">Mainstream IC technologies</h3>
      <Segmented value={k} onChange={setK} options={(Object.keys(TECH) as (keyof typeof TECH)[]).map((key) => ({ value: key, label: TECH[key].name }))} />
      <div className="mt-4 space-y-2">
        <Bar label="Speed" v={t.speed} good="high" />
        <Bar label="Power use" v={t.power} good="low" />
        <Bar label="Packing density" v={t.density} good="high" />
      </div>
      <p className="mt-3 text-sm text-[var(--ink-2)]">{t.note}</p>
    </section>
  );
}
