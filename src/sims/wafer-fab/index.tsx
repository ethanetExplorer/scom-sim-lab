"use client";
import ProcessSort from "./ProcessSort";

const STAGES = [
  { n: 1, t: "Material preparation", d: "Purify raw silicon: sand → MGS → EGS." },
  { n: 2, t: "Wafer preparation", d: "Grow single crystal, slice, grind, polish 4″–12″ wafers." },
  { n: 3, t: "Wafer fabrication", d: "Build ICs on the surface: layering, patterning, doping, heat treatment." },
  { n: 4, t: "Assembly & packaging", d: "Test chips on the wafer, dice (cut), and package them." },
];

export function IcStages() {
  return (
    <>
      <section>
        <h3 className="mb-3 text-lg font-semibold">Four stages of IC manufacturing</h3>
        <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {STAGES.map((s) => (
            <li key={s.n} className="panel relative p-4 text-sm">
              <span className="font-mono text-2xl font-bold text-[var(--accent)]">{s.n}</span>
              <div className="mt-1 font-semibold">{s.t}</div>
              <p className="text-[var(--ink-2)]">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>
      <ProcessSort />
    </>
  );
}
