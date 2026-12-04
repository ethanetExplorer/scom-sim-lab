"use client";
import { useState } from "react";

export type QuickCheckItem = { q: string; options: string[]; answer: number; why: string };

function One({ item, n }: { item: QuickCheckItem; n: number }) {
  const [pick, setPick] = useState<number | null>(null);
  const done = pick !== null;
  return (
    <div className="panel p-4">
      <div className="mb-3 text-sm font-medium">
        <span className="mr-2 font-mono text-[var(--ink-3)]">Q{n}</span>
        {item.q}
      </div>
      <div className="grid gap-1.5">
        {item.options.map((o, i) => {
          const right = i === item.answer;
          const chosen = i === pick;
          const style = !done
            ? "border-[var(--line)] hover:border-[var(--accent)]"
            : right
              ? "border-[var(--good)] bg-[color-mix(in_srgb,var(--good)_12%,transparent)]"
              : chosen
                ? "border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_10%,transparent)]"
                : "border-[var(--line)] opacity-60";
          return (
            <button key={i} disabled={done} onClick={() => setPick(i)} className={`rounded-lg border px-3 py-2 text-left text-sm transition ${style}`}>
              {o}
            </button>
          );
        })}
      </div>
      {done && (
        <div className="mt-3 text-sm">
          <span className={`font-semibold ${pick === item.answer ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
            {pick === item.answer ? "Correct. " : "Not quite. "}
          </span>
          <span className="text-[var(--ink-2)]">{item.why}</span>
          <button className="ml-2 text-xs text-[var(--accent)] underline" onClick={() => setPick(null)}>
            retry
          </button>
        </div>
      )}
    </div>
  );
}

export default function QuickCheck({ items }: { items: QuickCheckItem[] }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {items.map((it, i) => (
        <One key={i} item={it} n={i + 1} />
      ))}
    </div>
  );
}
