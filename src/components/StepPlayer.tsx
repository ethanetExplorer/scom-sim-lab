"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "./Controls";

export type Step = { title: string; caption: ReactNode };

export default function StepPlayer(props: {
  steps: Step[];
  index: number;
  onIndex: (i: number) => void;
  render: (i: number) => ReactNode;
  side?: ReactNode;
  intervalMs?: number;
}) {
  const { steps, index, onIndex, render, intervalMs = 2600 } = props;
  const [playing, setPlaying] = useState(false);
  const last = steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (index >= last) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => onIndex(index + 1), intervalMs);
    return () => clearTimeout(id);
  }, [playing, index, last, onIndex, intervalMs]);

  useEffect(() => {
    function key(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") onIndex(Math.min(last, index + 1));
      if (e.key === "ArrowLeft") onIndex(Math.max(0, index - 1));
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [index, last, onIndex]);

  const step = steps[index];
  return (
    <section className="panel overflow-hidden">
      <div className={`grid ${props.side ? "lg:grid-cols-[1fr_300px]" : ""}`}>
        <div className="min-w-0 p-3 sm:p-4">{render(index)}</div>
        {props.side && <div className="space-y-4 border-t border-[var(--line)] p-4 lg:border-l lg:border-t-0">{props.side}</div>}
      </div>
      <div className="border-t border-[var(--line)] p-4">
        <div className="mb-2 flex items-center gap-2">
          <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-xs text-[var(--accent)]">
            {index + 1}/{steps.length}
          </span>
          <h4 className="font-semibold">{step.title}</h4>
        </div>
        <div className="min-h-[3rem] text-sm leading-relaxed text-[var(--ink-2)]">{step.caption}</div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button variant="ghost" onClick={() => onIndex(Math.max(0, index - 1))} disabled={index === 0} ariaLabel="Previous step">
            ← Prev
          </Button>
          <Button
            onClick={() => {
              if (index >= last) onIndex(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? "Pause" : index >= last ? "Replay" : "Play"}
          </Button>
          <Button variant="ghost" onClick={() => onIndex(Math.min(last, index + 1))} disabled={index === last} ariaLabel="Next step">
            Next →
          </Button>
          <div className="ml-auto hidden gap-1 sm:flex" aria-hidden>
            {steps.map((_, i) => (
              <button
                key={i}
                tabIndex={-1}
                onClick={() => onIndex(i)}
                className={`h-2 w-2 rounded-full ${i === index ? "bg-[var(--accent)]" : i < index ? "bg-[var(--ink-3)]" : "bg-[var(--line)]"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
