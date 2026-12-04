export type MosType = "nmos" | "pmos";
export type MosMode = "enhancement" | "depletion";

/** Illustrative threshold voltages (the slides give no values). */
export function VT(o: { type: MosType; mode: MosMode }): number {
  const base = o.mode === "enhancement" ? 1 : -1;
  return o.type === "nmos" ? base : -base;
}

/** Gate overdrive in the "turn-on" direction: positive means the channel is inverted. */
export function overdrive(o: { type: MosType; mode: MosMode; vgs: number }): number {
  const vt = VT(o);
  return o.type === "nmos" ? o.vgs - vt : vt - o.vgs;
}

export function mosState(o: { type: MosType; mode: MosMode; vgs: number }): { on: boolean; channelStrength: number } {
  const od = overdrive(o);
  return { on: od > 0, channelStrength: Math.min(1, Math.max(0, od / 3)) };
}

/** Illustrative square-law drain current, normalised (arbitrary units). */
export function drainCurrent(o: { type: MosType; mode: MosMode; vgs: number }, wOverL = 1): number {
  const od = Math.max(0, overdrive(o));
  return wOverL * od * od;
}
