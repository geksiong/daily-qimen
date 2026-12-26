import type { ReactNode } from "react";
import { Zh } from "../ui/Zh";

/** A titled section with an anchor; `hanzi` is shown with its pinyin for learners. */
export function LearnSection({ id, title, hanzi, pinyin, children }: { id: string; title: string; hanzi?: string; pinyin?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-20 space-y-4">
      <h2 id={`${id}-h`} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-hairline pb-2">
        <span className="text-xl font-medium">{title}</span>
        {hanzi && <span className="text-ink-soft"><Zh serif className="text-lg text-ink">{hanzi}</Zh> {pinyin && <i className="text-sm">{pinyin}</i>}</span>}
      </h2>
      <div className="space-y-4 leading-relaxed text-ink [&_p]:max-w-prose">{children}</div>
    </section>
  );
}

/** Hanzi with pinyin underneath (ruby-style), for tables and inline terms. */
export function HanziPinyin({ hanzi, pinyin, size = "md" }: { hanzi: string; pinyin: string; size?: "md" | "lg" }) {
  return (
    <ruby className="font-zh-serif" lang="zh-Hans">
      <span className={size === "lg" ? "text-2xl" : "text-lg"}>{hanzi}</span>
      <rt lang="zh-Latn-pinyin" className="font-sans text-[0.65rem] text-ink-soft not-italic">{pinyin}</rt>
    </ruby>
  );
}

export function RefTable({ caption, head, compact = false, children }: { caption?: string; head: ReactNode[]; compact?: boolean; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] border border-hairline bg-paper-raised">
      <table className={`w-full border-collapse text-sm ${compact ? "" : "min-w-[34rem]"}`}>
        {caption && <caption className={`${compact ? "px-3" : "px-4"} pt-3 text-left text-xs text-ink-soft`}>{caption}</caption>}
        <thead>
          <tr className="border-b border-hairline text-left text-xs text-ink-soft">
            {head.map((h, i) => <th key={i} scope="col" className={`${compact ? "px-3" : "px-4"} py-2 font-medium`}>{h}</th>)}
          </tr>
        </thead>
        <tbody className={`divide-y divide-hairline [&_td]:py-2 [&_td]:align-middle ${compact ? "[&_td]:px-3" : "[&_td]:px-4"}`}>{children}</tbody>
      </table>
    </div>
  );
}

/** Marks where this app simplifies or has not yet verified a method (VERIFICATION.md). */
export function Note({ kind = "note", children }: { kind?: "note" | "simplified" | "provisional"; children: ReactNode }) {
  const label = { note: "Note", simplified: "Simplified in this app", provisional: "Provisional" }[kind];
  return (
    <aside className={`rounded-[var(--radius-card)] border-l-2 px-4 py-3 text-sm ${kind === "note" ? "border-ink-faint bg-paper-raised" : "st-amber border-[var(--warn-fg)]"}`}>
      <p className="mb-1 text-xs font-medium uppercase tracking-wide opacity-80">{label}</p>
      <div className="space-y-2">{children}</div>
    </aside>
  );
}

export function ElementTag({ el, children }: { el: string; children: ReactNode }) {
  return <span className={`el-${el} rounded px-1.5 py-0.5`} style={{ background: "var(--el-bg)" }}>{children}</span>;
}
