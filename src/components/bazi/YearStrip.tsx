"use client";

import Link from "next/link";
import { useMemo } from "react";
import { OUTLOOK_COPY } from "@/content/annualForecastCopy";
import { annualForecast, OUTLOOKS } from "@/engine/annualForecast";
import type { Natal } from "@/engine/natal";
import type { LuckPillar } from "@/engine/tymeAdapter";
import { Zh } from "../ui/Zh";

/** The years of one luck pillar, each marked with its outlook and linked to its forecast. */
export function YearStrip({ natal, luck, nowYear }: { natal: Natal; luck: LuckPillar; nowYear: number | null }) {
  const years = useMemo(
    () => Array.from({ length: luck.endYear - luck.startYear + 1 }, (_, k) => annualForecast(natal, luck.startYear + k)),
    [natal, luck],
  );
  return (
    <>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {years.map((f) => {
          const o = OUTLOOK_COPY[f.outlook];
          const now = f.year === nowYear;
          return (
            <Link key={f.year} href={`/bazi/forecast/?year=${f.year}`} aria-current={now ? "date" : undefined}
              aria-label={`${f.year} forecast: ${o.english}${f.lean ? `, leaning ${f.lean}` : ""}`}
              className={`rounded-[var(--radius-card)] border bg-paper-raised px-1 py-2 text-center transition-colors hover:border-ink ${now ? "border-ink" : "border-hairline"}`}>
              <Zh serif className="block text-lg">{f.pillar.hanzi}</Zh>
              <span className="block text-[0.65rem] tabular-nums text-ink-soft">{f.year}</span>
              <span className={`mt-1 inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs ${o.tone}`}><Zh>{o.hanzi}</Zh>{f.lean && (f.lean === "supportive" ? " ↑" : " ↓")}</span>
            </Link>
          );
        })}
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
        {OUTLOOKS.map((k) => <span key={k}><Zh className={`mr-1 rounded-full px-2 py-0.5 ${OUTLOOK_COPY[k].tone}`}>{OUTLOOK_COPY[k].hanzi}</Zh>{OUTLOOK_COPY[k].english}</span>)}
        <span>↑ ↓ which way a mixed year leans</span>
        <span>Choose a year for its forecast. Years start at Li Chun, around 4 February.</span>
      </p>
    </>
  );
}
