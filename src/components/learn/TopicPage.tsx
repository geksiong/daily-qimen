import Link from "next/link";
import type { ReactNode } from "react";
import { TOPICS, type LearnTopic } from "@/content/learn/topics";
import { Zh } from "../ui/Zh";

/** Layout for one Learn topic: title, contents (sticky on wide screens), body, previous/next. */
export function TopicPage({ topic, children }: { topic: LearnTopic; children: ReactNode }) {
  const i = TOPICS.findIndex((t) => t.slug === topic.slug);
  const prev = TOPICS[i - 1];
  const next = TOPICS[i + 1];
  return (
    <div className="mx-auto max-w-5xl">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-ink-soft">
        <Link href="/learn/" className="underline-offset-2 hover:underline">学习 Learn</Link> <span aria-hidden>/</span> {topic.english}
      </nav>
      <header className="mb-10">
        <h1 className="flex flex-wrap items-baseline gap-x-3">
          <Zh serif className="text-3xl font-semibold tracking-[0.12em] lg:text-4xl">{topic.hanzi}</Zh>
          <i className="text-sm text-ink-soft">{topic.pinyin}</i>
          <span className="text-lg text-ink-soft">{topic.english}</span>
        </h1>
        <p className="mt-2 max-w-prose text-ink-soft">{topic.summary}</p>
      </header>
      <div className={topic.sections.length ? "lg:grid lg:grid-cols-[minmax(0,1fr)_12rem] lg:gap-10" : ""}>
        <div className="min-w-0 space-y-12">{children}</div>
        {topic.sections.length > 0 && (
          <nav aria-label="On this page" className="order-first mb-8 lg:order-last lg:mb-0">
            <div className="lg:sticky lg:top-6">
              <p className="mb-2 text-xs uppercase tracking-[0.2em] text-ink-faint">On this page</p>
              <ol className="flex flex-wrap gap-x-4 gap-y-1 text-sm lg:block lg:space-y-1.5">
                {topic.sections.map((s) => <li key={s.id}><a href={`#${s.id}`} className="text-ink-soft hover:text-ink">{s.title}</a></li>)}
              </ol>
            </div>
          </nav>
        )}
      </div>
      <nav aria-label="Topics" className="mt-16 grid gap-3 border-t border-hairline pt-6 sm:grid-cols-2">
        {prev ? <Link href={`/learn/${prev.slug}/`} className="rounded-[var(--radius-card)] border border-hairline p-4 hover:border-ink-faint"><span className="text-xs text-ink-faint">← Previous</span><span className="block"><Zh>{prev.hanzi}</Zh> {prev.english}</span></Link> : <span />}
        {next && <Link href={`/learn/${next.slug}/`} className="rounded-[var(--radius-card)] border border-hairline p-4 text-right hover:border-ink-faint"><span className="text-xs text-ink-faint">Next →</span><span className="block"><Zh>{next.hanzi}</Zh> {next.english}</span></Link>}
      </nav>
    </div>
  );
}
