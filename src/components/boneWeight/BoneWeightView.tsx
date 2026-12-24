"use client";

import { useState, type FormEvent } from "react";
import { calculateBoneWeight, type BoneWeightResult } from "@/engine/boneWeight";
import { boneWeightReading } from "@/lib/boneWeightReading";
import { useData } from "../DataProvider";
import { PageHeader } from "../ui/PageHeader";
import { Zh } from "../ui/Zh";

const liang = (tenths: number) => (tenths / 10).toFixed(1);
const inputClass = "mt-2 w-full rounded-[var(--radius-card)] border border-hairline bg-paper-raised px-3 py-2 text-ink focus-visible:border-focus";

export function BoneWeightView() {
  const { activeProfile } = useData();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [result, setResult] = useState<BoneWeightResult | null>(null);
  const [error, setError] = useState("");
  const reading = result && boneWeightReading(result.total);

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      setResult(calculateBoneWeight(date, time));
      setError("");
    } catch (cause) {
      setResult(null);
      setError(cause instanceof Error ? cause.message : "Could not calculate this date.");
    }
  }

  function fillProfile() {
    if (!activeProfile?.birthTime) return;
    setDate(activeProfile.birthDate);
    setTime(activeProfile.birthTime.slice(0, 5));
    setResult(null);
    setError("");
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader hanzi="称骨" english="Bone Weight" subtitle="A traditional four-part birth weight and its matching verse." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h2 className="text-lg font-semibold">Birth details</h2><p className="mt-1 text-sm text-ink-soft">Use the date and clock time recorded at birth.</p></div>
            {activeProfile?.birthTime && <button type="button" onClick={fillProfile} className="rounded-[var(--radius-card)] border border-hairline px-3 py-1.5 text-sm hover:bg-paper">Use {activeProfile.name}</button>}
          </div>
          <form onSubmit={calculate} className="mt-6 space-y-5">
            <label className="block text-sm font-medium">Birth date · Gregorian
              <input className={inputClass} type="date" value={date} min="1900-01-01" max="2100-12-31" required onChange={(event) => { setDate(event.target.value); setResult(null); }} />
            </label>
            <label className="block text-sm font-medium">Birth time · local clock
              <input className={inputClass} type="time" value={time} required onChange={(event) => { setTime(event.target.value); setResult(null); }} />
            </label>
            <p className="text-xs leading-relaxed text-ink-soft">The lunar day changes at 23:00 for this calculation. Leap months use the weight of the corresponding numbered month. The recorded local clock time sets the two-hour period.</p>
            {error && <p role="alert" className="text-sm text-[var(--bad-fg)]">{error}</p>}
            <button type="submit" className="w-full rounded-[var(--radius-card)] bg-cinnabar px-4 py-2.5 font-medium text-[var(--cinnabar-ink)] hover:opacity-90">Calculate bone weight</button>
          </form>
        </section>

        <section aria-live="polite" className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5 sm:p-7">
          {result ? <>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft">Your total</p>
            <div className="mt-2 flex items-baseline gap-2"><strong className="font-zh-serif text-5xl font-semibold text-cinnabar">{liang(result.total)}</strong><span className="text-lg text-ink-soft">liang · 两</span></div>
            <p className="mt-3 text-sm text-ink-soft"><Zh>{result.lunar.yearName}年 {result.lunar.monthName}{result.lunar.dayName} · {result.hourBranch}时</Zh></p>
            <dl className="mt-7 divide-y divide-hairline border-y border-hairline">
              {[
                ["Year", result.lunar.yearName, result.yearWeight],
                ["Lunar month", result.lunar.monthName, result.monthWeight],
                ["Lunar day", result.lunar.dayName, result.dayWeight],
                ["Birth hour", `${result.hourBranch}时`, result.hourWeight],
              ].map(([label, value, weight]) => <div key={String(label)} className="flex items-center justify-between gap-3 py-2.5 text-sm"><dt>{label} <Zh className="ml-1 text-ink-soft">{value}</Zh></dt><dd className="tabular-nums">{liang(Number(weight))} 两</dd></div>)}
            </dl>
            <h3 className="mt-7 text-sm font-semibold">Traditional verse</h3>
            {reading?.poem ? <p lang="zh-Hans" className="zh-block mt-3 font-zh-serif text-lg">{reading?.poem}</p> : <p className="mt-3 text-sm text-ink-soft">This total has no verse in the 2.1–7.2 liang chart.</p>}
            {reading?.translation && <div className="mt-5 border-l-2 border-cinnabar pl-4"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">English translation</p><p className="mt-2 leading-relaxed">{reading?.translation}</p></div>}
            {reading?.interpretation && <div className="mt-5"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">Reading note</p><p className="mt-2 text-sm leading-relaxed text-ink-soft">{reading?.interpretation}</p></div>}
            <p className="mt-5 text-xs leading-relaxed text-ink-soft">Read this as traditional folklore for reflection, not a prediction of your life.</p>
          </> : <div className="flex h-full min-h-64 flex-col items-center justify-center text-center"><Zh serif className="text-5xl text-cinnabar">骨</Zh><h2 className="mt-4 text-lg font-medium">Your reading appears here</h2><p className="mt-2 max-w-xs text-sm text-ink-soft">Enter your birth date and time to see the four weights, total, and classical verse.</p></div>}
        </section>
      </div>
      <section className="mt-10 border-t border-hairline pt-7 text-sm text-ink-soft"><h2 className="font-semibold text-ink">How it works</h2><p className="mt-2 max-w-2xl leading-relaxed">A traditional table assigns a weight to the lunar birth year, month, day, and two-hour birth period. Their sum selects a verse from the classical bone weight chart. It is a cultural reading rather than a measured physical weight.</p></section>
    </div>
  );
}
