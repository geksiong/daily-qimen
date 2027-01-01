import Link from "next/link";
import { pillarEnglish, type AnnualForecast } from "@/engine/annualForecast";
import type { Natal } from "@/engine/natal";
import { luckAnswer } from "@/lib/luckAnswer";
import { decadeAnswer } from "@/lib/natalAnswer";
import { Zh } from "../ui/Zh";
import { ZhTerms } from "../ui/ZhTerms";
import { CARD, PillarGlyph, type FormatDate } from "./ForecastParts";

/** The ten-year period behind the year (UI_UX §3.3), and any change of period within it. */
export function LuckPeriod({ forecast: f, natal, date }: { forecast: AnnualForecast; natal: Natal; date: FormatDate }) {
  const a = luckAnswer(f, natal), change = f.luckChange;
  return (
    <div className={`${CARD} space-y-4 p-5 text-sm`}>
      {a ? <>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <PillarGlyph pillar={a.luck.pillar} size="text-3xl" />
            <p className="text-ink-soft">{pillarEnglish(a.luck.pillar)}, <span className="tabular-nums">{a.luck.startYear}–{a.luck.endYear}</span>, age {a.luck.startAge} to {a.luck.endAge}</p>
          </div>
          <span className={`rounded-full px-2 py-0.5 text-xs ${a.tone}`}>{a.label}</span>
        </div>
        <p>{a.text}</p>
        <dl className="space-y-3">
          {a.themes.map((t) => <div key={t.title}><dt className="text-ink-soft">{t.title}</dt><dd>{t.text}<ZhTerms terms={t.zh} /></dd></div>)}
        </dl>
        <div className="border-t border-hairline pt-4">
          <h3 className="font-medium">How {f.year} meets it</h3>
          <ul className="mt-1 space-y-1.5">{a.thisYear.map((x) => <li key={x.text}>{x.text}<ZhTerms terms={x.zh} /></li>)}</ul>
        </div>
        {a.stars.length > 0 && (
          <div className="border-t border-hairline pt-4">
            <h3 className="font-medium">Your own stars on this period <Zh className="font-normal text-ink-soft">命中神煞</Zh></h3>
            <ul className="mt-1 space-y-1.5">{a.stars.map((s) => <li key={s.title}><span className="font-medium">{s.title}<ZhTerms terms={s.zh} />.</span> {s.text}</li>)}</ul>
          </div>
        )}
      </> : <p>No ten-year period is in effect for most of this year.</p>}
      {change && (
        <div className="border-t border-hairline pt-4">
          <h3 className="font-medium">{change.from ? "A new period begins this year" : "Your first period begins this year"} <Zh className="font-normal text-ink-soft">交运</Zh></h3>
          <p className="mt-1">
            Around {date(change.atEpochMs, true)}, {change.from && <><Zh>{change.from.pillar.hanzi}</Zh> gives way to </>}<Zh>{change.to.pillar.hanzi}</Zh>{change.from ? "" : " begins"} ({decadeAnswer(natal, change.to).label.toLowerCase()}).{" "}
            Expect a gradual change of direction. Think about what to carry forward and what to leave behind.
            {!natal.timeKnown && " The date is approximate because the birth time is unknown."}
          </p>
        </div>
      )}
      <p className="text-xs text-ink-soft">A broad background to the year, not a prediction. <Link href="/bazi/#decades" className="underline underline-offset-2">See all your ten-year periods</Link></p>
    </div>
  );
}
