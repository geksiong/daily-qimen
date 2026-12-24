"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { annualForecast, baziYearAt, luckIndexAt, yearPillarOf } from "@/engine/annualForecast";
import { findInteractions, SLOTS, type PillarRef } from "@/engine/baziEngine";
import { computeNatal } from "@/engine/natal";
import { CopyForAI } from "../CopyForAI";
import { useData } from "../DataProvider";
import { usePreferences } from "../PreferencesProvider";
import { ChartSettings } from "../settings/ChartSettings";
import { PageHeader } from "../ui/PageHeader";
import { AdvisorChart } from "./AdvisorChart";
import { BaziTabs } from "./BaziTabs";
import { PractitionerChart } from "./PractitionerChart";

/** The birth chart. Each mode has its own layout over the same calculation (UI_UX §3.7, §3.8). */
export function BaziView() {
  const { status, activeProfile } = useData();
  const { mode } = usePreferences();
  const [nowMs, setNowMs] = useState<number | null>(null);
  useEffect(() => { setNowMs(Date.now()); }, []); // eslint-disable-line react-hooks/set-state-in-effect -- client clock

  const natal = useMemo(() => {
    if (!activeProfile) return null;
    try {
      return computeNatal({ date: activeProfile.birthDate, time: activeProfile.birthTime, zone: activeProfile.birthTz, longitude: activeProfile.birthLng, luckDirectionBasis: activeProfile.luckDirectionBasis }, activeProfile.schoolConfig);
    } catch { return null; }
  }, [activeProfile]);
  const thisYear = useMemo(() => (natal && nowMs !== null ? annualForecast(natal, baziYearAt(nowMs)) : null), [natal, nowMs]);

  if (status !== "ready") return null;
  if (!activeProfile || !natal) return <p className="text-sm text-ink-soft">Create a profile first: <Link href="/welcome/" className="underline">get started</Link>.</p>;
  if (nowMs === null || !thisYear) return null;

  const config = activeProfile.schoolConfig, { analysis } = natal;
  const currentDecade = luckIndexAt(natal.luck, nowMs), decade = natal.luck.pillars[currentDecade];
  const refs: PillarRef[] = [
    ...SLOTS.filter((s) => natal.pillars[s]).map((s) => ({ key: `natal.${s}`, pillar: natal.pillars[s]! })),
    ...(decade ? [{ key: "transit.luck", pillar: decade.pillar }] : []), { key: "transit.year", pillar: yearPillarOf(thisYear.year) },
  ];
  const transits = findInteractions(refs).filter((i) => i.members.some((m) => m.key.startsWith("transit")) && i.members.some((m) => m.key.startsWith("natal")));

  return (
    <div className={`mx-auto space-y-12 ${mode === "practitioner" ? "max-w-7xl" : "max-w-3xl"}`}>
      <div>
        <BaziTabs current="chart" />
        <PageHeader hanzi="八字" english="Four Pillars" subtitle={<>
          <span>{activeProfile.name} · {activeProfile.birthDate} {activeProfile.birthTime ?? "(time unknown)"}</span>
          <ChartSettings page="bazi" profile={activeProfile} solarApplied={natal.tstApplied} solarOffsetMinutes={natal.tstApplied ? natal.tstOffsetMinutes : undefined}
            solarUnavailableReason={config.use_true_solar_time ? !activeProfile.birthTime ? "birth time is unknown" : activeProfile.birthLng === null ? "birth longitude is unknown" : undefined : undefined} />
        </>} />
      </div>
      {mode === "practitioner"
        ? <PractitionerChart key={activeProfile.id} profileId={activeProfile.id} natal={natal} config={config} nowMs={nowMs} nowYear={thisYear.year} />
        : <AdvisorChart key={activeProfile.id} natal={natal} nowMs={nowMs} thisYear={thisYear} currentDecade={currentDecade} transformationsOn={config.bazi_transformations === "evaluate"} />}
      <CopyForAI screen="bazi" intent="general" payload={{
        interactions: analysis.interactions.map((it) => ({ type: it.type, element: it.element, partial: it.partial, members: it.members })),
        element_weights: analysis.yongShen.weights,
        transits: transits.map((it) => ({ type: it.type, members: it.members.map((m) => m.key) })),
      }} />
    </div>
  );
}
