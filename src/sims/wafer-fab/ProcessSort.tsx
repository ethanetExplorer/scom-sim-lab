"use client";
import { useState } from "react";

const CATS = ["Layering", "Patterning", "Doping", "Heat treatment"] as const;
type Cat = (typeof CATS)[number];
const ITEMS: { s: string; c: Cat }[] = [
  { s: "Thermal oxidation", c: "Layering" },
  { s: "Sputter aluminium", c: "Layering" },
  { s: "LPCVD silicon nitride", c: "Layering" },
  { s: "Photolithography", c: "Patterning" },
  { s: "Etch contact holes", c: "Patterning" },
  { s: "Ion implantation", c: "Doping" },
  { s: "Diffusion pre-deposition", c: "Doping" },
  { s: "Anneal at ~1000 °C after implant", c: "Heat treatment" },
  { s: "Sinter at ~450 °C after metal", c: "Heat treatment" },
  { s: "Epitaxial Si growth", c: "Layering" },
];

export default function ProcessSort() {
  const [ans, setAns] = useState<Record<number, Cat>>({});
  const score = Object.entries(ans).filter(([i, c]) => ITEMS[+i].c === c).length;
  return (
    <section className="panel p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold">Sort the step into its process category</h3>
        <span className="font-mono text-sm">
          {score}/{ITEMS.length}{" "}
          <button className="ml-2 text-xs text-[var(--accent)] underline" onClick={() => setAns({})}>reset</button>
        </span>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        {ITEMS.map((it, i) => {
          const a = ans[i];
          return (
            <div key={i} className="rounded-lg border border-[var(--line)] p-2.5">
              <div className="mb-2 text-sm font-medium">{it.s}</div>
              <div className="flex flex-wrap gap-1">
                {CATS.map((c) => {
                  const chosen = a === c;
                  const cls = !a ? "border-[var(--line)] hover:border-[var(--accent)]" : c === it.c ? "border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_14%,transparent)]" : chosen ? "border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_10%,transparent)]" : "border-[var(--line)] opacity-40";
                  return (
                    <button key={c} disabled={!!a} onClick={() => setAns((p) => ({ ...p, [i]: c }))} className={`rounded-md border px-2 py-1 text-xs ${cls}`}>
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
