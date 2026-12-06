"use client";

import { useState } from "react";
import { BONE_WEIGHT_INTERPRETATIONS } from "@/content/boneWeightInterpretations";
import { BONE_WEIGHT_POEMS } from "@/content/boneWeightPoems";
import { BONE_WEIGHT_TRANSLATIONS } from "@/content/boneWeightTranslations";

const label = (index: number) => ((index + 21) / 10).toFixed(1);

export function BoneWeightVerseBrowser() {
  const [selected, setSelected] = useState(0);
  return <div className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <label className="text-sm font-medium" htmlFor="verse-weight">Choose a weight</label>
      <select id="verse-weight" value={selected} onChange={(event) => setSelected(Number(event.target.value))} className="rounded-[var(--radius-card)] border border-hairline bg-paper px-3 py-2 text-sm">
        {BONE_WEIGHT_POEMS.map((_, index) => <option key={index} value={index}>{label(index)} liang</option>)}
      </select>
    </div>
    <div role="group" aria-label="All 52 bone weights" className="mt-5 grid grid-cols-6 gap-1.5 sm:grid-cols-9">
      {BONE_WEIGHT_POEMS.map((_, index) => <button key={index} type="button" onClick={() => setSelected(index)} aria-pressed={selected === index}
        className={`rounded-[var(--radius-card)] border px-1 py-1.5 text-xs tabular-nums transition-colors ${selected === index ? "border-cinnabar bg-cinnabar text-[var(--cinnabar-ink)]" : "border-hairline hover:border-ink-faint"}`}>
        {label(index)}
      </button>)}
    </div>
    <article aria-live="polite" className="mt-6 border-t border-hairline pt-5">
      <h3 className="text-xl font-semibold tabular-nums">{label(selected)} liang</h3>
      <p lang="zh-Hant" className="zh-block mt-4 font-zh-serif text-lg">{BONE_WEIGHT_POEMS[selected]}</p>
      <h4 className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">English translation</h4>
      <p className="mt-2">{BONE_WEIGHT_TRANSLATIONS[selected]}</p>
      <h4 className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">Reading note</h4>
      <p className="mt-2 text-sm text-ink-soft">{BONE_WEIGHT_INTERPRETATIONS[selected]}</p>
    </article>
  </div>;
}
