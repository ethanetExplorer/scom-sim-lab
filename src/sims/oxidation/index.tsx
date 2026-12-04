"use client";

export function DryWet() {
  return (
      <section className="grid gap-4 md:grid-cols-2">
        <div className="panel p-4 text-sm">
          <h3 className="mb-2 font-semibold">Dry vs wet oxidation</h3>
          <table className="w-full text-left">
            <thead className="text-xs text-[var(--ink-3)]"><tr><th className="py-1"></th><th>Dry (O₂)</th><th>Wet (steam)</th></tr></thead>
            <tbody className="[&_td]:py-1.5 [&_tr]:border-t [&_tr]:border-[var(--line)]">
              <tr><td className="text-[var(--ink-3)]">Growth rate</td><td>Slow</td><td>Fast</td></tr>
              <tr><td className="text-[var(--ink-3)]">Oxide quality</td><td>High (dense)</td><td>Lower</td></tr>
              <tr><td className="text-[var(--ink-3)]">Typical use</td><td>Thin gate oxide</td><td>Thick field / masking oxide</td></tr>
            </tbody>
          </table>
        </div>
        <div className="panel p-4 text-sm">
          <h3 className="mb-2 font-semibold">What else changes the oxidation rate?</h3>
          <ul className="list-disc space-y-1 pl-5 text-[var(--ink-2)]">
            <li>Crystal orientation</li>
            <li>Dopant concentration</li>
            <li>Moisture</li>
            <li>Pressure (high-pressure oxidation is faster)</li>
            <li>Halogens (chlorine)</li>
          </ul>
          <p className="mt-2 text-[var(--ink-2)]">
            <b>Furnaces:</b> horizontal tubes have a larger footprint; vertical furnaces are smaller with higher throughput and better uniformity.
          </p>
        </div>
      </section>
  );
}
