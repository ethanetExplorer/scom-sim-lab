"use client";
import ReactorCompare from "./ReactorCompare";

export function Reactors() {
  return (
    <>
      <ReactorCompare />
      <section className="panel p-4 text-sm">
        <h3 className="mb-2 font-semibold">Typical CVD layers</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <div><b>Polysilicon</b><p className="text-[var(--ink-2)]">SiH₄ at ~620 °C (LPCVD). Gate electrodes and interconnect. Bigger grains → lower resistance.</p></div>
          <div><b>Silicon nitride</b><p className="text-[var(--ink-2)]">DCS + NH₃ at ~725 °C. Better than SiO₂ as a barrier to water and sodium, and mechanically stronger: final passivation, active-area mask.</p></div>
          <div><b>Oxides & others</b><p className="text-[var(--ink-2)]">PSG, BSG, BPSG (reflow for planarisation), low-k dielectrics, metals (W, Cu), silicides, barriers (TiN, TaN).</p></div>
        </div>
      </section>
    </>
  );
}
