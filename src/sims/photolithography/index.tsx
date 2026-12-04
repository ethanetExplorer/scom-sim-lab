"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import StepPlayer from "@/components/StepPlayer";
import CrossSection from "@/components/CrossSection";
import { Legend, Segmented } from "@/components/Controls";
import { FEATURE, LITHO_STEPS, WAFER_W, exposedSpans, lithoLayers, type LithoOpts } from "@/lib/litho";
import { MATERIALS } from "@/lib/materials";

const H = 240;

function Mask({ mask, offset }: { mask: LithoOpts["mask"]; offset: number }) {
  const chrome: [number, number][] = mask === "light" ? [FEATURE] : [[0, FEATURE[0]], [FEATURE[1], WAFER_W]];
  return (
    <motion.g animate={{ x: offset }} transition={{ duration: 0.9, ease: "easeInOut" }}>
      <rect x={0} y={30} width={WAFER_W} height={14} fill={MATERIALS.glass.fill} stroke="var(--ink-3)" strokeWidth={0.6} />
      {chrome.map(([a, b]) => (
        <rect key={a} x={a} y={44} width={b - a} height={5} fill={MATERIALS.mask.fill} />
      ))}
    </motion.g>
  );
}

function Rays({ mask }: { mask: LithoOpts["mask"] }) {
  const xs: number[] = [];
  for (const [a, b] of exposedSpans(mask)) for (let x = a + 12; x < b - 4; x += 24) xs.push(x);
  return (
    <g>
      {xs.map((x, i) => (
        <motion.line
          key={x}
          x1={x} x2={x} y1={0} y2={90}
          stroke="var(--uv)" strokeWidth={2}
          strokeDasharray="6 6"
          initial={{ strokeDashoffset: 24, opacity: 0 }}
          animate={{ strokeDashoffset: 0, opacity: [0, 1, 1] }}
          transition={{ duration: 0.6, repeat: Infinity, ease: "linear", delay: (i % 4) * 0.05 }}
        />
      ))}
      <text x={6} y={14} className="svg-label-strong" style={{ fill: "var(--uv)" }}>UV</text>
    </g>
  );
}

function Spinner() {
  return (
    <g transform="translate(470 30)">
      <motion.g animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}>
        <circle r={22} fill={MATERIALS.si.fill} />
        <circle r={16} fill={MATERIALS.resist.fill} opacity={0.85} />
        <line x1={0} y1={0} x2={22} y2={0} stroke="var(--ink)" strokeWidth={1} />
      </motion.g>
      <text y={36} textAnchor="middle" className="svg-label">top view</text>
    </g>
  );
}

