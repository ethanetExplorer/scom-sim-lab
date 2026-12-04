"use client";
import { useState } from "react";
import { Segmented } from "@/components/Controls";
import { MATERIALS as M } from "@/lib/materials";

type K = "ap" | "lp" | "pe";
const R = {
  ap: { name: "APCVD", pressure: "Atmospheric (no vacuum pump)", temp: "~400 °C", mfp: "Short", cov: { top: 16, side: 4, bot: 7 }, coverage: "Poor", quality: "Low density, porous oxide", pros: "Simple reactor, high deposition rate, batch → high throughput", cons: "Poor step coverage and uniformity; largely superseded", uses: "Doped/undoped oxide: PSG, BSG, BPSG", overAl: true },
  lp: { name: "LPCVD", pressure: "Low: 0.1 – 10 torr", temp: "600 – 700 °C", mfp: "Long", cov: { top: 12, side: 11, bot: 12 }, coverage: "Excellent", quality: "High quality", pros: "Excellent step coverage & uniformity (longer mean free path), batch processing", cons: "Temperature too high for some steps (Al melts at 660 °C)", uses: "Poly, nitride, liner oxide, tungsten", overAl: false },
  pe: { name: "PECVD", pressure: "Low, with RF plasma", temp: "250 – 350 °C", mfp: "Long", cov: { top: 12, side: 8, bot: 10 }, coverage: "Good", quality: "Good", pros: "Low temperature (plasma supplies part of the energy), good coverage & uniformity", cons: "Particulate contamination", uses: "Passivation oxide / nitride over aluminium", overAl: true },
} as const;

const SCENARIOS: { q: string; a: K; why: string }[] = [
  { q: "Final passivation nitride on top of the aluminium interconnect", a: "pe", why: "Al melts at 660 °C, so you need the low-temperature PECVD (250–350 °C)." },
  { q: "Polysilicon for the MOSFET gate (before any metal)", a: "lp", why: "No metal yet, so high temperature is fine. LPCVD gives excellent uniformity and coverage." },
  { q: "BPSG layer, fast and cheap, coverage not critical", a: "ap", why: "APCVD is simple with a high deposition rate and is used for PSG/BSG/BPSG." },
  { q: "Silicon nitride mask before field oxidation", a: "lp", why: "Front-end, no metal: LPCVD nitride (DCS + NH₃, ~725 °C) gives high quality." },
];

export default function ReactorCompare() {
  const [k, setK] = useState<K>("ap");
  const r = R[k];
  const [qi, setQi] = useState(0);
  const [pick, setPick] = useState<K | null>(null);
  const s = SCENARIOS[qi];
  const { top, side, bot } = r.cov;
  return (
    <div className="space-y-6">
      <section className="panel overflow-hidden">
        <h3 className="border-b border-[var(--line)] px-4 py-2.5 text-sm font-semibold">APCVD vs LPCVD vs PECVD</h3>
        <div className="grid lg:grid-cols-[1fr_320px]">
          <div className="p-4">
            <svg viewBox="0 0 520 210" className="h-auto w-full" role="img" aria-label={`${r.name} step coverage`}>
              <rect x={40} y={160} width={440} height={50} fill={M.si.fill} />
              <path d="M40 70 H190 V160 H40 Z M330 70 H480 V160 H330 Z" fill={M.al.fill} />
              <path
                d={`M40 ${70 - top} H${190 + side} V${160 - bot} H${330 - side} V${70 - top} H480 V70 H330 V160 H190 V70 H40 Z`}
                fill={M.sio2.fill}
                stroke="rgba(0,0,0,.3)"
              />
              {k === "ap" && <path d={`M190 ${70 - top} q ${side + 14} 0 ${side + 14} 14 M330 ${70 - top} q ${-side - 14} 0 ${-side - 14} 14`} fill={M.sio2.fill} stroke="rgba(0,0,0,.3)" />}
              <text x={44} y={100} className="svg-label">metal step</text>
              <text x={200} y={46} className="svg-label-strong">deposited film: {r.coverage.toLowerCase()} coverage</text>
              <text x={44} y={202} className="svg-label">substrate</text>
            </svg>
            <div className={`mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${r.overAl ? "bg-[color-mix(in_srgb,var(--good)_14%,transparent)] text-[var(--good)]" : "bg-[color-mix(in_srgb,var(--bad)_12%,transparent)] text-[var(--bad)]"}`}>
              {r.overAl ? "✓ Safe over aluminium" : "✗ Too hot for aluminium (melts 660 °C)"}
            </div>
          </div>
          <div className="space-y-3 border-t border-[var(--line)] p-4 text-sm lg:border-l lg:border-t-0">
            <Segmented value={k} onChange={setK} options={[{ value: "ap", label: "APCVD" }, { value: "lp", label: "LPCVD" }, { value: "pe", label: "PECVD" }]} />
            <dl className="grid grid-cols-[96px_1fr] gap-x-2 gap-y-1.5">
              <dt className="text-[var(--ink-3)]">Pressure</dt><dd>{r.pressure}</dd>
              <dt className="text-[var(--ink-3)]">Temperature</dt><dd>{r.temp}</dd>
              <dt className="text-[var(--ink-3)]">Mean free path</dt><dd>{r.mfp}</dd>
              <dt className="text-[var(--ink-3)]">Film quality</dt><dd>{r.quality}</dd>
              <dt className="text-[var(--good)]">Advantages</dt><dd>{r.pros}</dd>
              <dt className="text-[var(--bad)]">Disadvantages</dt><dd>{r.cons}</dd>
              <dt className="text-[var(--ink-3)]">Used for</dt><dd>{r.uses}</dd>
            </dl>
          </div>
        </div>
      </section>

      <section className="panel p-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Pick the technique</h3>
          <span className="font-mono text-xs text-[var(--ink-3)]">{qi + 1}/{SCENARIOS.length}</span>
        </div>
        <p className="mb-3">{s.q}</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(R) as K[]).map((key) => {
            const state = pick === null ? "" : key === s.a ? "border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_12%,transparent)]" : key === pick ? "border-[var(--bad)]" : "opacity-50";
            return (
              <button key={key} disabled={pick !== null} onClick={() => setPick(key)} className={`rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-medium ${state}`}>
                {R[key].name}
              </button>
            );
          })}
          {pick !== null && (
            <button className="ml-auto text-sm text-[var(--accent)] underline" onClick={() => { setPick(null); setQi((qi + 1) % SCENARIOS.length); }}>
              Next scenario →
            </button>
          )}
        </div>
        {pick !== null && <p className={`mt-3 text-sm ${pick === s.a ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>{pick === s.a ? "Correct. " : `It's ${R[s.a].name}. `}<span className="text-[var(--ink-2)]">{s.why}</span></p>}
      </section>
    </div>
  );
}
