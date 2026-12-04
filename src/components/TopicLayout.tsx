import Link from "next/link";
import type { Topic } from "@/lib/topics";
import { neighbours } from "@/lib/topics";
import { TEST_TAB } from "@/lib/tabs";
import QuickCheck, { type QuickCheckItem } from "./QuickCheck";
import KeyIdeas from "./KeyIdeas";
import TopicTabs, { type TabPanel } from "./TopicTabs";

export type TopicContent = { keyIdeas: string[]; tryThis: string[]; checks: QuickCheckItem[] };

function TestYourself({ content }: { content: TopicContent }) {
  return (
    <div className="space-y-8">
      {content.tryThis.length > 0 && (
        <section>
          <h2 className="mb-1 text-lg font-semibold">Try this in the simulations</h2>
          <p className="mb-3 text-sm text-[var(--ink-3)]">Predict the answer first, then check it in the tabs above.</p>
          <ol className="max-w-3xl space-y-2">
            {content.tryThis.map((t, i) => (
              <li key={i} className="flex gap-3 text-[15px] leading-relaxed">
                <span className="font-mono font-semibold text-[var(--accent)]">{i + 1}</span>
                <span>{t}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
      {content.checks.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Quick check</h2>
          <QuickCheck items={content.checks} />
        </section>
      )}
    </div>
  );
}

export default function TopicLayout({ topic, content, tabs }: { topic: Topic; content: TopicContent; tabs: TabPanel[] }) {
  const { prev, next } = neighbours(topic.slug);
  const all: TabPanel[] = [...tabs, { ...TEST_TAB, node: <TestYourself content={content} /> }];
  return (
    <article className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link href="/" className="text-[var(--ink-3)] hover:text-[var(--ink)]">All topics</Link>
          <span className="text-[var(--ink-3)]">/</span>
          <span className="font-mono text-[var(--ink-2)]">Topic {topic.code}</span>
          <span className={`rounded-full px-2 py-0.5 font-medium ${topic.exam === "Test" ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "bg-[var(--panel-2)] text-[var(--ink-2)]"}`}>
            {topic.exam}
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{topic.title}</h1>
        <KeyIdeas items={content.keyIdeas} />
      </header>

      <TopicTabs tabs={all} />

      <nav className="flex justify-between gap-3 border-t border-[var(--line)] pt-6 text-sm">
        {prev ? (
          <Link href={`/t/${prev.slug}`} className="rounded-lg px-3 py-2 hover:bg-[var(--panel-2)]">
            <div className="text-xs text-[var(--ink-3)]">← {prev.code}</div>
            {prev.title}
          </Link>
        ) : <span />}
        {next ? (
          <Link href={`/t/${next.slug}`} className="rounded-lg px-3 py-2 text-right hover:bg-[var(--panel-2)]">
            <div className="text-xs text-[var(--ink-3)]">{next.code} →</div>
            {next.title}
          </Link>
        ) : <span />}
      </nav>
    </article>
  );
}
