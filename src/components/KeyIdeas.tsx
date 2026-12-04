"use client";
import { useState } from "react";

const SHOWN = 3;

/** The first few key ideas, with the rest one click away. */
export default function KeyIdeas({ items }: { items: string[] }) {
  const [all, setAll] = useState(false);
  const list = all ? items : items.slice(0, SHOWN);
  const hidden = items.length - SHOWN;
  return (
    <section aria-label="Key ideas" className="max-w-3xl">
      <ul className="space-y-1.5 text-[15px] leading-relaxed text-[var(--ink-2)]">
        {list.map((k, i) => (
          <li key={i} className="flex gap-2.5">
            <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
            <span dangerouslySetInnerHTML={{ __html: k }} />
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <button onClick={() => setAll((a) => !a)} className="mt-1.5 pl-4 text-sm text-[var(--accent)] hover:underline">
          {all ? "Show fewer" : `Show ${hidden} more key idea${hidden > 1 ? "s" : ""}`}
        </button>
      )}
    </section>
  );
}
