"use client";
import RieSteps from "./RieSteps";

const rows: [string, string, string][] = [
  ["Profile", "Isotropic: undercuts the mask", "Anisotropic: vertical walls (RIE)"],
  ["Selectivity", "High", "Poor (ions also hit the mask/underlayer)"],
  ["Smallest features", "Poor for small geometries", "Good for small geometries"],
  ["Equipment / throughput", "Simple, high throughput (batch)", "Complex equipment, lower throughput"],
  ["Chemicals", "Many chemicals; high chemical & disposal cost", "Low gas use; easy by-product disposal"],
  ["Other problems", "Resist adhesion problems", "Oxide charging and ion damage"],
  ["Methods", "Immersion, spray", "Sputter (ion-beam milling), plasma, RIE, chemical dry etch"],
];

export function WetDry() {
  return (
      <section className="panel overflow-x-auto p-4 text-sm">
        <h3 className="mb-2 font-semibold">Wet vs dry etch</h3>
        <table className="w-full min-w-[480px] border-collapse">
          <thead>
            <tr className="text-left text-[var(--ink-3)]">
              <th className="py-1.5 pr-3 font-medium"></th>
              <th className="py-1.5 pr-3 font-medium">Wet (chemical)</th>
              <th className="py-1.5 font-medium">Dry (plasma)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([k, w, d]) => (
              <tr key={k} className="border-t border-[var(--line)] align-top">
                <td className="py-1.5 pr-3 font-medium">{k}</td>
                <td className="py-1.5 pr-3 text-[var(--ink-2)]">{w}</td>
                <td className="py-1.5 text-[var(--ink-2)]">{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-[var(--ink-2)]">
          Wet etch works best <b>reaction-rate limited</b>; stirring/agitation thins the boundary layer so fresh etchant reaches the surface.
          High-aspect-ratio structures (e.g. DRAM trench capacitors) need plasma etch.
        </p>
      </section>
  );
}

export function RieCmp() {
  return (
    <>
      <RieSteps />
      <section className="panel p-4 text-sm">
        <h3 className="mb-2 font-semibold">CMP (chemical mechanical planarisation)</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <div><b>How</b><p className="text-[var(--ink-2)]">Wafer held face-down in a carrier head against a rotating pad, with an abrasive chemical slurry. Chemistry softens, abrasion removes. Endpoint detection stops it.</p></div>
          <div><b>Why</b><p className="text-[var(--ink-2)]">Flattens the surface (global planarisation) so lithography depth of focus and later layers work, e.g. Cu damascene and oxide fill.</p></div>
          <div><b>Defects</b><p className="text-[var(--ink-2)]"><b>Dishing</b> (soft metal hollowed in wide lines), <b>erosion</b> (dense areas thinned), <b>scratches</b>, residual slurry.</p></div>
        </div>
      </section>
    </>
  );
}