export function Process() {
  const [i, setI] = useState(0);
  const [resist, setResist] = useState<LithoOpts["resist"]>("positive");
  const [mask, setMask] = useState<LithoOpts["mask"]>("dark");
  const opts = { resist, mask };
  const key = LITHO_STEPS[i].key;

  const steps = LITHO_STEPS.map((s) => ({ title: s.title, caption: s.caption }));

  return (
    <StepPlayer
        steps={steps}
        index={i}
        onIndex={setI}
        render={(idx) => (
          <div>
            <CrossSection layers={lithoLayers(idx, opts)} width={WAFER_W} height={H} ariaLabel={`Photolithography step: ${LITHO_STEPS[idx].title}`}>
              {(key === "align" || key === "expose") && <Mask mask={mask} offset={0} />}
              {key === "align" && (
                <motion.g initial={{ x: 26 }} animate={{ x: 0 }} transition={{ duration: 1.2 }}>
                  <path d={`M${FEATURE[0]} 52 v20 M${FEATURE[1]} 52 v20`} stroke="var(--accent)" strokeDasharray="3 3" />
                  <text x={(FEATURE[0] + FEATURE[1]) / 2} y={84} textAnchor="middle" className="svg-label-strong" style={{ fill: "var(--accent)" }}>aligning…</text>
                </motion.g>
              )}
              {key === "expose" && <Rays mask={mask} />}
              {key === "spin" && <Spinner />}
              {(key === "softbake" || key === "peb" || key === "hardbake" || key === "prep") && (
                <g>
                  {[60, 160, 260, 360, 460].map((x, k) => (
                    <motion.path
                      key={x}
                      d={`M${x} 236 q 6 -8 0 -16 q -6 -8 0 -16`}
                      stroke="var(--bad)" strokeWidth={2} fill="none"
                      animate={{ opacity: [0.2, 1, 0.2], y: [0, -4, 0] }}
                      transition={{ duration: 1.4, repeat: Infinity, delay: k * 0.15 }}
                    />
                  ))}
                  <text x={WAFER_W - 6} y={H - 4} textAnchor="end" className="svg-label">{key === "prep" ? "dehydration bake + HMDS" : "hotplate"}</text>
                </g>
              )}
              {key === "etch" && (
                <text x={(FEATURE[0] + FEATURE[1]) / 2} y={70} textAnchor="middle" className="svg-label-strong">etchant attacks unprotected SiO₂ ↓</text>
              )}
              <text x={6} y={H - 4} className="svg-label">Si</text>
              {(key === "align" || key === "expose") && (
                <text x={WAFER_W - 6} y={62} textAnchor="end" className="svg-label">{mask === "light" ? "light-field mask" : "dark-field mask"}</text>
              )}
            </CrossSection>
            <Legend
              items={[
                { label: "Si", fill: MATERIALS.si.fill },
                { label: "SiO₂", fill: MATERIALS.sio2.fill },
                { label: "Photoresist", fill: MATERIALS.resist.fill },
                { label: "Exposed resist", fill: "color-mix(in srgb, var(--m-resist) 45%, transparent)" },
                { label: "Chrome", fill: MATERIALS.mask.fill },
              ]}
            />
          </div>
        )}
        side={
          <>
            <Segmented label="Photoresist" value={resist} onChange={setResist} options={[{ value: "positive", label: "Positive" }, { value: "negative", label: "Negative" }]} />
            <Segmented label="Mask" value={mask} onChange={setMask} options={[{ value: "light", label: "Light-field" }, { value: "dark", label: "Dark-field" }]} />
            <div className="rounded-lg bg-[var(--panel-2)] p-3 text-sm leading-relaxed">
              {resist === "positive" ? (
                <><b>Positive:</b> exposed regions become <b>soluble</b> and wash away. The pattern in resist is the <b>same</b> as the chrome on the mask. Needed for VLSI features &lt; 2 µm.</>
              ) : (
                <><b>Negative:</b> exposed regions <b>cross-link and harden</b>; unexposed regions wash away. The pattern in resist is the <b>inverse</b> of the chrome on the mask.</>
              )}
            </div>
            <p className="text-xs text-[var(--ink-3)]">Change the resist or mask at the Develop step to see how the result flips. Arrow keys step through.</p>
          </>
        }
      />
  );
}

export function ResistMasks() {
  return (
      <section className="grid gap-4 md:grid-cols-3">
        <div className="panel p-4 text-sm">
          <h3 className="mb-2 font-semibold">Photoresist components</h3>
          <ul className="space-y-1.5 text-[var(--ink-2)]">
            <li><b className="text-[var(--ink)]">Polymer / resin</b>: mechanical support, etch resistance</li>
            <li><b className="text-[var(--ink)]">Solvent</b>: keeps it liquid for thin-film spin coating</li>
            <li><b className="text-[var(--ink)]">Photoactive compound (PAC)</b>: reacts to UV</li>
            <li><b className="text-[var(--ink)]">Additives</b>: tune resist behaviour</li>
          </ul>
        </div>
        <div className="panel p-4 text-sm">
          <h3 className="mb-2 font-semibold">Masks and reticles</h3>
          <ul className="space-y-1.5 text-[var(--ink-2)]">
            <li><b className="text-[var(--ink)]">Mask</b>: chrome pattern on glass or quartz</li>
            <li><b className="text-[var(--ink)]">Reticle</b>: one or a few patterns, stepped across the wafer</li>
            <li><b className="text-[var(--ink)]">Photomask</b>: many copies of the same pattern, whole wafer at once</li>
            <li><b className="text-[var(--ink)]">Light-field</b>: mostly clear; <b className="text-[var(--ink)]">Dark-field</b>: mostly chrome</li>
          </ul>
        </div>
        <div className="panel p-4 text-sm">
          <h3 className="mb-2 font-semibold">Resist performance factors</h3>
          <ul className="space-y-1.5 text-[var(--ink-2)]">
            <li>Resolution</li>
            <li>Adhesion</li>
            <li>Exposure sensitivity</li>
            <li>Process latitude</li>
            <li>Pinhole count</li>
            <li>Step coverage</li>
          </ul>
        </div>
      </section>
  );
}
