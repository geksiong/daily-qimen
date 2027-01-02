import type { ReactNode } from "react";

/** The reader's own card at the top of Advisor's birth and yearly Qimen charts (UI_UX §3.5, §3.6a). */
export function PersonCard({ label, you }: { label: string; you: { headline: string; advice: string; around: string | null; cautions: string[] } }) {
  return (
    <section aria-labelledby="qimen-you" className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5 sm:p-7">
      <p className="text-sm text-ink-soft">{label}</p>
      <h2 id="qimen-you" className="mt-1 text-2xl font-semibold leading-snug">{you.headline}</h2>
      <p className="mt-3">{you.advice}{you.around && ` ${you.around}`}</p>
      {you.cautions.length > 0 && <p className="mt-3 text-sm text-ink-soft">{you.cautions.join(" ")}</p>}
    </section>
  );
}

/** A heading with short rows under it. */
export function PlainList({ id, title, intro, rows }: { id: string; title: string; intro: string; rows: { name: string; text: string; note?: ReactNode }[] }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-ink-soft">{intro}</p>
      <dl className="mt-3 divide-y divide-hairline border-y border-hairline">
        {rows.map((r) => (
          <div key={r.name} className="grid grid-cols-[7.5rem_1fr] gap-x-4 py-3">
            <dt className="font-semibold">{r.name}</dt>
            <dd>{r.text}{r.note && <span className="mt-0.5 block text-sm text-ink-soft">{r.note}</span>}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
