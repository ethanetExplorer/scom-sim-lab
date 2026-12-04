"use client";
import { useState } from "react";
import { SimFrame, Slider, Segmented } from "@/components/Controls";
import { anisotropy, etchRate, selectivity, uniformity } from "@/lib/etch";

type Calc = "er" | "uni" | "sel" | "ani";

const fmt = (v: number, d = 2) => (Number.isFinite(v) ? Number(v.toFixed(d)).toLocaleString() : "∞");

export default function EtchCalc() {
  const [calc, setCalc] = useState<Calc>("er");
  const [thick, setThick] = useState(5000);
  const [time, setTime] = useState(2);
  const [maxER, setMax] = useState(1100);
  const [minER, setMin] = useState(900);
  const [erA, setErA] = useState(600);
  const [erB, setErB] = useState(30);
  const [lat, setLat] = useState(20);
  const [vert, setVert] = useState(100);

  let formula: React.ReactNode, working: string, result: string, note: string, sliders: React.ReactNode;
  if (calc === "er") {
    sliders = (
      <>
        <Slider label="Thickness removed" value={thick} min={500} max={20000} step={500} onChange={setThick} format={(v) => `${v} Å`} />
        <Slider label="Etch time" value={time} min={0.5} max={10} step={0.5} onChange={setTime} format={(v) => `${v} min`} />
      </>
    );
    formula = <>ER = thickness removed / etch time</>;
    working = `ER = ${thick} Å / ${time} min`;
    result = `${fmt(etchRate(thick, time), 0)} Å/min`;
    note = "Etch rate determines throughput: a faster rate means more wafers per hour.";
  } else if (calc === "uni") {
    sliders = (
      <>
        <Slider label="Max ER (across wafer)" value={maxER} min={100} max={2000} step={10} onChange={(v) => { setMax(v); if (v < minER) setMin(v); }} format={(v) => `${v} Å/min`} />
        <Slider label="Min ER (across wafer)" value={minER} min={100} max={2000} step={10} onChange={(v) => { setMin(v); if (v > maxER) setMax(v); }} format={(v) => `${v} Å/min`} />
      </>
    );
    formula = <>Uniformity = (Max ER − Min ER) / (Max ER + Min ER) × 100%</>;
    working = `= (${maxER} − ${minER}) / (${maxER} + ${minER}) × 100%`;
    result = `${fmt(uniformity(maxER, minER))}%`;
    note = "Measured at several points across the wafer. A smaller percentage means a more uniform etch.";
  } else if (calc === "sel") {
    sliders = (
      <>
        <Slider label="ER of film being etched" value={erA} min={50} max={2000} step={10} onChange={setErA} format={(v) => `${v} Å/min`} />
        <Slider label="ER of mask / underlayer" value={erB} min={5} max={1000} step={5} onChange={setErB} format={(v) => `${v} Å/min`} />
      </>
    );
    formula = <>Selectivity = ER(film) / ER(other material)</>;
    working = `= ${erA} / ${erB}`;
    result = `${fmt(selectivity(erA, erB), 1)} : 1`;
    note = "High selectivity: the etch removes the film but barely touches the mask or the layer underneath. Wet etch is very selective; physical sputtering is not.";
  } else {
    sliders = (
      <>
        <Slider label="Lateral etch rate" value={lat} min={0} max={200} step={1} onChange={(v) => setLat(Math.min(v, vert))} format={(v) => `${v} Å/min`} />
        <Slider label="Vertical etch rate" value={vert} min={10} max={200} step={1} onChange={(v) => { setVert(v); if (lat > v) setLat(v); }} format={(v) => `${v} Å/min`} />
      </>
    );
    formula = <>Degree of anisotropy = 1 − lateral ER / vertical ER</>;
    working = `= 1 − ${lat} / ${vert}`;
    const a = anisotropy(lat, vert);
    result = fmt(a, 2);
    note = a >= 0.999 ? "Perfectly anisotropic (L = 0): vertical walls only." : a <= 0.001 ? "Isotropic (L = 1): same rate in every direction, like a wet etch." : "Anisotropic (0 < L < 1): mostly vertical, some undercut.";
  }

  return (
    <SimFrame
      title="Etch calculators (slide formulas)"
      figure={
        <div className="space-y-3">
          <Segmented<Calc>
            value={calc}
            onChange={setCalc}
            options={[
              { value: "er", label: "Etch rate" },
              { value: "uni", label: "Uniformity" },
              { value: "sel", label: "Selectivity" },
              { value: "ani", label: "Anisotropy" },
            ]}
          />
          <div className="rounded-lg bg-[var(--panel-2)] p-4 font-mono text-sm leading-7">
            <div className="text-[var(--ink-2)]">{formula}</div>
            <div>{working}</div>
            <div className="text-lg font-semibold text-[var(--accent)]">= {result}</div>
          </div>
          <p className="text-sm text-[var(--ink-2)]">{note}</p>
        </div>
      }
      controls={sliders}
    />
  );
}
