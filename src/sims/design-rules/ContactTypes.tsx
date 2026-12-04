"use client";
import { useState } from "react";
import { Segmented } from "@/components/Controls";
import { MATERIALS } from "@/lib/materials";

type K = "normal" | "via" | "butting" | "buried";
const INFO: Record<K, string> = {
  normal: "Normal contact: a cut through the SiO₂ lets metal reach diffusion (or poly).",
  via: "Via: connects metal 1 to metal 2 through the inter-metal oxide (double-metal process).",
  butting: "Butting contact: one metal contact straddles poly and diffusion side by side, joining both.",
  buried: "Buried contact: poly touches diffusion directly through a cut in the gate oxide, with no metal needed.",
};

export default function ContactTypes() {
  const [k, setK] = useState<K>("normal");
  const m = MATERIALS;
  return (
    <section className="panel overflow-hidden">
      <h3 className="border-b border-[var(--line)] px-4 py-2.5 text-sm font-semibold">Contact cuts (cross-section)</h3>
      <div className="grid lg:grid-cols-[1fr_300px]">
        <div className="p-4">
          <svg viewBox="0 0 400 200" className="h-auto w-full" role="img" aria-label={INFO[k]}>
            <rect x={0} y={130} width={400} height={70} fill={m.si.fill} />
            <rect x={110} y={130} width={180} height={30} fill={m.ntype.fill} />
            {k === "normal" && (
              <>
                <rect x={0} y={90} width={400} height={40} fill={m.sio2.fill} />
                <rect x={170} y={90} width={60} height={40} fill={m.al.fill} />
                <rect x={120} y={70} width={160} height={20} fill={m.al.fill} />
              </>
            )}
            {k === "via" && (
              <>
                <rect x={0} y={90} width={400} height={40} fill={m.sio2.fill} />
                <rect x={60} y={70} width={280} height={20} fill={m.al.fill} />
                <rect x={0} y={30} width={400} height={40} fill={m.bpsg.fill} />
                <rect x={175} y={30} width={50} height={40} fill={m.w.fill} />
                <rect x={120} y={10} width={160} height={20} fill={m.al.fill} />
                <text x={290} y={84} className="svg-label">metal 1</text>
                <text x={290} y={24} className="svg-label">metal 2</text>
              </>
            )}
            {k === "butting" && (
              <>
                <rect x={0} y={90} width={400} height={40} fill={m.sio2.fill} />
                <rect x={230} y={115} width={110} height={15} fill={m.poly.fill} />
                <rect x={180} y={90} width={100} height={40} fill={m.al.fill} />
                <rect x={150} y={70} width={160} height={20} fill={m.al.fill} />
                <text x={300} y={112} className="svg-label">poly</text>
              </>
            )}
            {k === "buried" && (
              <>
                <rect x={0} y={115} width={400} height={15} fill={m.sio2.fill} />
                <rect x={170} y={115} width={60} height={15} fill={m.poly.fill} />
                <rect x={120} y={95} width={220} height={20} fill={m.poly.fill} />
                <text x={300} y={90} className="svg-label">poly</text>
              </>
            )}
            <text x={8} y={192} className="svg-label">Si substrate</text>
            <text x={200} y={152} textAnchor="middle" className="svg-label-strong">n+ diffusion</text>
          </svg>
        </div>
        <div className="space-y-3 border-t border-[var(--line)] p-4 lg:border-l lg:border-t-0">
          <Segmented value={k} onChange={setK} options={[{ value: "normal", label: "Normal" }, { value: "via", label: "Via" }, { value: "butting", label: "Butting" }, { value: "buried", label: "Buried" }]} />
          <p className="text-sm text-[var(--ink-2)]">{INFO[k]}</p>
          <p className="text-xs text-[var(--ink-3)]">Layers are insulated from each other by SiO₂, so a contact cut (an opening in the oxide) is needed wherever two conductors connect.</p>
        </div>
      </div>
    </section>
  );
}
