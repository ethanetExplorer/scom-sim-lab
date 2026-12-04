"use client";
import Implanter from "./Implanter";
import { IMPLANT_ISSUES } from "./issues";

const compare: [string, string, string][] = [
  ["Temperature", "High-temperature process", "Low-temperature process (anneal afterwards)"],
  ["Control", "Dose and junction depth hard to control; poor Rs uniformity", "Dose and depth accurately controlled and repeatable"],
  ["Profile", "Isotropic: lateral (side) diffusion under the mask", "Anisotropic: little lateral spread"],
  ["Masking", "Oxide mask", "Photoresist, oxide, nitride or poly"],
  ["Problems", "Lateral diffusion (stray capacitance), dislocations from high temperature", "Crystal damage, channeling, shadowing, wafer charging"],
  ["Used for", "Deep junctions, e.g. wells (drive-in)", "Most doping steps in modern ICs"],
];


export function Compare() {
  return (
      <section className="panel overflow-x-auto p-4 text-sm">
        <h3 className="mb-2 font-semibold">Diffusion vs ion implantation</h3>
        <table className="w-full min-w-[480px] border-collapse">
          <thead><tr className="text-left text-[var(--ink-3)]"><th className="py-1.5 pr-3 font-medium"></th><th className="py-1.5 pr-3 font-medium">Diffusion</th><th className="py-1.5 font-medium">Ion implantation</th></tr></thead>
          <tbody>
            {compare.map(([k, a, b]) => (
              <tr key={k} className="border-t border-[var(--line)] align-top"><td className="py-1.5 pr-3 font-medium">{k}</td><td className="py-1.5 pr-3 text-[var(--ink-2)]">{a}</td><td className="py-1.5 text-[var(--ink-2)]">{b}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
  );
}

export function ImplanterTab() {
  return (
    <>
      <Implanter />
      <section className="panel p-4 text-sm">
        <h3 className="mb-2 font-semibold">Implant issues & fixes</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {IMPLANT_ISSUES.map(([n, p, f]) => (
            <div key={n} className="rounded-lg bg-[var(--panel-2)] p-3"><b>{n}</b><p className="text-[var(--ink-2)]">{p}</p><p className="mt-1"><span className="text-[var(--good)]">Fix:</span> {f}</p></div>
          ))}
        </div>
        <h3 className="mb-2 mt-4 font-semibold">Measuring the implant</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-[var(--panel-2)] p-3"><b>Four-point probe (sheet resistance)</b><p className="text-[var(--ink-2)]">Needs annealing first; cannot measure through dielectric layers; not used on product wafers.</p></div>
          <div className="rounded-lg bg-[var(--panel-2)] p-3"><b>Thermal-wave</b><p className="text-[var(--ink-2)]">Measures implant damage indirectly. No anneal needed, works through oxide or nitride, usable on product wafers.</p></div>
        </div>
      </section>
    </>
  );
}
