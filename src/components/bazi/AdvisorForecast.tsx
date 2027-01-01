import type { AnnualForecast } from "@/engine/annualForecast";
import type { Natal } from "@/engine/natal";
import { monthAnswer, MONTHS, yearAnswer } from "@/lib/yearAnswer";
import { EDGE, MARK } from "../today/AnswerCard";
import { Zh } from "../ui/Zh";
import { ZhTerms } from "../ui/ZhTerms";
import { ForecastBasis } from "./ForecastBasis";
import { CARD, type FormatDate } from "./ForecastParts";
import { LifeAreas } from "./LifeAreas";
import { LuckPeriod } from "./LuckPeriod";
import { ForecastPillars, OutlookStars, PillarTopics } from "./PillarTopics";

const SOURCE = { year: "The year", you: "You", decade: "The decade" } as const;

/** Advisor's year (UI_UX §3.3): the birth chart, the general outlook with the year's stars, the ten-year period, a topic for each pillar, the months, then what else is worth knowing. The technique is in the basis. */
export function AdvisorForecast({ forecast: f, natal, nowMs, date, picked, onPick }: {
  forecast: AnnualForecast; natal: Natal; nowMs: number; date: FormatDate; picked: number; onPick(i: number): void;
}) {
  const a = yearAnswer(f, nowMs);
  const now = f.months.findIndex((m) => nowMs >= m.startEpochMs && nowMs < m.endEpochMs);
  const month = f.months[picked]!, plain = monthAnswer(month);
  return (
    <>
      <section aria-labelledby="pillars-h">
        <h2 id="pillars-h" className="mb-3 text-lg font-medium">Your four pillars <Zh className="text-sm font-normal text-ink-soft">四柱</Zh></h2>
        <ForecastPillars natal={natal} />
      </section>

      <section aria-labelledby="outlook-h">
        <h2 id="outlook-h" className="mb-3 text-lg font-medium">General outlook</h2>
        <div className={`${CARD} border-l-4 p-5 sm:p-7 ${EDGE[a.tone]}`}>
          <p className="text-2xl font-semibold leading-snug sm:text-3xl">{a.headline}</p>
          {(a.easier || a.slower) && (
            <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {a.easier && <div><dt className="text-sm text-ink-soft">{a.easier.leaning ? "Slightly easier months" : "Best months for bigger steps"}</dt><dd className="mt-0.5 text-lg font-semibold">{a.easier.months}</dd></div>}
              {a.slower && <div><dt className="text-sm text-ink-soft">{a.slower.leaning ? "Slightly slower months" : "Months to pace yourself"}</dt><dd className="mt-0.5 text-lg font-semibold">{a.slower.months}</dd></div>}
            </dl>
          )}
          <h3 className="mt-5 text-sm font-medium">What the charts say</h3>
          <ul className="mt-2 space-y-1.5 text-sm">
            {a.why.map((w) => (
              <li key={w.text} className="grid grid-cols-[1rem_5rem_1fr] gap-x-2">
                <span aria-hidden className={`text-center font-semibold ${MARK[w.mark].tone}`}>{MARK[w.mark].glyph}</span>
                <span className="text-ink-soft">{SOURCE[w.source]}</span>
                <span><span className="sr-only">{MARK[w.mark].label}</span>{w.text}<ZhTerms terms={w.zh} /></span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-hairline pt-4"><OutlookStars forecast={f} /></div>
          <div className="mt-5 border-t border-hairline pt-4">
            <h3 className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium">Practical suggestions <span className="font-normal text-ink-soft">in this app&rsquo;s own words</span></h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed">{a.suggestions.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
          {natal.analysis.yongShen.specialStructurePossible && <p className="mt-4 text-sm text-ink-soft">Your chart may be an unusual type, in which case what helps and what hinders could be reversed. A practitioner can check this.</p>}
        </div>
      </section>

      <section aria-labelledby="decade-h">
        <h2 id="decade-h" className="mb-3 text-lg font-medium">Your ten-year period <Zh className="text-sm font-normal text-ink-soft">大运</Zh></h2>
        <LuckPeriod forecast={f} natal={natal} date={date} />
      </section>

      <section aria-labelledby="topics">
        <h2 id="topics" className="text-lg font-medium">Your year by topic</h2>
        <p className="mb-3 mt-1 text-sm text-ink-soft">Each of your pillars has its own animal and speaks for one part of your life. Your birth-year animal is only the first.</p>
        <PillarTopics forecast={f} timeKnown={natal.timeKnown} />
      </section>

      <section id="month-by-month" aria-labelledby="months" className="scroll-mt-28 lg:scroll-mt-20">
        <h2 id="months" className="text-lg font-medium">Month by month</h2>
        <p className="mb-3 mt-1 text-xs text-ink-soft">Each month starts around the 4th to the 8th. Choose one for details.</p>
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-6">
          {f.months.map((m, i) => {
            const p = monthAnswer(m);
            return (
              <button key={m.startEpochMs} type="button" onClick={() => onPick(i)} aria-pressed={i === picked}
                className={`relative rounded-[var(--radius-card)] px-1 py-2 text-center ${p.tone} ${i === picked ? "ring-2 ring-ink" : nowMs >= m.endEpochMs ? "opacity-50 hover:opacity-100" : ""}`}>
                <span className="block text-sm font-medium">{MONTHS[i]!.slice(0, 3)}</span>
                <span className="block text-xs">{p.label}</span>
                {i === now && <span className="absolute -top-1 right-1 h-2 w-2 rounded-full bg-cinnabar"><span className="sr-only">now</span></span>}
              </button>
            );
          })}
        </div>
        <div className={`${CARD} mt-3 space-y-2 p-5 text-sm`} aria-live="polite">
          <h3 className="flex flex-wrap items-baseline gap-x-3"><span className="text-base font-medium">{MONTHS[picked]}: {plain.label.toLowerCase()} <Zh className="text-sm font-normal text-ink-soft">{month.pillar.hanzi}月</Zh></span><span className="text-xs text-ink-soft">{date(month.startEpochMs)} – {date(month.endEpochMs, true)}</span></h3>
          <p><span className="text-ink-soft">Theme:</span> {plain.theme}<ZhTerms terms={[plain.themeZh]} /></p>
          <p>{plain.advice}</p>
          {plain.also.map((x) => <p key={x.title}><span className="font-medium">{x.title}<ZhTerms terms={x.zh} />.</span> {x.text}</p>)}
        </div>
      </section>

      <section aria-labelledby="worth">
        <h2 id="worth" className="mb-3 text-lg font-medium">Worth knowing</h2>
        <dl className={`${CARD} divide-y divide-hairline px-5 text-sm`}>
          {a.worthKnowing.map((w) => <div key={w.title + w.text} className="py-4"><dt className="font-medium">{w.title}<ZhTerms terms={w.zh} /></dt><dd className="mt-1">{w.text}</dd></div>)}
        </dl>
        <p className="mt-2 text-xs text-ink-soft">These add colour. They do not change the answer above.</p>
      </section>

      <details className="border-t border-hairline pt-6">
        <summary className="cursor-pointer text-sm font-medium">See the full basis</summary>
        <div className="mt-6 space-y-10">
          <section aria-labelledby="areas">
            <h2 id="areas" className="mb-3 text-lg font-medium">Money, work, relationships and support</h2>
            <LifeAreas forecast={f} />
          </section>
          <ForecastBasis forecast={f} natal={natal} date={date} onPick={onPick} />
        </div>
      </details>
    </>
  );
}
