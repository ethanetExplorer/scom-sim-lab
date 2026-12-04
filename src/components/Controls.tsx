"use client";
import type { ReactNode } from "react";

export function Slider(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  hint?: string;
}) {
  const { label, value, min, max, step = 1, onChange, format, hint } = props;
  return (
    <label className="block">
      <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-[var(--accent)]">{format ? format(value) : value}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      {hint && <div className="mt-0.5 text-xs text-[var(--ink-3)]">{hint}</div>}
    </label>
  );
}

export function Segmented<T extends string | number>(props: {
  label?: string;
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
}) {
  return (
    <div>
      {props.label && <div className="mb-1 text-sm font-medium">{props.label}</div>}
      <div className="flex flex-wrap gap-1 rounded-lg bg-[var(--panel-2)] p-1" role="radiogroup" aria-label={props.label}>
        {props.options.map((o) => {
          const on = o.value === props.value;
          return (
            <button
              key={String(o.value)}
              role="radio"
              aria-checked={on}
              onClick={() => props.onChange(o.value)}
              className={`flex-1 whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm transition ${
                on ? "bg-[var(--panel)] font-semibold text-[var(--ink)] shadow-sm" : "text-[var(--ink-2)] hover:text-[var(--ink)]"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Button(props: { onClick: () => void; children: ReactNode; variant?: "primary" | "ghost"; disabled?: boolean; ariaLabel?: string }) {
  const primary = props.variant !== "ghost";
  return (
    <button
      onClick={props.onClick}
      disabled={props.disabled}
      aria-label={props.ariaLabel}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition disabled:opacity-40 ${
        primary ? "bg-[var(--accent)] text-[var(--accent-ink)] hover:brightness-110" : "border border-[var(--line)] hover:bg-[var(--panel-2)]"
      }`}
    >
      {props.children}
    </button>
  );
}

/** A drawing + controls block. Controls sit right on wide screens, below on narrow ones. */
export function SimFrame(props: { title?: string; figure: ReactNode; controls?: ReactNode; footer?: ReactNode }) {
  return (
    <section className="panel overflow-hidden">
      {props.title && <h3 className="border-b border-[var(--line)] px-4 py-2.5 text-sm font-semibold">{props.title}</h3>}
      <div className={`grid gap-0 ${props.controls ? "lg:grid-cols-[1fr_300px]" : ""}`}>
        <div className="min-w-0 p-3 sm:p-4">{props.figure}</div>
        {props.controls && <div className="space-y-4 border-t border-[var(--line)] p-4 lg:border-l lg:border-t-0">{props.controls}</div>}
      </div>
      {props.footer && <div className="border-t border-[var(--line)] px-4 py-3 text-sm">{props.footer}</div>}
    </section>
  );
}

export function Legend({ items }: { items: { label: string; fill: string }[] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--ink-2)]">
      {items.map((i) => (
        <span key={i.label} className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border border-black/10" style={{ background: i.fill }} />
          {i.label}
        </span>
      ))}
    </div>
  );
}
