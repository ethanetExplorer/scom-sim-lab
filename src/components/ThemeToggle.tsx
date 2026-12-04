"use client";
import { useEffect, useState } from "react";

type Mode = "system" | "light" | "dark";

export default function ThemeToggle() {
  const [mode, setMode] = useState<Mode>("system");
  useEffect(() => {
    try {
      const t = localStorage.getItem("theme");
      if (t === "light" || t === "dark") setMode(t);
    } catch {}
  }, []);
  function pick(m: Mode) {
    setMode(m);
    const el = document.documentElement;
    if (m === "system") delete el.dataset.theme;
    else el.dataset.theme = m;
    try {
      if (m === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", m);
    } catch {}
  }
  return (
    <div className="flex rounded-lg border border-[var(--line)] p-0.5 text-xs" role="group" aria-label="Theme">
      {(["system", "light", "dark"] as Mode[]).map((m) => (
        <button
          key={m}
          onClick={() => pick(m)}
          className={`rounded-md px-2 py-1 capitalize ${mode === m ? "bg-[var(--panel-2)] font-semibold" : "text-[var(--ink-3)]"}`}
        >
          {m === "system" ? "Auto" : m}
        </button>
      ))}
    </div>
  );
}
