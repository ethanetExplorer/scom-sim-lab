import { notFound } from "next/navigation";
import Link from "next/link";
import { TOPICS, topicBySlug } from "@/lib/topics";
import { SIMS } from "@/sims";
import TopicLayout from "@/components/TopicLayout";
import { TABS } from "@/lib/tabs";

export function generateStaticParams() {
  return TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = topicBySlug(slug);
  return { title: t ? `${t.code} ${t.title} · SCOM Sim Lab` : "SCOM Sim Lab" };
}

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = topicBySlug(slug);
  if (!topic) notFound();
  const entry = SIMS[slug];
  if (!entry) {
    return (
      <div className="panel mx-auto max-w-lg p-8 text-center">
        <div className="font-mono text-sm text-[var(--ink-3)]">Topic {topic.code}</div>
        <h1 className="mt-1 text-2xl font-bold">{topic.title}</h1>
        <p className="mt-3 text-[var(--ink-2)]">This simulation is coming soon.</p>
        <Link href="/" className="mt-5 inline-block text-[var(--accent)] underline">Back to all topics</Link>
      </div>
    );
  }
  const tabs = TABS[slug].map((t) => {
    const Panel = entry.panels[t.id];
    if (!Panel) throw new Error(`No panel for tab ${slug}#${t.id}`);
    return { id: t.id, label: t.label, node: <Panel /> };
  });
  return <TopicLayout topic={topic} content={entry.content} tabs={tabs} />;
}
