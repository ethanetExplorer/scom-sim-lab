"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { MATERIALS } from "@/lib/materials";

type ChargeId = "Qf" | "Qm" | "Qit" | "Qot";

const INFO: Record<ChargeId, { name: string; where: string; cause: string; fix: string; color: string }> = {
  Qf: {
    name: "Fixed oxide charge",
    where: "Within ~25 Å of the Si–SiO₂ interface. Always positive and fixed.",
    cause: "Structural defects. Depends on oxidation ambient, temperature, cooling conditions and wafer orientation.",
    fix: "Grow the oxide at high temperature (e.g. 1100 °C): lowest Qf.",
    color: "#e2564b",
  },
  Qm: {
    name: "Mobile ionic charge",
    where: "Anywhere in the oxide; drifts under an applied electric field.",
    cause: "Ionised alkali metals (Na⁺, K⁺). Can make the threshold voltage V_T drift over time.",
    fix: "Add chlorine-containing gases (TCA, DCE, HCl, Cl₂) during oxidation to tie up the ions.",
    color: "#d08a1f",
  },
  Qit: {
    name: "Interface trapped charge",
    where: "Exactly at the Si–SiO₂ interface. Can be + or −.",
    cause: "Dangling bonds at the interface. Charges/discharges more easily than oxide traps.",
    fix: "Sinter Al-coated wafers at 400 °C for 20 min in forming gas (H₂/N₂): H atoms passivate the dangling bonds.",
    color: "#7b5cd6",
  },
  Qot: {
    name: "Oxide trapped charge",
    where: "In the bulk of the oxide. Can be + or −.",
    cause: "Bulk traps from moisture during oxidation or from ionising radiation.",
    fix: "Post-oxidation anneal in an inert gas (N₂ or Ar), e.g. 20 min at the oxidation temperature.",
    color: "#1f8a8a",
  },
};

const W = 520, H = 220, ifaceY = 150, oxTop = 40;

export default function OxideCharges() {
  const [sel, setSel] = useState<ChargeId>("Qm");
  const [field, setField] = useState(false);
  const info = INFO[sel];

  const glyph = (id: ChargeId, x: number, y: number, sign: string, key: string, mobile = false) => (
    <motion.g
      key={key}
      onClick={() => setSel(id)}
      style={{ cursor: "pointer" }}
      animate={mobile ? { y: field ? ifaceY - 18 - y : 0 } : undefined}
      transition={{ duration: 1.6, ease: "easeInOut" }}
    >
      <circle cx={x} cy={y} r={sel === id ? 9 : 7.5} fill={INFO[id].color} opacity={sel === id ? 1 : 0.75} />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff">{sign}</text>
    </motion.g>
  );

  return (
    <section className="panel overflow-hidden">
      <h3 className="border-b border-[var(--line)] px-4 py-2.5 text-sm font-semibold">Oxide charges: click a charge</h3>
      <div className="grid lg:grid-cols-[1fr_300px]">
        <div className="p-3 sm:p-4">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Oxide charge locations">
            <rect x={0} y={oxTop - 22} width={W} height={22} fill={MATERIALS.al.fill} />
            <text x={8} y={oxTop - 7} className="svg-label">gate (metal)</text>
            <rect x={0} y={oxTop} width={W} height={ifaceY - oxTop} fill={MATERIALS.sio2.fill} />
            <rect x={0} y={ifaceY} width={W} height={H - ifaceY} fill={MATERIALS.si.fill} />
            <line x1={0} x2={W} y1={ifaceY} y2={ifaceY} stroke="var(--ink)" strokeWidth={1.5} />
            <text x={W - 8} y={ifaceY - 6} textAnchor="end" className="svg-label">Si–SiO₂ interface</text>
            <text x={8} y={oxTop + 16} className="svg-label">SiO₂</text>
            <text x={8} y={H - 10} className="svg-label">Si</text>
            {field && <text x={W / 2} y={oxTop + 16} textAnchor="middle" className="svg-label-strong">+V on gate → E-field pushes Na⁺/K⁺ down ↓</text>}
            {[150, 230, 310, 390].map((x, i) => glyph("Qf", x, ifaceY - 9, "+", `f${i}`))}
            {[110, 200, 290, 380, 460].map((x, i) => glyph("Qit", x, ifaceY, i % 2 ? "−" : "+", `it${i}`))}
            {[90, 260, 430].map((x, i) => glyph("Qot", x, 95 + (i % 2) * 18, i % 2 ? "−" : "+", `ot${i}`))}
            {[170, 345, 480].map((x, i) => glyph("Qm", x, 62 + (i % 2) * 10, "+", `m${i}`, true))}
          </svg>
          <div className="mt-2 flex flex-wrap gap-2">
            {(Object.keys(INFO) as ChargeId[]).map((id) => (
              <button
                key={id}
                onClick={() => setSel(id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${sel === id ? "border-[var(--ink)] font-semibold" : "border-[var(--line)]"}`}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: INFO[id].color }} />
                {id}
              </button>
            ))}
            <button onClick={() => setField((f) => !f)} className="ml-auto rounded-full border border-[var(--line)] px-2.5 py-1 text-xs hover:border-[var(--accent)]">
              {field ? "Remove gate bias" : "Apply gate bias"}
            </button>
          </div>
        </div>
        <div className="space-y-3 border-t border-[var(--line)] p-4 text-sm lg:border-l lg:border-t-0">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: info.color }} />
            <span className="font-mono font-semibold">{sel}</span>
            <span className="font-semibold">{info.name}</span>
          </div>
          <div><div className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-3)]">Where</div>{info.where}</div>
          <div><div className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-3)]">Cause</div>{info.cause}</div>
          <div className="rounded-lg bg-[var(--accent-soft)] p-3"><div className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">How to reduce</div>{info.fix}</div>
        </div>
      </div>
    </section>
  );
}
