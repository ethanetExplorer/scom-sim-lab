"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { tabFromHash } from "@/lib/tabs";

export type TabPanel = { id: string; label: string; node: ReactNode };

/** Shows one panel at a time. The active tab is kept in the URL hash so reload/back keep your place. */
export default function TopicTabs({ tabs }: { tabs: TabPanel[] }) {
  const ids = tabs.map((t) => t.id);
  const [active, setActive] = useState(ids[0]);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setActive(tabFromHash(window.location.hash, ids));
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join("|")]);

  function go(id: string, scroll = false) {
    setActive(id);
    history.replaceState(null, "", `#${id}`);
    if (scroll) barRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // keep the active tab visible in the horizontally scrolling bar (narrow screens)
  useEffect(() => {
    const bar = barRef.current;
    const btn = bar?.querySelector<HTMLElement>(`#tab-${active}`);
    if (bar && btn) bar.scrollLeft = Math.max(0, btn.offsetLeft - 24);
  }, [active]);

  const i = Math.max(0, ids.indexOf(active));
  const next = tabs[i + 1];
  return (
    <div className="space-y-5">
      <div ref={barRef} className="relative -mx-4 scroll-mt-20 overflow-x-auto px-4">
        <div role="tablist" aria-label="Sections" className="flex w-max gap-1 border-b border-[var(--line)]">
          {tabs.map((t, k) => {
            const on = t.id === active;
            return (
              <button
                key={t.id}
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={on}
                aria-controls={`panel-${t.id}`}
                onClick={() => go(t.id)}
                className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm transition ${
                  on ? "border-[var(--accent)] font-semibold text-[var(--ink)]" : "border-transparent text-[var(--ink-3)] hover:text-[var(--ink)]"
                }`}
              >
                <span className="mr-1.5 font-mono text-xs opacity-60">{k + 1}</span>
                {t.label}
              </button>
            );
          })}
        </div>
      </div>
      <div role="tabpanel" id={`panel-${tabs[i].id}`} aria-labelledby={`tab-${tabs[i].id}`} className="space-y-5">
        {tabs[i].node}
      </div>
      {next && (
        <div className="flex justify-end">
          <button onClick={() => go(next.id, true)} className="rounded-lg px-3 py-2 text-sm font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)]">
            Next: {next.label} →
          </button>
        </div>
      )}
    </div>
  );
}
