"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import StepPlayer from "@/components/StepPlayer";
import { Legend } from "@/components/Controls";
import { MATERIALS as M } from "@/lib/materials";

const W = 520, H = 230;

function Base({ children, junction = true }: { children?: React.ReactNode; junction?: boolean }) {
  return (
    <>
      <rect x={0} y={130} width={W} height={100} fill={M.ptype.fill} opacity={0.5} />
      {junction && <rect x={150} y={130} width={220} height={36} rx={8} fill={M.ntype.fill} />}
      {junction && <text x={260} y={154} textAnchor="middle" className="svg-label-strong">n+ (shallow junction)</text>}
      <rect x={0} y={80} width={210} height={50} fill={M.sio2.fill} />
      <rect x={310} y={80} width={210} height={50} fill={M.sio2.fill} />
      {children}
      <text x={6} y={222} className="svg-label">p-Si</text>
    </>
  );
}

const AlContact = ({ fill = M.al.fill }: { fill?: string }) => (
  <path d="M120 50 H400 V80 H310 V130 H210 V80 H120 Z" fill={fill} stroke="rgba(0,0,0,.25)" />
);

function Spikes() {
  return (
    <g>
      {[225, 252, 285].map((x, i) => (
        <motion.path
          key={x}
          d={`M${x - 10} 130 L${x} ${130 + 52 + i * 6} L${x + 10} 130 Z`}
          fill={M.al.fill}
          stroke="var(--bad)"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          style={{ originY: 0 }}
          transition={{ duration: 1.2, delay: i * 0.2 }}
        />
      ))}
      <text x={316} y={196} className="svg-label-strong" style={{ fill: "var(--bad)" }}>Al spikes puncture</text><text x={316} y={210} className="svg-label-strong" style={{ fill: "var(--bad)" }}>the p-n junction</text>
    </g>
  );
}

function Electromigration({ fixed }: { fixed: boolean }) {
  return (
    <g>
      <rect x={0} y={150} width={W} height={80} fill={M.sio2.fill} />
      <rect x={30} y={100} width={460} height={30} fill={fixed ? "#b9c4d0" : M.al.fill} stroke="rgba(0,0,0,.25)" />
      {!fixed && (
        <>
          <motion.ellipse cx={110} cy={115} rx={0} ry={10} fill="var(--panel)" animate={{ rx: [0, 22, 22] }} transition={{ duration: 3, repeat: Infinity, repeatDelay: 1 }} />
          <motion.path d="M400 100 q 10 -30 20 0 Z" fill={M.al.fill} stroke="rgba(0,0,0,.3)" animate={{ scaleY: [0, 1, 1] }} style={{ originY: 1 }} transition={{ duration: 3, repeat: Infinity, repeatDelay: 1 }} />
          <text x={86} y={150} className="svg-label-strong" style={{ fill: "var(--bad)" }}>void → open</text>
          <text x={374} y={82} className="svg-label-strong" style={{ fill: "var(--bad)" }}>hillock → short</text>
        </>
      )}
      {Array.from({ length: 8 }).map((_, i) => (
        <motion.circle key={i} r={3} cy={115} fill="#1d4ed8" initial={{ cx: 40 }} animate={{ cx: [40, 480] }} transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.27, ease: "linear" }} />
      ))}
      <text x={30} y={92} className="svg-label">electron flow → (high current density, long thin track)</text>
      {fixed && <text x={30} y={148} className="svg-label-strong" style={{ fill: "var(--good)" }}>Al + 4% Cu (or 0.1–0.5% Ti): atoms stay put</text>}
    </g>
  );
}

function WPlug() {
  return (
    <>
      <Base>
        <rect x={230} y={80} width={60} height={50} fill={M.w.fill} />
        <rect x={226} y={80} width={4} height={50} fill={M.barrier.fill} />
        <rect x={290} y={80} width={4} height={50} fill={M.barrier.fill} />
        <rect x={120} y={60} width={280} height={20} fill={M.al.fill} stroke="rgba(0,0,0,.25)" />
        <text x={300} y={110} className="svg-label-strong" style={{ fill: "#fff" }}>W plug</text>
      </Base>
    </>
  );
}

