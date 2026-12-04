"use client";
import { useState } from "react";
import { SimFrame } from "@/components/Controls";

const PARTS = [
  { id: "source", x: 20, y: 150, w: 80, h: 50, name: "Ion source", text: "Feed gas (e.g. a phosphorus or boron compound) is ionised by electric and magnetic fields to make the ions you want." },
  { id: "magnet", x: 130, y: 120, w: 90, h: 80, name: "Mass analyser magnet", text: "The magnetic field bends ions by their mass-to-charge ratio. Only the wanted ions bend 90° into the accelerator; others are deflected and removed." },
  { id: "accel", x: 145, y: 20, w: 60, h: 80, name: "Accelerator column", text: "Accelerates the selected ions to the required energy (roughly 10–400 keV). Energy sets how deep they go." },
  { id: "focus", x: 240, y: 30, w: 60, h: 40, name: "Focusing unit", text: "Electrostatic and magnetic lenses keep the beam tight and well-defined." },
  { id: "scan", x: 320, y: 30, w: 60, h: 40, name: "Scanning unit", text: "Vertical and horizontal scanners sweep the small beam across the whole wafer for uniform dose." },
  { id: "wafer", x: 410, y: 15, w: 70, h: 70, name: "Wafer & dose integration", text: "Robots load/unload wafers (kept ~20–25 °C). A Faraday cup measures beam current; integrating it gives the dose (ions/cm²)." },
];

export default function Implanter() {
  const [sel, setSel] = useState("magnet");
  const part = PARTS.find((p) => p.id === sel)!;
  return (
    <SimFrame
      title="Inside an ion implanter (click a part)"
      figure={
        <svg viewBox="0 0 500 220" className="h-auto w-full" role="img" aria-label="Ion implanter beamline">
          <path d="M100 175 H150 Q175 175 175 150 V50 H440" fill="none" stroke="var(--warn)" strokeWidth={3} strokeDasharray="6 5" />
          <path d="M175 160 Q190 190 225 195" fill="none" stroke="var(--ink-3)" strokeWidth={2} strokeDasharray="3 4" />
          <text x={228} y={205} className="svg-label">unwanted ions</text>
          {PARTS.map((p) => (
            <g key={p.id} onClick={() => setSel(p.id)} style={{ cursor: "pointer" }} role="button" aria-label={p.name} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setSel(p.id)}>
              <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={8} fill={sel === p.id ? "var(--accent-soft)" : "var(--panel-2)"} stroke={sel === p.id ? "var(--accent)" : "var(--line)"} strokeWidth={sel === p.id ? 2 : 1} />
              <text x={p.x + p.w / 2} y={p.y + p.h / 2 + 4} textAnchor="middle" className="svg-label" style={{ pointerEvents: "none" }}>{p.name.split(" ")[0]}</text>
            </g>
          ))}
        </svg>
      }
      footer={<><b>{part.name}.</b> <span className="text-[var(--ink-2)]">{part.text}</span></>}
    />
  );
}
