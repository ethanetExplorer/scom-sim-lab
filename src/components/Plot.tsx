"use client";

export type Series = { points: [number, number][]; label?: string; color?: string; dashed?: boolean };

function ticks(min: number, max: number, n = 5): number[] {
  const span = max - min || 1;
  const raw = span / n;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(Number(v.toPrecision(6)));
  return out;
}

export default function Plot(props: {
  xDomain: [number, number];
  yDomain: [number, number];
  series: Series[];
  marker?: { x: number; y: number; label?: string };
  xLabel: string;
  yLabel: string;
  height?: number;
  bands?: { x0: number; x1: number; label: string; color: string }[];
  logY?: boolean;
}) {
  const W = 520;
  const H = props.height ?? 260;
  const m = { l: 52, r: 14, t: 14, b: 40 };
  const [x0, x1] = props.xDomain;
  const [y0, y1] = props.yDomain;
  const ly = (v: number) => (props.logY ? Math.log10(Math.max(v, 1e-30)) : v);
  const sx = (x: number) => m.l + ((x - x0) / (x1 - x0 || 1)) * (W - m.l - m.r);
  const sy = (y: number) => H - m.b - ((ly(y) - ly(y0)) / (ly(y1) - ly(y0) || 1)) * (H - m.t - m.b);
  const clampY = (y: number) => Math.min(H - m.b, Math.max(m.t, sy(y)));
  const xt = ticks(x0, x1);
  const yt = props.logY
    ? Array.from({ length: Math.round(ly(y1) - ly(y0)) + 1 }, (_, i) => Math.pow(10, Math.round(ly(y0)) + i))
    : ticks(y0, y1);
  const fmtX = (v: number) => (Math.abs(v) >= 1000 ? v.toExponential(0) : String(v));
  const fmt = (v: number) => (props.logY ? `1e${Math.round(Math.log10(v))}` : fmtX(v));
  const r2 = (v: number) => Math.round(v * 100) / 100; // stable between server and client renders

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${props.yLabel} vs ${props.xLabel}`}>
      {props.bands?.map((b) => (
        <g key={b.label}>
          <rect x={sx(b.x0)} y={m.t} width={Math.max(0, sx(b.x1) - sx(b.x0))} height={H - m.t - m.b} fill={b.color} opacity={0.12} />
          <text x={(sx(b.x0) + sx(b.x1)) / 2} y={m.t + 12} textAnchor="middle" className="svg-label">{b.label}</text>
        </g>
      ))}
      {yt.map((v) => (
        <g key={`y${v}`}>
          <line x1={m.l} x2={W - m.r} y1={sy(v)} y2={sy(v)} stroke="var(--line)" strokeWidth={1} />
          <text x={m.l - 6} y={sy(v) + 4} textAnchor="end" className="svg-label">{fmt(v)}</text>
        </g>
      ))}
      {xt.map((v) => (
        <text key={`x${v}`} x={sx(v)} y={H - m.b + 16} textAnchor="middle" className="svg-label">{fmtX(v)}</text>
      ))}
      <line x1={m.l} x2={W - m.r} y1={H - m.b} y2={H - m.b} stroke="var(--ink-3)" />
      <line x1={m.l} x2={m.l} y1={m.t} y2={H - m.b} stroke="var(--ink-3)" />
      <text x={(m.l + W - m.r) / 2} y={H - 6} textAnchor="middle" className="svg-label">{props.xLabel}</text>
      <text transform={`translate(13 ${(m.t + H - m.b) / 2}) rotate(-90)`} textAnchor="middle" className="svg-label">{props.yLabel}</text>
      {props.series.map((s, i) => (
        <g key={i}>
          <polyline
            fill="none"
            stroke={s.color ?? "var(--accent)"}
            strokeWidth={2.25}
            strokeDasharray={s.dashed ? "5 4" : undefined}
            points={s.points.filter(([x]) => x >= x0 && x <= x1).map(([x, y]) => `${r2(sx(x))},${r2(clampY(y))}`).join(" ")}
          />
          {s.label && s.points.length > 0 && (() => {
            const pts = s.points.filter(([x]) => x >= x0 && x <= x1);
            const [lx, lyv] = pts[Math.floor(pts.length * 0.7)] ?? pts[pts.length - 1];
            return <text x={sx(lx) + 4} y={clampY(lyv) - 6} className="svg-label" style={{ fill: s.color ?? "var(--accent)" }}>{s.label}</text>;
          })()}
        </g>
      ))}
      {props.marker && (
        <g>
          <line x1={sx(props.marker.x)} x2={sx(props.marker.x)} y1={clampY(props.marker.y)} y2={H - m.b} stroke="var(--ink-3)" strokeDasharray="3 3" />
          <circle cx={sx(props.marker.x)} cy={clampY(props.marker.y)} r={5} fill="var(--accent)" stroke="var(--panel)" strokeWidth={2} />
          {props.marker.label && (
            <text x={sx(props.marker.x) + 8} y={clampY(props.marker.y) + 14} className="svg-label-strong">{props.marker.label}</text>
          )}
        </g>
      )}
    </svg>
  );
}