function DualDamascene() {
  return (
    <>
      <rect x={0} y={150} width={W} height={80} fill={M.si.fill} opacity={0.6} />
      <rect x={0} y={60} width={W} height={90} fill={M.sio2.fill} />
      <rect x={0} y={56} width={W} height={4} fill={M.nitride.fill} />
      {/* trench + via filled with Cu, lined with barrier */}
      <path d="M140 60 H380 V100 H290 V150 H230 V100 H140 Z" fill={M.barrier.fill} />
      <path d="M144 60 H376 V96 H286 V150 H234 V96 H144 Z" fill={M.cu.fill} />
      <rect x={0} y={52} width={W} height={4} fill={M.nitride.fill} />
      <text x={392} y={84} className="svg-label">trench (line)</text>
      <text x={300} y={130} className="svg-label">via</text>
      <text x={392} y={48} className="svg-label">SiN cap / etch stop</text>
      <text x={6} y={222} className="svg-label">lower level</text>
    </>
  );
}

const STEPS = [
  { title: "Aluminium contact", caption: "Al is the classic interconnect: good current capacity, adhesion to SiO₂, easy patterning, good contact, high purity, corrosion resistance, long-term stability. Sintering mixes Al and Si at the interface to form a good contact…" },
  { title: "Problem 1: spiking", caption: "…but Si diffuses into the Al (and Al into the Si), leaving voids and Al spikes. Spikes can puncture shallow p-n junctions: higher leakage current, lower breakdown voltage." },
  { title: "Fix: Al–Si alloy + barrier", caption: "Use Al with 1–2% Si so the Al is already saturated and won't absorb more Si. Shallow junctions also get a TiN diffusion barrier, silicide contacts and tungsten plugs." },
  { title: "Problem 2: electromigration", caption: "In long, thin Al tracks at high current density, electrons transfer momentum to Al atoms and push them along. Voids thin or open the track; hillocks/whiskers can short neighbouring lines." },
  { title: "Fix: Al–Cu / Al–Ti alloys", caption: "Alloying with ~4% Cu, or 0.1–0.5% Ti, resists electromigration. Al alloys with both Cu and Si handle spiking and electromigration together." },
  { title: "Tungsten plugs (< 350 nm)", caption: "For design rules below 350 nm, Al contacts are replaced by W plugs, which deposit more conformally with less risk of voids. Al or Cu interconnect sits on top." },
  { title: "Copper + dual damascene (< 200 nm)", caption: "Cu has lower resistivity (less power and RC delay) and resists electromigration. But Cu contaminates silicon, so it is wrapped in Ta/TaN barrier layers and capped with SiN. Cu is hard to etch, so the dual-damascene process etches the trench and via into dielectric, fills them with Cu and polishes off the excess." },
];

export default function InterconnectStory() {
  const [i, setI] = useState(0);
  return (
    <div>
      <h3 className="mb-3 text-lg font-semibold">From aluminium to copper: interconnect problems & fixes</h3>
      <StepPlayer
        steps={STEPS}
        index={i}
        onIndex={setI}
        intervalMs={4000}
        render={(idx) => (
          <div>
            <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={STEPS[idx].title}>
              {idx === 0 && <Base><AlContact /></Base>}
              {idx === 1 && <Base><AlContact /><Spikes /></Base>}
              {idx === 2 && (
                <Base>
                  <AlContact fill="#b9c4d0" />
                  <rect x={210} y={124} width={100} height={6} fill={M.barrier.fill} />
                  <text x={320} y={126} className="svg-label">TiN barrier</text>
                  <text x={130} y={70} className="svg-label-strong">Al–Si (1–2% Si)</text>
                </Base>
              )}
              {idx === 3 && <Electromigration fixed={false} />}
              {idx === 4 && <Electromigration fixed />}
              {idx === 5 && <WPlug />}
              {idx === 6 && <DualDamascene />}
            </svg>
            <Legend items={[{ label: "Al", fill: M.al.fill }, { label: "W", fill: M.w.fill }, { label: "Cu", fill: M.cu.fill }, { label: "Barrier", fill: M.barrier.fill }, { label: "SiO₂", fill: M.sio2.fill }, { label: "SiN", fill: M.nitride.fill }]} />
          </div>
        )}
      />
    </div>
  );
}
