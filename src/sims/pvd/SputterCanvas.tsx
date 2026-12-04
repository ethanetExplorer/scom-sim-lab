"use client";
import { useEffect, useRef, useState } from "react";
import { Button, Segmented, SimFrame, Slider } from "@/components/Controls";

type Mode = "sputter" | "thermal" | "ebeam";
type P = { x: number; y: number; vx: number; vy: number; kind: "ion" | "atom" | "ar"; life: number };

const W = 520, H = 320, BINS = 52;

function cssVar(name: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

export default function SputterCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>("sputter");
  const [power, setPower] = useState(60);
  const [pressure, setPressure] = useState(30);
  const [running, setRunning] = useState(true);
  const [thick, setThick] = useState(0);
  const film = useRef<number[]>(new Array(BINS).fill(0));
  const parts = useRef<P[]>([]);
  const params = useRef({ mode, power, pressure, running });
  params.current = { mode, power, pressure, running };

  useEffect(() => {
    film.current = new Array(BINS).fill(0);
    parts.current = [];
    setThick(0);
  }, [mode]);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const dpr = window.devicePixelRatio || 1;
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.scale(dpr, dpr);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);
    let frame = 0;

    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const { mode, power, pressure, running } = params.current;
      const sput = mode === "sputter";
      const C = {
        bg: cssVar("--panel-2", "#eee"), ink: cssVar("--ink-2", "#444"), target: cssVar("--m-al", "#bbb"),
        wafer: cssVar("--m-si", "#9aa"), film: cssVar("--m-al", "#bbb"), ion: "#a855f7", atom: cssVar("--ink", "#222"), ar: cssVar("--ink-3", "#999"),
      };
      // geometry: sputter → target top, wafer bottom. evaporation → source bottom, wafer top.
      const srcY = sput ? 40 : H - 50;
      const wafY = sput ? H - 40 : 40;
      const dir = sput ? 1 : -1; // atoms travel +y in sputter, −y in evaporation

      if (running && !reduce) {
        frame++;
        const rate = power / 100;
        if (sput) {
          // background Ar atoms
          if (parts.current.filter((p) => p.kind === "ar").length < 10 + pressure / 3)
            parts.current.push({ x: Math.random() * W, y: 70 + Math.random() * (H - 140), vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6, kind: "ar", life: 1e9 });
          // ions accelerate toward the negative target
          if (Math.random() < (0.25 + rate * 0.6) * (pressure < 5 ? 0.05 : Math.min(1, pressure / 25)))
            parts.current.push({ x: 60 + Math.random() * (W - 120), y: 150 + Math.random() * 60, vx: 0, vy: -1, kind: "ion", life: 400 });
        } else if (Math.random() < 0.3 + rate * 0.8) {
          const a = (Math.random() - 0.5) * 1.6;
          parts.current.push({ x: W / 2 + (Math.random() - 0.5) * 40, y: srcY - 8, vx: Math.sin(a) * 3, vy: -Math.cos(a) * 3, kind: "atom", life: 400 });
        }
        const scatter = pressure / 100;
        for (const p of parts.current) {
          if (p.kind === "ion") {
            p.vy -= 0.18 + rate * 0.12; // accelerate up to target
            if (p.y <= srcY + 14) {
              p.life = 0;
              // momentum transfer: knock out 0..2 target atoms
              const n = Math.random() < 0.4 + rate * 0.5 ? 1 + (Math.random() < 0.3 ? 1 : 0) : 0;
              for (let k = 0; k < n; k++) {
                const a = (Math.random() - 0.5) * 2.4;
                parts.current.push({ x: p.x, y: srcY + 16, vx: Math.sin(a) * 2.6, vy: Math.abs(Math.cos(a)) * 2.6, kind: "atom", life: 500 });
              }
            }
          }
          if (p.kind === "atom" && Math.random() < scatter * (sput ? 0.015 : 0.006)) {
            // gas collisions randomise direction
            const sp = Math.hypot(p.vx, p.vy);
            const a = Math.random() * Math.PI * 2;
            p.vx = Math.cos(a) * sp;
            p.vy = Math.sin(a) * sp * 0.6 + dir * sp * 0.4;
          }
          if (p.kind === "ar") {
            if (p.x < 0 || p.x > W) p.vx *= -1;
            if (p.y < 70 || p.y > H - 70) p.vy *= -1;
          }
          p.x += p.vx;
          p.y += p.vy;
          p.life--;
          if (p.kind === "atom" && (sput ? p.y >= wafY - 4 : p.y <= wafY + 14)) {
            p.life = 0;
            const b = Math.floor((p.x / W) * BINS);
            if (b >= 0 && b < BINS && p.x > 40 && p.x < W - 40) film.current[b] += 0.8;
          }
          if (p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) p.life = 0;
        }
        parts.current = parts.current.filter((p) => p.life > 0);
        if (frame % 15 === 0) setThick(film.current.slice(8, BINS - 8).reduce((a, b) => a + b, 0) / (BINS - 16));
      }

      // draw
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);
      ctx.font = "11px ui-monospace, monospace";
      ctx.fillStyle = C.ink;
      if (sput) {
        if (pressure > 0) {
          ctx.fillStyle = "rgba(168,85,247,0.08)";
          ctx.fillRect(0, 70, W, H - 140);
        }
        ctx.fillStyle = C.target;
        ctx.fillRect(60, srcY, W - 120, 14);
        ctx.fillStyle = C.ink;
        ctx.fillText("target (cathode, −)   Al", 64, srcY - 6);
        ctx.fillText(pressure < 5 ? "too little Ar: plasma can't sustain" : "Ar plasma (glow discharge)", W - 230, 86);
      } else {
        ctx.fillStyle = mode === "ebeam" ? "#64748b" : "#b45309";
        ctx.beginPath();
        ctx.moveTo(W / 2 - 40, srcY);
        ctx.lineTo(W / 2 + 40, srcY);
        ctx.lineTo(W / 2 + 28, srcY + 22);
        ctx.lineTo(W / 2 - 28, srcY + 22);
        ctx.fill();
        ctx.fillStyle = C.target;
        ctx.fillRect(W / 2 - 30, srcY - 6, 60, 6);
        ctx.fillStyle = C.ink;
        ctx.fillText(mode === "ebeam" ? "e-beam heats source in crucible" : "resistive heater melts Al", W / 2 - 90, srcY + 38);
        if (mode === "ebeam") {
          ctx.strokeStyle = "#0ea5e9";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(W / 2 + 120, srcY + 20);
          ctx.quadraticCurveTo(W / 2 + 100, srcY - 60, W / 2 + 8, srcY - 4);
          ctx.stroke();
        }
        ctx.fillText("high vacuum", 12, H / 2);
      }
      // wafer + film
      ctx.fillStyle = C.wafer;
      ctx.fillRect(40, sput ? wafY : wafY - 14, W - 80, 14);
      ctx.fillStyle = C.ink;
      ctx.fillText(sput ? "wafer (anode side)" : "wafers (facing down)", 44, sput ? wafY + 28 : wafY - 20);
      ctx.fillStyle = C.film;
      ctx.strokeStyle = "rgba(0,0,0,.25)";
      const bw = W / BINS;
      for (let i = 0; i < BINS; i++) {
        const h = Math.min(30, film.current[i]);
        if (h <= 0) continue;
        if (sput) ctx.fillRect(i * bw, wafY - h, bw + 0.5, h);
        else ctx.fillRect(i * bw, wafY, bw + 0.5, h);
      }
      for (const p of parts.current) {
        ctx.fillStyle = p.kind === "ion" ? C.ion : p.kind === "atom" ? C.atom : C.ar;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.kind === "ar" ? 2 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <SimFrame
      title="PVD chamber"
      figure={
        <div>
          <canvas ref={ref} style={{ width: "100%", aspectRatio: `${W}/${H}` }} className="rounded-lg" aria-label="Animated PVD chamber" />
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--ink-2)]">
            {mode === "sputter" && <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#a855f7]" />Ar⁺ ion</span>}
            {mode === "sputter" && <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[var(--ink-3)]" />Ar atom</span>}
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[var(--ink)]" />Al atom</span>
            <span className="ml-auto font-mono">film ≈ {(thick * 6).toFixed(0)} nm (illustrative)</span>
          </div>
        </div>
      }
      controls={
        <>
          <Segmented label="Technique" value={mode} onChange={setMode} options={[{ value: "sputter", label: "Sputtering" }, { value: "thermal", label: "Thermal evap." }, { value: "ebeam", label: "E-beam evap." }]} />
          <Slider label={mode === "sputter" ? "RF power" : "Heater / beam power"} value={power} min={10} max={100} onChange={setPower} format={(v) => `${v}%`} />
          <Slider label="Chamber pressure" value={pressure} min={0} max={100} onChange={setPressure} format={(v) => (v < 20 ? "very low" : v < 60 ? "low" : "higher")} hint={mode === "sputter" ? "Sputtering needs some Ar gas; more pressure = more scattering" : "Evaporation needs high vacuum for purity"} />
          <div className="flex gap-2">
            <Button onClick={() => setRunning((r) => !r)}>{running ? "Pause" : "Run"}</Button>
            <Button variant="ghost" onClick={() => { film.current = new Array(BINS).fill(0); parts.current = []; setThick(0); }}>Clear film</Button>
          </div>
          <div className="rounded-lg bg-[var(--panel-2)] p-3 text-sm leading-relaxed">
            {mode === "sputter" ? (
              <>RF power ionises Ar into a plasma. Ar⁺ ions hit the negatively driven target and <b>knock atoms out by momentum transfer</b>. They land on the wafer. RF works for conducting <i>and</i> insulating targets; DC needs a conducting target.</>
            ) : (
              <>The source is heated until it <b>evaporates</b>; atoms fly in straight lines and <b>condense</b> on the cooler wafers above. A shutter blocks the first, contaminated vapour.</>
            )}
          </div>
        </>
      }
    />
  );
}
