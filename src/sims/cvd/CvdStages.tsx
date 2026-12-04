"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import StepPlayer from "@/components/StepPlayer";
import { MATERIALS as M } from "@/lib/materials";

const W = 520, H = 240, SURF = 180;

function Molecule({ x, y, split = false }: { x: number; y: number; split?: boolean }) {
  // SiH4: Si centre with 4 H
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={9} fill="#64748b" />
      <text y={3.5} textAnchor="middle" fontSize={9} fill="#fff" fontWeight={700}>Si</text>
      {[[-13, 0], [13, 0], [0, -13], [0, 13]].map(([dx, dy], i) => (
        <motion.circle key={i} r={5} fill="#e2e8f0" stroke="#94a3b8" initial={{ cx: dx, cy: dy }} animate={split ? { cx: dx * 3, cy: dy - 60, opacity: 0 } : { cx: dx, cy: dy }} transition={{ duration: 1.4, delay: 0.3 }} />
      ))}
    </g>
  );
}

const STEPS = [
  { title: "1. Precursor delivery", caption: "Precursor gas (here silane, SiH₄, for polysilicon) is fed into the reactor." },
  { title: "2. Transport & adsorption", caption: "Molecules travel by gas flow and diffuse through the boundary layer to the heated wafer, where they adsorb on the surface." },
  { title: "3. Surface reaction", caption: "The reaction is surface-mediated and needs energy (heat, plasma, or both): SiH₄ → Si + 2H₂. Si stays as part of the growing film." },
  { title: "4. By-product desorption", caption: "By-products (H₂) must desorb and be pumped away to make room for fresh precursor molecules." },
  { title: "5. Film builds up", caption: "Repeating this builds the film. The deposition rate is either transport-limited (supply is the bottleneck) or reaction-rate-limited (surface chemistry is the bottleneck)." },
];

export default function CvdStages() {
  const [i, setI] = useState(0);
  return (
    <div>
      <h3 className="mb-3 text-lg font-semibold">Follow one precursor molecule</h3>
      <StepPlayer
        steps={STEPS}
        index={i}
        onIndex={setI}
        intervalMs={3200}
        render={(idx) => (
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={STEPS[idx].title}>
            <rect x={0} y={SURF} width={W} height={H - SURF} fill={M.si.fill} />
            <rect x={0} y={SURF - 60} width={W} height={60} fill="var(--accent-soft)" opacity={0.6} />
            <text x={W - 8} y={SURF - 8} textAnchor="end" className="svg-label">boundary layer</text>
            <text x={8} y={H - 8} className="svg-label">heated wafer</text>
            {/* film */}
            <motion.rect x={0} width={W} fill={M.poly.fill} initial={false} animate={{ attrY: SURF - (idx >= 4 ? 14 : idx >= 2 ? 4 : 0), height: idx >= 4 ? 14 : idx >= 2 ? 4 : 0 }} transition={{ duration: 1 }} />
            {/* gas flow arrows */}
            {[30, 70, 110].map((y) => (
              <motion.path key={y} d={`M10 ${y} H120`} stroke="var(--ink-3)" strokeWidth={2} markerEnd="url(#cv)" animate={{ x: [0, 30, 0] }} transition={{ duration: 2, repeat: Infinity }} />
            ))}
            <defs>
              <marker id="cv" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="var(--ink-3)" /></marker>
            </defs>
            <text x={10} y={20} className="svg-label">gas flow →</text>
            {/* molecule */}
            <motion.g
              initial={false}
              animate={
                idx === 0 ? { x: 160, y: 60 } : idx === 1 ? { x: 280, y: SURF - 18 } : { x: 280, y: SURF - 18 }
              }
              transition={{ duration: 1.4, ease: "easeInOut" }}
            >
              {idx < 2 && <Molecule x={0} y={0} />}
              {idx >= 2 && (
                <g>
                  <circle r={9} cy={6} fill="#64748b" />
                  <text y={9.5} textAnchor="middle" fontSize={9} fill="#fff" fontWeight={700}>Si</text>
                </g>
              )}
            </motion.g>
            {idx >= 2 && idx <= 3 && (
              <g>
                {[-30, 30].map((dx, k) => (
                  <motion.g key={k} initial={{ x: 280 + dx / 3, y: SURF - 24, opacity: 1 }} animate={idx === 3 ? { x: 280 + dx * 3, y: 30, opacity: 0.9 } : { x: 280 + dx, y: SURF - 34 }} transition={{ duration: 1.6 }}>
                    <circle r={5} cx={-5} fill="#e2e8f0" stroke="#94a3b8" />
                    <circle r={5} cx={5} fill="#e2e8f0" stroke="#94a3b8" />
                    <text y={-9} textAnchor="middle" className="svg-label">H₂</text>
                  </motion.g>
                ))}
              </g>
            )}
            {idx === 2 && (
              <motion.text x={330} y={SURF - 40} className="svg-label-strong" animate={{ opacity: [0, 1] }}>energy: heat / plasma ⚡</motion.text>
            )}
            {idx >= 4 &&
              [60, 140, 200, 360, 430].map((x, k) => (
                <motion.g key={x} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: k * 0.15 }}>
                  <Molecule x={x} y={80 + (k % 2) * 30} />
                </motion.g>
              ))}
            <text x={W / 2} y={H - 8} textAnchor="middle" className="svg-label-strong">SiH₄ → Si + 2H₂</text>
          </svg>
        )}
      />
    </div>
  );
}
