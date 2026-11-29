import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Zh } from "@/components/ui/Zh";
import { TOPICS } from "@/content/learn/topics";

export const metadata: Metadata = { title: "Learn", description: "Reference material for BaZi, the Tong Shu almanac and Qimen Dunjia." };

export default function LearnIndex() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader hanzi="学习" english="Learn" subtitle="Reference material for the systems behind the daily guide. Start with Foundations, or jump to any topic." />
      <ol className="grid gap-4 sm:grid-cols-2">
        {TOPICS.map((t, i) => (
          <li key={t.slug}>
            <Link href={`/learn/${t.slug}/`} className="group flex h-full flex-col rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5 transition-colors hover:border-ink-faint">
              <span className="text-xs tabular-nums text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
              <span className="mt-1 flex items-baseline gap-2">
                <Zh serif className="text-2xl">{t.hanzi}</Zh>
                <span className="font-medium group-hover:underline group-hover:underline-offset-2">{t.english}</span>
              </span>
              <span className="mt-2 text-sm text-ink-soft">{t.summary}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
