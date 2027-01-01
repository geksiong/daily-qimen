"use client";

import { STAR_COPY, STAR_TONE, TAI_SUI_COPY } from "@/content/annualForecastCopy";
import { starAdvice } from "@/content/starAreaCopy";
import type { TaiSuiRelation } from "@/engine/annualForecast";
import { allStars, type AnnualStars, type StarYear } from "@/engine/annualStars";
import type { Slot } from "@/engine/baziEngine";
import { starRule } from "@/lib/starRule";
import { usePreferences } from "../PreferencesProvider";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";

/** How the year meets a birth-year animal. */
export function TaiSuiList({ relations }: { relations: TaiSuiRelation[] }) {
  return (
    <ul className="space-y-2 text-sm">
      {relations.map((r) => (
        <li key={r}><span className="st-amber mr-2 rounded-full px-2 py-0.5 text-xs"><Bilingual hanzi={TAI_SUI_COPY[r].hanzi} english={TAI_SUI_COPY[r].english} /></span><span className="text-ink-soft">{TAI_SUI_COPY[r].meaning}</span></li>
      ))}
    </ul>
  );
}

/** The year's stars on an animal: the cycle star first, then any others. `area` gives the advice for that pillar's area of life. Practitioner mode adds the rule that placed each one. */
export function YearStars({ stars, year, area, heading: H = "h4" }: { stars: AnnualStars; year: StarYear; area?: Slot; heading?: "h3" | "h4" }) {
  const { mode } = usePreferences();
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {allStars(stars).map((id, i) => {
        const c = STAR_COPY[id];
        const t = STAR_TONE[c.tone];
        return (
          <li key={id} className="space-y-2 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-4 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <H className="text-base"><Bilingual serif hanzi={c.hanzi} english={c.english} />{i === 0 && <>{" "}<span className="ml-2 text-xs text-ink-soft">main star</span></>}{(stars.added as readonly string[]).includes(id) && <>{" "}<span className="ml-2 text-xs text-ink-soft">added star</span></>}</H>
              <span className={`rounded-full px-2 py-0.5 text-xs ${t.tone}`}>{t.label}</span>
            </div>
            <p>{c.meaning}</p>
            <p className="text-ink-soft">{area ? starAdvice(id, area) : c.suggestion}</p>
            {mode === "practitioner" && <p className="border-t border-hairline pt-2 text-xs text-ink-soft"><span className="text-ink"><Zh>起例</Zh> Placement</span> · {starRule(id, year)}</p>}
          </li>
        );
      })}
    </ul>
  );
}
