"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button, Segmented, SimFrame, Slider } from "@/components/Controls";

export default function CrystalPuller() {
  const [m, setM] = useState<"cz" | "fz">("cz");
  const [rate, setRate] = useState(40);
  const [len, setLen] = useState(0);
  const [run, setRun] = useState(true);

  useEffect(() => {
    if (!run) return;
    const id = setInterval(() => setLen((l) => (l >= 150 ? 0 : l + 0.6 + rate / 60)), 60);
    return () => clearInterval(id);
  }, [run, rate]);
  useEffect(() => setLen(0), [m]);

  const dia = 90 - rate * 0.55; // faster pull → thinner ingot
  return (
    <SimFrame
      title="Single-crystal growth"
      figure={
        <svg viewBox="0 0 520 300" className="h-auto w-full" role="img" aria-label={m === "cz" ? "Czochralski puller" : "Float zone"}>
          <rect width={520} height={300} rx={8} fill="var(--panel-2)" />
          {m === "cz" ? (
            <g>
              {/* crucible + melt */}
              <path d="M150 220 h220 l-16 60 h-188 z" fill="#c2410c" opacity={0.85} />
              <rect x={158} y={220} width={204} height={20} fill="#fb923c" />
              <text x={376} y={246} className="svg-label">crucible</text><text x={376} y={259} className="svg-label">+ Si melt</text>
              {/* heater glow */}
              {[140, 380].map((x) => <rect key={x} x={x - 4} y={215} width={8} height={70} fill="var(--bad)" opacity={0.6} />)}
              {/* ingot grows from melt upward: bottom at 220, top moves up */}
              <rect x={257} y={20} width={6} height={Math.max(0, 200 - len - 10)} fill="var(--ink-3)" />
              <path d={`M${260 - 8} ${220 - len} L${260 - dia / 2} ${220 - len + Math.min(20, len)} V220 H${260 + dia / 2} V${220 - len + Math.min(20, len)} L${260 + 8} ${220 - len} Z`} fill="var(--m-si)" stroke="rgba(0,0,0,.25)" />
              <rect x={254} y={220 - len - 10} width={12} height={12} fill="var(--accent)" />
              <text x={272} y={220 - len - 2} className="svg-label">seed</text>
              {/* rotation arrows */}
              <motion.text x={200} y={40} className="svg-label-strong" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.4, repeat: Infinity }}>↻ seed rotates</motion.text>
              <motion.text x={160} y={296} className="svg-label-strong" animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1.4, repeat: Infinity }}>↺ crucible rotates the opposite way</motion.text>
              <text x={60} y={140} className="svg-label">pull ↑</text>
              <text x={60} y={154} className="svg-label">diameter ≈ {Math.round(dia * 3.3)} mm</text>
            </g>
          ) : (
            <g>
              {/* FZ: poly rod on top, crystal below, coil moving up */}
              <rect x={230} y={20} width={60} height={260} fill="#8a8f98" />
              <rect x={230} y={280 - len} width={60} height={len} fill="var(--m-si)" />
              <rect x={226} y={272 - len} width={68} height={16} rx={6} fill="#fb923c" />
              {[0, 1, 2].map((k) => <ellipse key={k} cx={260} cy={274 - len + k * 6} rx={48} ry={5} fill="none" stroke="#b45309" strokeWidth={3} />)}
              <text x={312} y={60} className="svg-label">polysilicon rod</text>
              <text x={312} y={278 - len} className="svg-label-strong">RF coil + molten zone ↑</text>
              <text x={312} y={292} className="svg-label">single crystal forms below</text>
              <text x={20} y={150} className="svg-label">no crucible →</text>
              <text x={20} y={164} className="svg-label">less O and C</text>
            </g>
          )}
        </svg>
      }
      controls={
        <>
          <Segmented label="Method" value={m} onChange={setM} options={[{ value: "cz", label: "Czochralski (CZ)" }, { value: "fz", label: "Float zone (FZ)" }]} />
          {m === "cz" && <Slider label="Pull rate" value={rate} min={10} max={100} onChange={setRate} format={(v) => (v < 35 ? "slow" : v < 70 ? "medium" : "fast")} hint="Pull faster and the ingot grows thinner" />}
          <Button onClick={() => setRun((r) => !r)}>{run ? "Pause" : "Resume"}</Button>
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-[var(--ink-3)]"><tr><th></th><th>CZ</th><th>FZ</th></tr></thead>
            <tbody className="[&_td]:py-1 [&_tr]:border-t [&_tr]:border-[var(--line)]">
              <tr><td className="text-[var(--ink-3)]">Use</td><td>Most common</td><td>Special</td></tr>
              <tr><td className="text-[var(--ink-3)]">Purity</td><td>Lower (crucible O)</td><td>Higher</td></tr>
              <tr><td className="text-[var(--ink-3)]">Diameter</td><td>Large</td><td>Smaller</td></tr>
              <tr><td className="text-[var(--ink-3)]">Cost</td><td>Economical</td><td>Less economical</td></tr>
              <tr><td className="text-[var(--ink-3)]">Doping</td><td>Added to melt</td><td>-</td></tr>
            </tbody>
          </table>
        </>
      }
    />
  );
}
