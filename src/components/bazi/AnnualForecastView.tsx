"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { annualForecast, baziYearAt, forecastExport, pillarEnglish } from "@/engine/annualForecast";
import { computeNatal } from "@/engine/natal";
import { CopyForAI } from "../CopyForAI";
import { useData } from "../DataProvider";
import { usePreferences } from "../PreferencesProvider";
import { PageHeader } from "../ui/PageHeader";
import { Zh } from "../ui/Zh";
import { AdvisorForecast } from "./AdvisorForecast";
import { BaziTabs } from "./BaziTabs";
import { CARD } from "./ForecastParts";
import { PractitionerForecast } from "./PractitionerForecast";

/** Annual forecast: the shared year picker, then a layout for each mode (UI_UX §3.3, §3.4). */
export function AnnualForecastView() {
  const { status, activeProfile, location } = useData();
  const requested = useSearchParams().get("year");
  const { mode } = usePreferences();
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => { setNowMs(Date.now()); }, []); // eslint-disable-line react-hooks/set-state-in-effect -- client clock

  const natal = useMemo(() => {
    if (!activeProfile) return null;
    try {
      return computeNatal({ date: activeProfile.birthDate, time: activeProfile.birthTime, zone: activeProfile.birthTz, longitude: activeProfile.birthLng, luckDirectionBasis: activeProfile.luckDirectionBasis }, activeProfile.schoolConfig);
    } catch { return null; }
  }, [activeProfile]);

  const thisYear = nowMs === null ? null : baziYearAt(nowMs);
  const firstYear = natal ? baziYearAt(natal.birthEpochMs) : 0;
  const lastYear = firstYear + 120;
  const valid = requested !== null && /^\d{4}$/.test(requested) && +requested >= firstYear && +requested <= lastYear;
  const year = thisYear === null ? null : valid ? +requested! : Math.min(Math.max(thisYear, firstYear), lastYear);
  const forecast = useMemo(() => (natal && year !== null ? annualForecast(natal, year) : null), [natal, year]);

  if (status !== "ready") return null;
  if (!activeProfile || !natal) return <p className="text-sm text-ink-soft">Create a profile first: <Link href="/welcome/" className="underline">get started</Link>.</p>;
  if (!forecast || nowMs === null || thisYear === null) return null;

  const f = forecast;
  const practitioner = mode === "practitioner";
  const date = (ms: number, withYear = false) =>
    new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: location.tz }).format(ms);
  const currentMonth = f.months.findIndex((m) => nowMs >= m.startEpochMs && nowMs < m.endEpochMs);
  const yearLink = (target: number, label: string, icon: ReactNode) =>
    target >= firstYear && target <= lastYear
      ? <Link href={`/bazi/forecast/?year=${target}`} replace scroll={false} onClick={() => setPicked(null)} aria-label={label} className={`${CARD} p-2 text-ink-soft hover:text-ink`}>{icon}</Link>
      : <span className="p-2 text-ink-faint" aria-hidden>{icon}</span>;

  return (
    <div className={`mx-auto space-y-10 ${practitioner ? "max-w-6xl" : "max-w-3xl"}`}>
      <div>
        <BaziTabs current="forecast" />
        <PageHeader hanzi="流年" english="Annual forecast" subtitle={activeProfile.name} />
        <nav aria-label="Forecast year" className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {yearLink(f.year - 1, `Previous year, ${f.year - 1}`, <ChevronLeft className="h-4 w-4" />)}
          <span className="min-w-14 text-center text-lg tabular-nums" aria-live="polite">{f.year}</span>
          {yearLink(f.year + 1, `Next year, ${f.year + 1}`, <ChevronRight className="h-4 w-4" />)}
          <span className="text-sm text-ink-soft">{pillarEnglish(f.pillar)}{practitioner && <> <Zh>{f.pillar.hanzi}</Zh></>}, {date(f.startEpochMs, true)} to {date(f.endEpochMs, true)}</span>
          {f.year !== thisYear && <Link href={`/bazi/forecast/?year=${thisYear}`} replace scroll={false} onClick={() => setPicked(null)} className="text-sm underline underline-offset-2">Back to {thisYear}</Link>}
        </nav>
      </div>

      {practitioner
        ? <PractitionerForecast profileId={activeProfile.id} forecast={f} natal={natal} nowMs={nowMs} date={date} picked={picked} onPick={setPicked} />
        : <AdvisorForecast forecast={f} natal={natal} nowMs={nowMs} date={date} picked={picked ?? Math.max(currentMonth, 0)} onPick={setPicked} />}

      <div className="flex flex-wrap items-center gap-3">
        <CopyForAI screen="annual_forecast" intent="general" question={`Please interpret my annual forecast for ${f.year}.`} payload={{ annual_forecast: forecastExport(f) }} />
        <span className="text-xs text-ink-faint">For reflection, not certainty. <Link href="/learn/bazi/#annual-forecast" className="underline underline-offset-2">How the forecast works</Link></span>
      </div>
    </div>
  );
}
