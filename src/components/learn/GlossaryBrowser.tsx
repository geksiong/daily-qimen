"use client";

import { useMemo, useState } from "react";
import { GLOSSARY, searchGlossary } from "@/content/learn/glossaryIndex";
import { inputClass } from "../ui/form";
import { HanziPinyin } from "./primitives";

export function GlossaryBrowser() {
  const [q, setQ] = useState("");
  const results = useMemo(() => searchGlossary(q), [q]);
  const groups = useMemo(() => {
    const m = new Map<string, typeof results>();
    for (const r of results) m.set(r.category, [...(m.get(r.category) ?? []), r]);
    return [...m.entries()];
  }, [results]);

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-10 -mx-1 bg-paper px-1 py-2">
        <label htmlFor="gq" className="sr-only">Search the glossary</label>
        <input id="gq" type="search" className={inputClass} value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Search: 开门, kaimen, kāi mén, open, door…" autoComplete="off" />
        <p aria-live="polite" className="mt-1 text-xs text-ink-faint">{results.length} of {GLOSSARY.length} terms</p>
      </div>
      {groups.map(([cat, items]) => (
        <section key={cat} aria-label={cat}>
          <h2 className="mb-2 text-sm font-medium text-ink-soft">{cat}</h2>
          <dl className="divide-y divide-hairline rounded-[var(--radius-card)] border border-hairline bg-paper-raised">
            {items.map((t) => (
              <div key={`${cat}-${t.id}`} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3 px-4 py-2.5 sm:grid-cols-[6.5rem_12rem_minmax(0,1fr)]">
                <dt><HanziPinyin hanzi={t.hanzi} pinyin={t.pinyin} /></dt>
                <dd className="font-medium">
                  {t.english}
                  {!t.meaning && <a href={t.href} className="ml-3 whitespace-nowrap text-sm font-normal text-ink-soft underline underline-offset-2 sm:hidden">more</a>}
                </dd>
                <dd className={`col-span-2 text-sm text-ink-soft sm:col-span-1 ${t.meaning ? "" : "hidden sm:block"}`}>
                  {t.meaning ?? ""} <a href={t.href} className="whitespace-nowrap underline underline-offset-2">more</a>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      {results.length === 0 && <p className="text-sm text-ink-soft">No terms match &ldquo;{q}&rdquo;.</p>}
    </div>
  );
}
