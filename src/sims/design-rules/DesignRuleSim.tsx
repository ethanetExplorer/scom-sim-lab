"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Legend, Segmented, SimFrame, Slider, Button } from "@/components/Controls";
import { DRAWN, RULES, checkLayout, fabricated, type Rect } from "@/lib/designRules";

const S = 30; // px per µm
const OX = 10, OY = 10;
const VW = 16 * S + 2 * OX, VH = 20 * S + 2 * OY;

const COL = { diff: "#3fae6a", poly: "var(--m-poly)", metal: "#4a7fe0", contact: "var(--contact)" };

type View = "all" | "diff" | "poly" | "contact" | "metal";

function R({ r, fill, opacity = 0.75, dashed = false, stroke }: { r: Rect; fill: string; opacity?: number; dashed?: boolean; stroke?: string }) {
  if (r.w <= 0 || r.h <= 0) return null;
  return (
    <rect
      x={OX + r.x * S} y={OY + r.y * S} width={r.w * S} height={r.h * S}
      fill={dashed ? "none" : fill} fillOpacity={opacity}
      stroke={dashed ? stroke ?? "var(--ink)" : "rgba(0,0,0,.25)"} strokeDasharray={dashed ? "4 3" : undefined} strokeWidth={dashed ? 1.2 : 0.8}
    />
  );
}

function MaskView({ which }: { which: Exclude<View, "all"> }) {
  // A mask is the layer drawn as chrome (dark) on clear glass
  const shapes: Rect[] =
    which === "diff" ? [DRAWN.diff] : which === "poly" ? [DRAWN.poly] : which === "contact" ? DRAWN.contacts : DRAWN.metal;
  return (
    <g>
      <rect x={OX} y={OY} width={16 * S} height={20 * S} fill="var(--m-glass)" stroke="var(--ink-3)" />
      {shapes.map((r, i) => (
        <rect key={i} x={OX + r.x * S} y={OY + r.y * S} width={r.w * S} height={r.h * S} fill="var(--m-mask)" />
      ))}
      <text x={OX + 8} y={OY + 20 * S - 10} className="svg-label">Mask for the {which === "diff" ? "diffusion" : which} layer: one mask per layer</text>
    </g>
  );
}

export default function DesignRuleSim() {
  const [mx, setMx] = useState(0);
  const [my, setMy] = useState(0);
  const [etch, setEtch] = useState(0);
  const [view, setView] = useState<View>("all");
  const p = { misalignX: mx, misalignY: my, overEtch: etch };
  const f = fabricated(p);
  const v = checkLayout(p);

  return (
    <SimFrame
      title="Layout (top view): fabrication errors vs design rules"
      figure={
        <div>
          <svg viewBox={`0 0 ${VW} ${VH}`} className="mx-auto h-auto w-full max-w-[520px]" role="img" aria-label={`Layout with ${v.length} failures`}>
            {view === "all" ? (
              <>
                <rect x={OX} y={OY} width={16 * S} height={20 * S} fill="var(--panel-2)" />
                {/* drawn outlines */}
                <R r={DRAWN.poly} fill="" dashed stroke={COL.poly} />
                {DRAWN.contacts.map((c, i) => <R key={i} r={c} fill="" dashed />)}
                {DRAWN.metal.map((m, i) => <R key={i} r={m} fill="" dashed stroke={COL.metal} />)}
                {/* fabricated */}
                <R r={f.diff} fill={COL.diff} opacity={0.55} />
                <R r={f.poly} fill={COL.poly} opacity={0.85} />
                {f.contacts.map((c, i) => <R key={i} r={c} fill={COL.contact} opacity={0.85} />)}
                {f.metal.map((m, i) => <R key={i} r={m} fill={COL.metal} opacity={0.7} />)}
                <text x={OX + 3 * S} y={OY + 4.4 * S} className="svg-label-strong">S</text>
                <text x={OX + 11.6 * S} y={OY + 4.4 * S} className="svg-label-strong">D</text>
                <text x={OX + 9.3 * S} y={OY + 2.8 * S} className="svg-label">gate (poly)</text>
                <text x={OX + 1 * S} y={OY + 12.6 * S} className="svg-label">metal lines (spacing {RULES.spacing} µm)</text>
                {v.map((x, i) => (
                  <g key={i}>
                    <motion.circle
                      cx={OX + x.at.x * S} cy={OY + x.at.y * S} r={16} fill="none" stroke="var(--bad)" strokeWidth={3}
                      animate={{ r: [12, 22, 12], opacity: [1, 0.4, 1] }} transition={{ duration: 1.2, repeat: Infinity }}
                    />
                    <circle cx={OX + x.at.x * S + 16} cy={OY + x.at.y * S - 16} r={10} fill="var(--bad)" />
                    <text x={OX + x.at.x * S + 16} y={OY + x.at.y * S - 12} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff">{i + 1}</text>
                  </g>
                ))}
              </>
            ) : (
              <MaskView which={view} />
            )}
          </svg>
          {view === "all" && (
            <Legend items={[{ label: "Diffusion", fill: COL.diff }, { label: "Poly", fill: COL.poly }, { label: "Contact cut", fill: COL.contact }, { label: "Metal", fill: COL.metal }, { label: "Dashed = as drawn", fill: "transparent" }]} />
          )}
        </div>
      }
      controls={
        <>
          <Segmented
            label="View"
            value={view}
            onChange={setView}
            options={[
              { value: "all", label: "Layout" },
              { value: "diff", label: "Diff mask" },
              { value: "poly", label: "Poly mask" },
              { value: "contact", label: "Contact" },
              { value: "metal", label: "Metal" },
            ]}
          />
          <Slider label="Mask misalignment X" value={mx} min={-2} max={2} step={0.1} onChange={setMx} format={(x) => `${x.toFixed(1)} µm`} hint="Poly + contact masks vs diffusion" />
          <Slider label="Mask misalignment Y" value={my} min={-3} max={3} step={0.1} onChange={setMy} format={(x) => `${x.toFixed(1)} µm`} />
          <Slider label="Etch bias" value={etch} min={-1.5} max={1.5} step={0.05} onChange={setEtch} format={(x) => (x > 0 ? `over-etch ${x.toFixed(2)} µm` : x < 0 ? `under-etch ${(-x).toFixed(2)} µm` : "0")} hint="Over-etch narrows lines and widens contact holes" />
          <Button variant="ghost" onClick={() => { setMx(0); setMy(0); setEtch(0); }}>Reset to as-drawn</Button>
          <div>
            <div className="mb-1 text-sm font-medium">Failures ({v.length})</div>
            {v.length === 0 ? (
              <div className="rounded-lg bg-[color-mix(in_srgb,var(--good)_12%,transparent)] p-2 text-sm text-[var(--good)]">
                Works: the design-rule margins absorbed the error.
              </div>
            ) : (
              <ol className="space-y-1.5 text-sm">
                {v.map((x, i) => (
                  <li key={i} className="flex gap-2 rounded-lg bg-[color-mix(in_srgb,var(--bad)_10%,transparent)] p-2">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--bad)] text-xs font-bold text-white">{i + 1}</span>
                    <span><b className="capitalize">{x.rule} rule</b>: {x.msg}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </>
      }
      footer={
        <span className="text-[var(--ink-2)]">
          Example rules used here: min width {RULES.minWidth} µm · spacing {RULES.spacing} µm · poly extension past diffusion {RULES.polyExtension} µm · contact{" "}
          {RULES.contactSize}×{RULES.contactSize} µm with {RULES.contactEnclosure} µm enclosure. (Your module appendix gives the exact values.)
        </span>
      }
    />
  );
}
