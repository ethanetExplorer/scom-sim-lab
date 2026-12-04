"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Button, Segmented, SimFrame, Slider } from "@/components/Controls";
import Plot from "@/components/Plot";
import { implantProfile, projectedRange, type Profile } from "@/lib/doping";

const X_MAX = 1.2; // µm shown
const COLS = 13;
const ROWS = 8;
const PITCH = 30;
const thin = (p: Profile, every = 3) => p.filter((_, i) => i % every === 0);
// deterministic pseudo-random in [0,1)
const rnd = (i: number) => {
  // integer hash: identical on server and client (no floating-point trig)
  let h = Math.imul(i + 1, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const r1 = (v: number) => Math.round(v * 10) / 10;
const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const fmtDose = (logD: number) => {
  const n = Math.floor(logD);
  const m = Math.pow(10, logD - n);
  return `${m < 1.05 ? "1" : m.toFixed(1)}×10${String(n).split("").map((c) => SUP[c]).join("")} cm⁻²`;
};

export default function ImplantSim() {
  const [energy, setEnergy] = useState(80);
  const [logDose, setLogDose] = useState(14);
  const [tilt, setTilt] = useState<"0" | "7">("7");
  const [screen, setScreen] = useState(false);
  const [annealed, setAnnealed] = useState(false);

  const dose = Math.pow(10, logDose);
  const channeling = tilt === "0" && !screen;
  const prof = useMemo(() => implantProfile({ energyKeV: energy, dose, channeling, xMax: X_MAX }), [energy, dose, channeling]);
  const Rp = projectedRange(energy);
  const touch = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); setAnnealed(false); };

  // Lattice: rows map to depth 0..X_MAX*0.75
  const depthToRow = (x: number) => (x / (X_MAX * 0.75)) * (ROWS - 1);
  const rpRow = depthToRow(Rp);
  const nDamaged = Math.round(4 + (logDose - 11) * 4); // 4–24 displaced atoms
  const ions = Math.round(5 + (logDose - 11) * 2);
  const ox = 40, oy = 40;

  const atoms = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const id = r * COLS + c;
      const nearRp = Math.abs(r - rpRow) < 1.6;
      const damaged = !annealed && nearRp && rnd(id) < nDamaged / (COLS * 3);
      const dx = damaged ? (rnd(id + 7) - 0.5) * 18 : 0;
      const dy = damaged ? (rnd(id + 13) - 0.5) * 18 : 0;
      atoms.push(<motion.circle key={id} r={6} initial={false} animate={{ cx: r1(ox + c * PITCH + dx), cy: r1(oy + r * PITCH + dy) }} transition={{ duration: 0.8 }} fill={damaged ? "var(--bad)" : "var(--m-si)"} stroke="rgba(0,0,0,.25)" strokeWidth={0.6} />);
    }

  const dopants = Array.from({ length: ions }, (_, k) => {
    // Gaussian-ish row around Rp; channeled ones go deep down a channel
    const deep = channeling && k % 4 === 0;
    const rowF = deep ? Math.min(ROWS - 1, rpRow + 2.5 + rnd(k + 3) * 2.5) : Math.max(0, rpRow + (rnd(k + 1) + rnd(k + 2) - 1) * 1.6);
    const col = Math.floor(rnd(k + 5) * (COLS - 1));
    const cx = ox + col * PITCH + (annealed ? 0 : PITCH / 2);
    const cy = oy + (annealed ? Math.round(rowF) : rowF) * PITCH;
    return <motion.circle key={`d${k}`} r={annealed ? 6.5 : 4.5} initial={false} animate={{ cx: r1(cx), cy: r1(cy) }} transition={{ duration: 0.8 }} fill="var(--warn)" stroke="var(--ink)" strokeWidth={0.6} />;
  });

  const figure = (
    <div className="grid gap-4 xl:grid-cols-2">
      <div>
        <svg viewBox="0 0 440 290" className="h-auto w-full" role="img" aria-label="Silicon lattice after implantation">
          {screen && <rect x={20} y={8} width={400} height={14} fill="var(--m-sio2)" />}
          {screen && <text x={24} y={19} className="svg-label">screen oxide</text>}
          {/* beam arrows */}
          {[0, 1, 2, 3, 4].map((k) => {
            const x = 70 + k * 75;
            const dx = tilt === "7" ? -10 : 0;
            return <line key={k} x1={x - dx} y1={-4} x2={x} y2={26} stroke="var(--warn)" strokeWidth={2} markerEnd="url(#ionhead)" />;
          })}
          <defs>
            <marker id="ionhead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="var(--warn)" /></marker>
          </defs>
          {atoms}
          {dopants}
          <line x1={20} x2={420} y1={oy + rpRow * PITCH} y2={oy + rpRow * PITCH} stroke="var(--accent)" strokeDasharray="4 4" />
          <text x={418} y={oy + rpRow * PITCH - 4} textAnchor="end" className="svg-label-strong" fill="var(--accent)">Rp ≈ {Rp.toFixed(2)} µm</text>
          <text x={20} y={284} className="svg-label">{annealed ? "Annealed: lattice repaired, dopants on lattice sites (activated)" : channeling ? "0°, no screen: some ions channel deep between atom rows" : "Red = displaced Si (implant damage)"}</text>
        </svg>
      </div>
      <Plot
        xDomain={[0, X_MAX]}
        yDomain={[1e14, 1e22]}
        logY
        xLabel="depth (µm)"
        yLabel="C (cm⁻³)"
        series={[{ points: thin(prof), color: "var(--accent)", label: channeling ? "with channeling tail" : "Gaussian" }]}
        marker={{ x: Rp, y: prof.reduce((m, p) => Math.max(m, p[1]), 0), label: "peak at Rp" }}
      />
    </div>
  );

  return (
    <SimFrame
      title="Ion implantation: energy, dose, channeling, anneal"
      figure={figure}
      controls={
        <>
          <Slider label="Energy (sets depth)" value={energy} min={10} max={200} step={5} onChange={touch(setEnergy)} format={(v) => `${v} keV`} hint="Higher energy → deeper peak (Rp) and wider spread." />
          <Slider label="Dose (sets concentration)" value={logDose} min={11} max={16} step={0.5} onChange={touch(setLogDose)} format={fmtDose} hint="Measured by the Faraday cup (dose integration). Higher dose → more damage." />
          <Segmented label="Beam angle" value={tilt} onChange={touch(setTilt)} options={[{ value: "0", label: "0° (on axis)" }, { value: "7", label: "7° tilt" }]} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={screen} onChange={(e) => { setScreen(e.target.checked); setAnnealed(false); }} />
            Screen oxide (~10 nm)
          </label>
          <Button onClick={() => setAnnealed((a) => !a)}>{annealed ? "Undo anneal" : "Anneal (heat)"}</Button>
          <p className="text-xs text-[var(--ink-2)]">Anneal repairs the crystal damage, moves dopants onto lattice sites (electrical activation) and drives them in slightly.</p>
        </>
      }
    />
  );
}
