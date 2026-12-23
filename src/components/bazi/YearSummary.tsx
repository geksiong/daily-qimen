import { PERSONAL_STAR_COPY, TEN_GOD_THEME } from "@/content/annualForecastCopy";
import type { AnnualForecast, YearSummary as Summary } from "@/engine/annualForecast";
import { TEN_GOD_INFO } from "@/engine/glossary";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";
import { MonthLinks, type MonthLinkProps } from "./MonthLinks";

/** The year in brief: theme, months that stand out, personal stars and any luck pillar change. */
export function YearSummary({ forecast: f, summary, nowMs, date, onPick }: { forecast: AnnualForecast; summary: Summary; nowMs: number } & MonthLinkProps) {
  const { god, favourable } = summary.theme;
  const months = (g: Summary["strong"], none: string, leaning: string) => (g.months.length === 0 ? none : (
    <>
      <MonthLinks forecast={f} months={g.months} nowMs={nowMs} date={date} onPick={onPick} />
      {g.leaning && <p className="mt-1 text-xs text-ink-soft">{leaning}</p>}
    </>
  ));
  return (
    <dl className="grid gap-x-8 gap-y-5 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-6 text-sm md:grid-cols-2">
      <div className="space-y-1">
        <dt className="text-xs text-ink-soft">Main theme</dt>
        <dd><Bilingual hanzi={TEN_GOD_INFO[god].hanzi} english={TEN_GOD_INFO[god].english} />: {TEN_GOD_THEME[god].theme}</dd>
        <dd className="text-ink-soft">{favourable ? TEN_GOD_THEME[god].help : TEN_GOD_THEME[god].watch}</dd>
      </div>
      <div className="space-y-1">
        <dt className="text-xs text-ink-soft">Your own stars on the year</dt>
        <dd>{f.personal.length === 0 ? "None this year." : f.personal.map(({ star }, i) => (
          <span key={star}>{i > 0 && ", "}<Bilingual hanzi={PERSONAL_STAR_COPY[star].hanzi} english={PERSONAL_STAR_COPY[star].english} /></span>
        ))}</dd>
      </div>
      <div className="space-y-1">
        <dt className="text-xs text-ink-soft">Months to move plans forward</dt>
        <dd>{months(summary.strong, "No month stands out as supportive.", "No month is fully supportive. These lean that way.")}</dd>
      </div>
      <div className="space-y-1">
        <dt className="text-xs text-ink-soft">Months to pace yourself</dt>
        <dd>{months(summary.careful, "No month stands out as challenging.", "No month is fully challenging. These lean that way.")}</dd>
      </div>
      {f.luckChange && (
        <div className="space-y-1 md:col-span-2">
          <dt className="text-xs text-ink-soft">Luck pillar change <Zh>交运</Zh></dt>
          <dd>{f.luckChange.from ? "A new ten-year luck pillar" : "Your first luck pillar"}, <Zh>{f.luckChange.to.pillar.hanzi}</Zh>, begins around {date(f.luckChange.atEpochMs, true)}.</dd>
        </div>
      )}
    </dl>
  );
}
