"use client";

import Link from "next/link";
import { useState } from "react";
import { PLAIN_AREA } from "@/content/annualForecastCopy";
import { SLOT_LABEL } from "@/content/interactionCopy";
import type { AnnualForecast } from "@/engine/annualForecast";
import { SLOTS } from "@/engine/baziEngine";
import { BRANCH_INFO, STEM_INFO } from "@/engine/glossary";
import type { Natal } from "@/engine/natal";
import { decadeAnswer, familyAnswer, natalAnswer } from "@/lib/natalAnswer";
import { yearAnswer } from "@/lib/yearAnswer";
import { MARK } from "../today/AnswerCard";
import { Zh } from "../ui/Zh";
import { ZhTerms } from "../ui/ZhTerms";
import { BaziWorking } from "./BaziWorking";
import { CARD, PillarGlyph } from "./ForecastParts";
import { NatalFigure } from "./NatalFigure";
import { YearStrip } from "./YearStrip";

/** Advisor's birth chart (UI_UX §3.7): what helps, the parts of the chart, the ten-year periods, then the technique on request. */
export function AdvisorChart({ natal, nowMs, thisYear, currentDecade, transformationsOn }: {
  natal: Natal; nowMs: number; thisYear: AnnualForecast; currentDecade: number; transformationsOn: boolean;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const a = natalAnswer(natal), decades = natal.luck.pillars;
  const shown = picked ?? Math.max(currentDecade, 0), luck = decades[shown]!, plain = decadeAnswer(natal, luck);
  return (
    <>
      <section aria-labelledby="answer-h" className={`${CARD} border-l-4 border-l-ink-faint p-5 sm:p-7`}>
        <h2 id="answer-h" className="text-2xl font-semibold leading-snug sm:text-3xl">{a.headline}</h2>
        <h3 className="mt-5 text-sm font-medium">What the chart says</h3>
        <ul className="mt-2 space-y-1.5 text-sm">{a.why.map((w) => <Reason key={w.text} {...w} />)}</ul>
        <div className="mt-5 border-t border-hairline pt-4">
          <h3 className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium">Practical suggestions <span className="font-normal text-ink-soft">in this app&rsquo;s own words</span></h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed">
            {a.does.map((s) => <li key={s}>{s}</li>)}
            {a.ease && <li>{a.ease}</li>}
          </ul>
        </div>
        {natal.analysis.yongShen.specialStructurePossible && <p className="mt-4 text-sm text-ink-soft">Your chart may be an unusual type, in which case what helps and what hinders could be reversed. A practitioner can check this.</p>}
      </section>

      <section aria-labelledby="parts">
        <h2 id="parts" className="mb-3 text-lg font-medium">The four parts of your chart</h2>
        <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {SLOTS.map((s) => {
            const p = natal.pillars[s];
            return (
              <li key={s} className={`${CARD} p-4 text-sm ${p ? "" : "border-dashed"}`}>
                <p className="text-xs text-ink-soft">{SLOT_LABEL[s][1]} of birth <Zh>{SLOT_LABEL[s][0]}</Zh></p>
                {p ? <><PillarGlyph pillar={p} size="text-3xl" /><p className="text-xs text-ink-soft">{STEM_INFO[p.stem].english} {BRANCH_INFO[p.branch].animal}</p></> : <p className="my-2 text-ink-soft">Add your birth time to see this part.</p>}
                <p className="mt-2">{PLAIN_AREA[s][0]!.toUpperCase() + PLAIN_AREA[s].slice(1)}</p>
              </li>
            );
          })}
        </ul>
        <h3 className="mt-5 text-sm font-medium">How they get along</h3>
        {a.relations.length ? <>
          <dl className="mt-2 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
            {a.relations.map((r) => <div key={r.title}><dt className="text-ink-soft">{r.title}</dt>{r.pairs.map((p) => <dd key={p.text} className="mt-1">{p.text}<ZhTerms terms={p.zh} /></dd>)}</div>)}
          </dl>
          {a.relations.some((r) => r.mark !== "yes") && <p className="mt-3 text-sm">Where there is friction, allow more time and talk early.</p>}
        </>
          : <p className="mt-2 text-sm text-ink-soft">Nothing in your chart pulls these areas together or apart.</p>}
      </section>

      <section aria-labelledby="family">
        <h2 id="family" className="text-lg font-medium">Family in your chart <Zh className="text-sm font-normal text-ink-soft">六亲</Zh></h2>
        <p className="mb-3 mt-1 text-xs text-ink-soft">
          How tradition finds each relative, not a prediction about them. Someone with no sign here is not missing from your life. <Link href="/learn/bazi/#relatives" className="underline underline-offset-2">How this is read</Link>
        </p>
        <dl className={`${CARD} divide-y divide-hairline px-5 text-sm`}>
          {familyAnswer(natal).map((r) => (
            <div key={r.title} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[13rem_1fr]">
              <dt className="font-medium">{r.title} <Zh className="font-normal text-ink-soft">{r.titleZh}</Zh></dt>
              <dd>{r.text}<ZhTerms terms={r.zh} /></dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="decades">
        <h2 id="decades" className="text-lg font-medium">Your ten-year periods <Zh className="text-sm font-normal text-ink-soft">大运</Zh></h2>
        <p className="mb-3 mt-1 text-xs text-ink-soft">A broad background, not a prediction. Choose one for details.{natal.timeKnown ? "" : " Dates are approximate because your birth time is unknown."}</p>
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
          {decades.map((l, i) => {
            const d = decadeAnswer(natal, l);
            return (
              <button key={l.startYear} type="button" onClick={() => setPicked(i)} aria-pressed={i === shown}
                className={`relative rounded-[var(--radius-card)] px-1 py-2 text-center ${d.tone} ${i === shown ? "ring-2 ring-ink" : ""}`}>
                <span className="block text-sm font-medium tabular-nums">{l.startYear}–{l.endYear}</span>
                <span className="block text-xs">{d.label} <Zh>{l.pillar.hanzi}</Zh></span>
                {i === currentDecade && <span className="absolute -top-1 right-1 h-2 w-2 rounded-full bg-cinnabar"><span className="sr-only">now</span></span>}
              </button>
            );
          })}
        </div>
        <div className={`${CARD} mt-3 space-y-2 p-5 text-sm`} aria-live="polite">
          <h3 className="flex flex-wrap items-baseline gap-x-3"><span className="text-base font-medium">{luck.startYear}–{luck.endYear}: {plain.label.toLowerCase()} <Zh className="text-sm font-normal text-ink-soft">{luck.pillar.hanzi}大运</Zh></span><span className="text-xs text-ink-soft">age {luck.startAge} to {luck.endAge}{shown === currentDecade ? ", now" : ""}</span></h3>
          <p>{plain.text}</p>
        </div>
        <p className="mt-4 text-sm"><span className="text-ink-soft">This year:</span> {yearAnswer(thisYear, nowMs).headline}. <Link href={`/bazi/forecast/?year=${thisYear.year}`} className="underline underline-offset-2">See your {thisYear.year} forecast</Link></p>
      </section>

      <details className="border-t border-hairline pt-6">
        <summary className="cursor-pointer text-sm font-medium">See the full basis</summary>
        <div className="mt-6 space-y-8">
          <NatalFigure natal={natal} />
          <BaziWorking natal={natal} transformationsOn={transformationsOn} />
          <div>
            <h3 className="mb-3 text-sm font-medium">Years in {luck.startYear}–{luck.endYear}</h3>
            <YearStrip natal={natal} luck={luck} nowYear={thisYear.year} />
          </div>
          <p className="text-sm"><Link href="/learn/bazi/#ten-gods" className="underline underline-offset-2">Learn to read a chart</Link></p>
        </div>
      </details>
    </>
  );
}

function Reason({ mark, text, zh }: { mark: keyof typeof MARK; text: string; zh: string[] }) {
  const neutral = mark === "partly";
  return (
    <li className="grid grid-cols-[1rem_1fr] gap-x-2">
      <span aria-hidden className={`text-center font-semibold ${neutral ? "text-ink-soft" : MARK[mark].tone}`}>{neutral ? "·" : MARK[mark].glyph}</span>
      <span><span className="sr-only">{neutral ? "Noted: " : MARK[mark].label}</span>{text}<ZhTerms terms={zh} /></span>
    </li>
  );
}
