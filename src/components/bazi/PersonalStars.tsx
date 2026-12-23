"use client";

import { PERSONAL_STAR_COPY, STAR_TONE } from "@/content/annualForecastCopy";
import type { AnnualForecast } from "@/engine/annualForecast";
import type { Natal } from "@/engine/natal";
import { PERSONAL_STARS } from "@/engine/personalStars";
import { personalStarRule } from "@/lib/starRule";
import { usePreferences } from "../PreferencesProvider";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";
import { MonthLinks, type MonthLinkProps } from "./MonthLinks";

/** Stars placed by the natal chart: which the year lands on, and the months that land on each. Practitioner mode adds the placement rule. */
export function PersonalStars({ forecast: f, natal, date, onPick }: { forecast: AnnualForecast; natal: Natal } & MonthLinkProps) {
  const { mode } = usePreferences();
  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2">
        {PERSONAL_STARS.map((star) => {
          const c = PERSONAL_STAR_COPY[star];
          const t = STAR_TONE[c.tone];
          const inYear = f.personal.some((h) => h.star === star);
          const months = f.months.flatMap((m, i) => (m.personal.some((h) => h.star === star) ? [i] : []));
          return (
            <li key={star} className={`space-y-2 rounded-[var(--radius-card)] border bg-paper-raised p-4 text-sm ${inYear ? "border-ink" : "border-hairline"}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base"><Bilingual serif hanzi={c.hanzi} english={c.english} /></h3>
                <span className={`rounded-full px-2 py-0.5 text-xs ${t.tone}`}>{t.label}</span>
              </div>
              {inYear && <p className="font-medium">{f.year} falls on this star for you.</p>}
              <p>{c.meaning} <span className="text-ink-soft">{c.suggestion}</span></p>
              <div className="space-y-1">
                <p className="text-xs text-ink-soft">Months that bring it</p>
                <MonthLinks forecast={f} months={months} date={date} onPick={onPick} />
              </div>
              {mode === "practitioner" && <p className="border-t border-hairline pt-2 text-xs text-ink-soft"><span className="text-ink"><Zh>起例</Zh> Placement</span> · {personalStarRule(star, natal)}</p>}
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-ink-soft">
        These come from your birth chart, mostly your day of birth, so they differ from the animal stars above. The months are the same every year; the year itself lands on a star only in some years. They do not change the outlook.
      </p>
    </>
  );
}
