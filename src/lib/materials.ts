export type MaterialId =
  | "si" | "sio2" | "nitride" | "poly" | "resist" | "al" | "cu" | "w" | "barrier" | "bpsg" | "ntype" | "ptype" | "mask" | "glass";

export const MATERIALS: Record<MaterialId, { label: string; fill: string }> = {
  si: { label: "Silicon", fill: "var(--m-si)" },
  sio2: { label: "SiO₂", fill: "var(--m-sio2)" },
  nitride: { label: "Si₃N₄", fill: "var(--m-nitride)" },
  poly: { label: "Polysilicon", fill: "var(--m-poly)" },
  resist: { label: "Photoresist", fill: "var(--m-resist)" },
  al: { label: "Aluminium", fill: "var(--m-al)" },
  cu: { label: "Copper", fill: "var(--m-cu)" },
  w: { label: "Tungsten", fill: "var(--m-w)" },
  barrier: { label: "Ti/TiN barrier", fill: "var(--m-barrier)" },
  bpsg: { label: "BPSG", fill: "var(--m-bpsg)" },
  ntype: { label: "n-type Si", fill: "var(--m-ntype)" },
  ptype: { label: "p-type Si", fill: "var(--m-ptype)" },
  mask: { label: "Chrome", fill: "var(--m-mask)" },
  glass: { label: "Quartz", fill: "var(--m-glass)" },
};

export type Layer =
  | { id?: string; material: MaterialId; x: number; y: number; w: number; h: number; label?: string; opacity?: number }
  | { id?: string; material: MaterialId; path: string; label?: string; opacity?: number };
