"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import StepPlayer, { type Step } from "@/components/StepPlayer";
import { MATERIALS } from "@/lib/materials";

const STEPS: Step[] = [
  { title: "Etchant gas enters the chamber", caption: "Reactive gases (e.g. CF₄ for SiO₂/Si, Cl₂ for Al) flow into a low-pressure chamber." },
  { title: "RF power creates a plasma", caption: "The RF field breaks gas molecules into reactive radicals (neutral, chemically active) and positive ions." },
  { title: "Ions bombard, radicals diffuse", caption: "Ions are accelerated straight down onto the wafer (directional, physical). Radicals drift to the surface in all directions (chemical)." },
  { title: "Radicals adsorb on the surface", caption: "Ion bombardment breaks surface bonds, so radicals stick and react much faster on the trench floor than on the sidewalls." },
  { title: "Chemical reaction", caption: "The radicals react with the film to form a volatile by-product (e.g. SiF₄)." },
  { title: "By-product desorbs", caption: "The volatile by-product leaves the surface, exposing fresh film for the next reaction." },
  { title: "By-product pumped out", caption: "The vacuum pump exhausts the by-products. Result: anisotropic etch with vertical walls (chemical + physical = RIE)." },
];

const radicals = [[150, 90], [230, 70], [320, 95], [380, 75], [190, 110], [290, 60]];
const ions = [[230, 60], [260, 80], [290, 55]];

export default function RieSteps() {
  const [i, setI] = useState(0);
  return (
    <StepPlayer
      steps={STEPS}
      index={i}
      onIndex={setI}
      intervalMs={2800}
      render={(s) => (
        <svg viewBox="0 0 520 270" className="h-auto w-full" role="img" aria-label="Reactive ion etch steps">
          <rect x={60} y={20} width={400} height={230} rx={10} fill="var(--panel-2)" stroke="var(--line)" />
          {/* electrodes */}
          <rect x={110} y={30} width={300} height={8} fill="var(--ink-3)" />
          <rect x={110} y={232} width={300} height={8} fill="var(--ink-3)" />
          <text x={418} y={38} className="svg-label">RF</text>
          {/* inlet + exhaust */}
          <path d="M20 60 H60" stroke="var(--accent)" strokeWidth={3} markerEnd="url(#arr)" />
          <text x={8} y={52} className="svg-label">gas in</text>
          <path d="M460 225 H505" stroke="var(--ink-2)" strokeWidth={3} markerEnd="url(#arr2)" />
          <text x={466} y={216} className="svg-label">to pump</text>
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--accent)" /></marker>
            <marker id="arr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink-2)" /></marker>
          </defs>
          {/* wafer with masked film and a trench */}
          <rect x={130} y={214} width={260} height={18} fill={MATERIALS.si.fill} />
          <path d={`M130 190 H240 V${s >= 4 ? 212 : 190} H280 V190 H390 V214 H130 Z`} fill={MATERIALS.sio2.fill} />
          <rect x={130} y={180} width={110} height={10} fill={MATERIALS.resist.fill} />
          <rect x={280} y={180} width={110} height={10} fill={MATERIALS.resist.fill} />
          {/* plasma glow */}
          {s >= 1 && <motion.rect x={110} y={44} width={300} height={110} rx={20} fill="var(--accent)" initial={{ opacity: 0 }} animate={{ opacity: [0.1, 0.2, 0.1] }} transition={{ duration: 1.6, repeat: Infinity }} />}
          {/* gas molecules */}
          {s === 0 && [0, 1, 2, 3].map((k) => (
            <motion.circle key={k} r={5} fill="var(--ink-2)" initial={{ cx: 60, cy: 60 }} animate={{ cx: [60, 140 + k * 70], cy: [60, 70 + (k % 2) * 30] }} transition={{ duration: 1.6, delay: k * 0.3, repeat: Infinity }} />
          ))}
          {/* radicals */}
          {s >= 1 && radicals.map(([x, y], k) => (
            <motion.circle key={`r${k}`} r={4.5} fill="var(--good)"
              initial={false}
              animate={s >= 2 && k < 2 ? { cx: [x, 255 + (k ? 8 : -8)], cy: [y, s >= 3 ? 196 : 170] } : { cx: x, cy: y }}
              transition={{ duration: 1.4, repeat: s === 2 ? Infinity : 0 }} />
          ))}
          {/* ions */}
          {s >= 1 && ions.map(([x, y], k) => (
            <motion.g key={`i${k}`} initial={false} animate={s === 2 ? { opacity: 1 } : { opacity: 1 }}>
              <motion.circle r={5} fill="var(--warn)" initial={false}
                animate={s === 2 ? { cx: 252 + k * 8, cy: [y, 196] } : { cx: x, cy: y }}
                transition={{ duration: 0.8, delay: k * 0.25, repeat: s === 2 ? Infinity : 0 }} />
            </motion.g>
          ))}
          {/* by-product */}
          {s >= 5 && (
            <motion.circle r={6} fill="var(--bad)" initial={{ cx: 260, cy: 205 }}
              animate={s === 5 ? { cx: [260, 300], cy: [205, 140] } : { cx: [300, 480], cy: [140, 225] }}
              transition={{ duration: 1.6, repeat: Infinity }} />
          )}
          <g className="svg-label">
            <circle cx={78} cy={262} r={4} fill="var(--good)" /><text x={86} y={266} className="svg-label">radical</text>
            <circle cx={150} cy={262} r={4} fill="var(--warn)" /><text x={158} y={266} className="svg-label">ion (+)</text>
            <circle cx={214} cy={262} r={4} fill="var(--bad)" /><text x={222} y={266} className="svg-label">volatile by-product</text>
          </g>
        </svg>
      )}
    />
  );
}
