import Link from "next/link";
import { TOPICS } from "@/lib/topics";
import { SIMS } from "@/sims";

export default function Home() {
  const groups = [
    { name: "Test", note: "Week of 7 Dec", items: TOPICS.filter((t) => t.exam === "Test") },
    { name: "Final Test", note: "Week of 8 Feb", items: TOPICS.filter((t) => t.exam === "Final Test") },
  ];
  return (
    <div className="space-y-10">
      <section className="pt-4">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">44SCOM · Semiconductor Manufacturing</p>
        <h1 className="mt-2 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          Learn the fab by running it.
        </h1>
        <p className="mt-3 max-w-2xl text-[var(--ink-2)]">
          Every topic is a small simulation: change a dial and watch the wafer respond. Key ideas and quick checks on each page.
        </p>
      </section>
      {groups.map((g) => (
        <section key={g.name}>
          <div className="mb-3 flex items-baseline gap-3">
            <h2 className="text-lg font-semibold">{g.name}</h2>
            <span className="text-sm text-[var(--ink-3)]">{g.note}</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((t) => {
              const ready = Boolean(SIMS[t.slug]);
              return (
                <Link
                  key={t.slug}
                  href={`/t/${t.slug}`}
                  className={`panel group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-[var(--accent)] ${ready ? "" : "opacity-60"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm text-[var(--ink-3)]">{t.code}</span>
                    {!ready && <span className="text-xs text-[var(--ink-3)]">coming soon</span>}
                  </div>
                  <h3 className="mt-1 text-lg font-semibold group-hover:text-[var(--accent)]">{t.title}</h3>
                  <p className="mt-1 text-sm text-[var(--ink-2)]">{t.blurb}</p>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
