"use client";
import StepCoverage from "./StepCoverage";

export function Coverage() {
  return (
    <>
      <StepCoverage />
      <section className="panel p-4 text-sm">
        <h3 className="mb-2 font-semibold">Evaporation vs sputtering</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left">
            <thead className="text-xs text-[var(--ink-3)]"><tr><th className="py-1"></th><th>Evaporation</th><th>Sputtering</th></tr></thead>
            <tbody className="[&_td]:py-1.5 [&_tr]:border-t [&_tr]:border-[var(--line)]">
              <tr><td className="text-[var(--ink-3)]">How atoms are freed</td><td>Heat (resistive or e-beam)</td><td>Ar⁺ ion bombardment (momentum transfer)</td></tr>
              <tr><td className="text-[var(--ink-3)]">Environment</td><td>High vacuum</td><td>Low-pressure Ar plasma</td></tr>
              <tr><td className="text-[var(--ink-3)]">Step coverage</td><td>Poor (line-of-sight)</td><td>Better</td></tr>
              <tr><td className="text-[var(--ink-3)]">Alloys / dielectrics</td><td>Limited</td><td>Yes (RF for insulators)</td></tr>
              <tr><td className="text-[var(--ink-3)]">Equipment</td><td>Simpler</td><td>More complex, preferred in fabs</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
