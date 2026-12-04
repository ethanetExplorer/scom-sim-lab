"use client";

export function IcBasics() {
  return (
        <section className="panel max-w-3xl p-4 text-sm">
          <h3 className="mb-2 font-semibold">IC manufacturing at a glance</h3>
          <ol className="flex flex-wrap items-center gap-2">
            {["IC design", "Wafer fabrication", "Testing", "Packaging"].map((s, i, a) => (
              <li key={s} className="flex items-center gap-2">
                <span className="rounded-lg bg-[var(--panel-2)] px-2.5 py-1.5 font-medium">{s}</span>
                {i < a.length - 1 && <span className="text-[var(--ink-3)]">→</span>}
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[var(--ink-2)]">Fabrication itself is a repeated loop of <b>patterning, etching, doping, metallisation</b> and finally <b>passivation</b>.</p>
          <h4 className="mt-4 font-semibold">Why integrate?</h4>
          <p className="text-[var(--ink-2)]">Smaller size, lower power, higher reliability, better performance, and better protection of intellectual property.</p>
          <h4 className="mt-4 font-semibold">Why silicon?</h4>
          <p className="text-[var(--ink-2)]">Low cost and mature processing, plus a native oxide (SiO₂) that insulates well and gives excellent process control.</p>
        </section>
  );
}
