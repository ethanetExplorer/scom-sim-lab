"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import StepPlayer from "@/components/StepPlayer";

const W = 520, H = 200;

const STEPS = [
  { title: "Sand (SiO₂)", caption: "Material preparation starts with sand, which is mostly silicon dioxide." },
  { title: "Metallurgical-grade Si (MGS)", caption: "Sand is reduced to MGS, about 98% pure. Not pure enough for devices." },
  { title: "Electronic-grade Si (EGS)", caption: "MGS is purified to EGS, 99.9999% pure. Pure enough, but polycrystalline (many small crystals), so it must be recrystallised." },
  { title: "Single-crystal growth (CZ)", caption: "Wafer preparation: EGS is melted in a Czochralski furnace and a seed crystal is slowly pulled out, growing a single-crystal ingot. Dopants are added to make p- or n-type." },
  { title: "Diameter grinding", caption: "The ingot is ground to a uniform diameter and smooth surface, which is needed for precise slicing." },
  { title: "Orientation & flat / notch", caption: "X-ray diffraction finds the crystal orientation. A flat (< 6″) or notch (larger) is ground in. It aligns the first mask and indicates orientation and conductivity type." },
  { title: "Slicing", caption: "A diamond annular (inside-diameter) saw or multi-wire saw slices wafers. The silicon lost as sawdust is the kerf." },
  { title: "Lapping & grinding", caption: "Coarse alumina abrasive flattens the wafers and removes saw damage. Edges are profiled so they don't chip." },
  { title: "CMP polish → wafer", caption: "Chemical mechanical polishing gives a mirror finish. The back is often left rough or deliberately damaged for backside gettering, which traps mobile ionic contaminants." },
];

function Grains({ n, color, ordered = false }: { n: number; color: string; ordered?: boolean }) {
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const x = 170 + (i % 10) * 18 + (ordered ? 0 : ((i * 7) % 5));
        const y = 60 + Math.floor(i / 10) * 18 + (ordered ? 0 : ((i * 11) % 6));
        return <rect key={i} x={x} y={y} width={14} height={14} rx={ordered ? 1 : 4} fill={color} transform={ordered ? undefined : `rotate(${(i * 37) % 60 - 30} ${x + 7} ${y + 7})`} />;
      })}
    </g>
  );
}

function Ingot({ flat = false, ground = true }: { flat?: boolean; ground?: boolean }) {
  return (
    <g>
      <path d={ground ? "M120 70 H400 V130 H120 Z" : "M120 66 Q200 58 260 72 T400 66 V134 Q330 140 260 128 T120 134 Z"} fill="var(--m-si)" stroke="rgba(0,0,0,.25)" />
      <ellipse cx={120} cy={100} rx={14} ry={30} fill="var(--m-si)" stroke="rgba(0,0,0,.3)" />
      {flat && <rect x={120} y={126} width={280} height={4} fill="var(--accent)" />}
      {flat && <text x={410} y={132} className="svg-label-strong" style={{ fill: "var(--accent)" }}>flat</text>}
    </g>
  );
}

export default function SandToWafer() {
  const [i, setI] = useState(0);
  return (
    <div>
      <h3 className="mb-3 text-lg font-semibold">From sand to polished wafer</h3>
      <StepPlayer
        steps={STEPS}
        index={i}
        onIndex={setI}
        render={(idx) => (
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={STEPS[idx].title}>
            <rect x={0} y={0} width={W} height={H} fill="var(--panel-2)" rx={8} />
            {idx === 0 && Array.from({ length: 90 }).map((_, k) => <circle key={k} cx={150 + ((k * 53) % 220)} cy={80 + ((k * 29) % 80)} r={3 + (k % 3)} fill="#d6b77a" />)}
            {idx === 1 && <Grains n={40} color="#8a8f98" />}
            {idx === 2 && <Grains n={40} color="var(--m-si)" />}
            {idx === 3 && (
              <g>
                <path d="M190 150 h140 l-12 40 h-116 z" fill="#c2410c" opacity={0.85} />
                <rect x={198} y={150} width={124} height={14} fill="#fb923c" />
                <motion.g initial={{ y: 40 }} animate={{ y: 0 }} transition={{ duration: 2.5 }}>
                  <rect x={257} y={0} width={6} height={60} fill="var(--ink-3)" />
                  <path d="M230 60 H290 V140 Q260 156 230 140 Z" fill="var(--m-si)" stroke="rgba(0,0,0,.25)" />
                </motion.g>
                <text x={340} y={60} className="svg-label">seed pulled up ↑, rotating</text>
                <text x={340} y={176} className="svg-label">EGS melt in crucible</text>
              </g>
            )}
            {idx === 4 && <Ingot ground />}
            {idx === 5 && <Ingot ground flat />}
            {idx === 6 && (
              <g>
                <Ingot ground />
                {[0, 1, 2, 3].map((k) => (
                  <motion.ellipse key={k} cx={420 + k * 22} cy={100} rx={6} ry={30} fill="var(--m-si)" stroke="rgba(0,0,0,.3)" initial={{ x: -280 + k * 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: k * 0.4 }} />
                ))}
                <text x={300} y={160} className="svg-label">kerf = silicon lost to the saw</text>
              </g>
            )}
            {(idx === 7 || idx === 8) && (
              <g>
                <ellipse cx={260} cy={100} rx={150} ry={50} fill={idx === 8 ? "url(#mirror)" : "#9aa5b1"} stroke="rgba(0,0,0,.25)" />
                <defs>
                  <linearGradient id="mirror" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0" stopColor="#e5ecf3" />
                    <stop offset="0.5" stopColor="#9fb0c2" />
                    <stop offset="1" stopColor="#f8fafc" />
                  </linearGradient>
                </defs>
                {idx === 7 && Array.from({ length: 30 }).map((_, k) => <circle key={k} cx={140 + ((k * 61) % 240)} cy={70 + ((k * 23) % 60)} r={1.5} fill="var(--ink-3)" />)}
                <text x={260} y={180} textAnchor="middle" className="svg-label">{idx === 7 ? "lapped: flat but matte" : "polished: mirror finish"}</text>
              </g>
            )}
            <text x={12} y={22} className="svg-label-strong">{idx < 3 ? "Material preparation" : "Wafer preparation"}</text>
            {idx <= 2 && <text x={W - 12} y={22} textAnchor="end" className="svg-label">{["~SiO₂", "98% Si", "99.9999% Si"][idx]}</text>}
          </svg>
        )}
      />
    </div>
  );
}
