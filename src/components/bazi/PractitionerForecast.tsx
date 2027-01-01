"use client";

import { useState } from "react";
import { EFFECT_MARK, PERSONAL_STAR_COPY } from "@/content/annualForecastCopy";
import { AREA_INFO, AREA_STATUS } from "@/content/lifeAreaCopy";
import { yearReadingKey } from "@/db/repo";
import type { AnnualForecast, Effect, OutlookReason, TransitReading } from "@/engine/annualForecast";
import { BRANCH_INFO, ELEMENT_INFO, STEM_INFO, TEN_GOD_INFO } from "@/engine/glossary";
import { LIFE_AREAS, type LifeArea } from "@/engine/lifeAreas";
import type { Natal } from "@/engine/natal";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { FORECAST_GROUPS, forecastEvidence, luckInEffect } from "@/lib/forecastEvidence";
import { keepInView } from "../ui/BottomSheet";
import { BarAction, ContextBar } from "../ui/ContextBar";
import { EvidenceTable } from "../today/EvidenceTable";
import { MiniPillars, PillarSheet } from "../today/PillarSheet";
import { PillarMatrix, type PillarColumn } from "../today/PillarMatrix";
import { Zh } from "../ui/Zh";
import { CARD, Heading, OutlookChip, type FormatDate } from "./ForecastParts";
import { OwnReading } from "./OwnReading";
import { YearSectors } from "./YearSectors";

type Focus = { kind: "row"; id: string } | { kind: "pillar"; key: string } | { kind: "area"; area: LifeArea } | null;

const LUCK_NOTE = <><Zh>流年神煞</Zh>, the year&rsquo;s own stars, are read on your four birth animals and not on the luck pillar. Only <Zh>命中神煞</Zh>, the stars set by your chart, are checked here.</>;

/** Practitioner's year (UI_UX §3.4): pillars beside the evidence, the months compared, then the app's reading and one's own. */
export function PractitionerForecast({ profileId, forecast: f, natal, nowMs, date, picked, onPick }: {
  profileId: string; forecast: AnnualForecast; natal: Natal; nowMs: number; date: FormatDate;
  /** The month being read, or null for the year itself. */
  picked: number | null; onPick(i: number | null): void;
}) {
  const [focus, setFocus] = useState<Focus>(null);
  /** On stacked layouts, the pillar open in the sheet (UI_UX §0.8). `focus` then never holds a pillar. */
  const [open, setOpen] = useState<string | null>(null);
  const stacked = !useMediaQuery("(min-width: 80rem)");
  const month = picked === null ? null : f.months[picked]!;
  const rows = forecastEvidence(f, natal, month);
  const row = focus?.kind === "row" ? rows.find((r) => r.id === focus.id) : undefined;
  const area = focus?.kind === "area" && !month ? focus.area : null;
  const shown = focus?.kind === "pillar" ? rows.filter((r) => r.pillars.includes(focus.key)) : area ? rows.filter((r) => r.areas.includes(area)) : rows;
  const luck = luckInEffect(f, natal, month);
  const inEffect: PillarColumn[] = [
    { key: "transit.luck", hanzi: "大运", english: "Luck", pillar: luck?.pillar ?? null },
    { key: "transit.year", hanzi: "流年", english: "Year", pillar: f.pillar },
    ...(month ? [{ key: "transit.month", hanzi: "流月", english: "Month", pillar: month.pillar }] : []),
  ];
  const y = natal.analysis.yongShen;
  const pickPillar = (key: string) => {
    if (!stacked) return setFocus(focus?.kind === "pillar" && focus.key === key ? null : { kind: "pillar", key });
    setOpen(open === key ? null : key); keepInView(document.querySelector(`[data-pillar="${key}"]`));
  };
  const pickMonth = (i: number | null) => { setFocus(null); onPick(i); };
  /** From the table, the month's evidence opens over it; a second tap goes back to the year, which closes it. */
  const tapMonth = (i: number | null) => {
    pickMonth(i);
    if (!stacked) return;
    setOpen(i === null ? null : "transit.month"); keepInView(document.querySelector(`[data-month="${i}"]`));
  };
  const elements = (xs: readonly (keyof typeof ELEMENT_INFO)[]) => xs.map((e) => <Zh key={e} className={`el-${e} mr-1`}>{ELEMENT_INFO[e].hanzi}</Zh>);
  return (
    <>
      {stacked && (
        <ContextBar label="Year or month being read" unit="month" onPrevious={picked === null ? null : () => pickMonth(picked === 0 ? null : picked - 1)} onNext={picked === f.months.length - 1 ? null : () => pickMonth(picked === null ? 0 : picked + 1)}
          actions={month && <BarAction onClick={() => pickMonth(null)}>Year</BarAction>}>
          <Zh className="font-medium">{month ? `流月 ${month.pillar.hanzi}` : `流年 ${f.pillar.hanzi}`}</Zh> · {month ? `from ${date(month.startEpochMs, true)}` : f.year}
        </ContextBar>
      )}
      <div className="grid gap-8 xl:grid-cols-2 xl:grid-rows-[auto_1fr] xl:items-start">
          <section aria-labelledby="pillars-h">
            <Heading id="pillars-h" hanzi="四柱岁运">Your chart and what is in effect</Heading>
            <PillarMatrix natal={natal} inEffect={inEffect} highlighted={new Set(row?.pillars)} picked={stacked ? open : focus?.kind === "pillar" ? focus.key : null} onPick={pickPillar} />
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              <dt className="text-ink-soft"><Zh>喜用</Zh> Favourable</dt><dd>{elements(y.favourable)}<span className="text-xs text-ink-soft">{y.method.replace("_", " ")} method, Day Master {y.strength}</span></dd>
              <dt className="text-ink-soft"><Zh>忌</Zh> Unfavourable</dt><dd>{elements(y.unfavourable)}</dd>
              {f.luck && <><dt className="text-ink-soft"><Zh>大运</Zh> Luck pillar</dt><dd className="tabular-nums">{f.luck.startYear}–{f.luck.endYear}</dd></>}
            </dl>
            {y.specialStructurePossible && <p className="mt-2 text-sm text-[var(--warn-fg)]">A special structure (从格 or 专旺) is possible, which would reverse 喜 and 忌.</p>}
            {!natal.timeKnown && <p className="mt-2 text-xs text-ink-soft">The birth time is unknown, so the hour pillar is left out.</p>}
          </section>

        <section aria-labelledby="evidence-h" className="xl:col-start-2 xl:row-span-2 xl:row-start-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <Heading id="evidence-h" hanzi="参断">Evidence for {month ? <><Zh>{month.pillar.hanzi}</Zh> month, from {date(month.startEpochMs, true)}</> : f.year}</Heading>
            {month && <button type="button" onClick={() => pickMonth(null)} className="text-sm underline underline-offset-2">Back to the year</button>}
          </div>
          {!month && (
            <div role="group" aria-label="Filter by area of life" className="mb-2 flex flex-wrap gap-1.5">
              {LIFE_AREAS.map((a) => (
                <button key={a} type="button" aria-pressed={area === a} onClick={() => setFocus(area === a ? null : { kind: "area", area: a })}
                  className={`rounded-full border px-3 py-1 text-xs ${area === a ? "border-ink bg-ink text-paper" : "border-hairline hover:border-ink-faint"}`}><Zh>{AREA_INFO[a].hanzi}</Zh> {AREA_INFO[a].english}</button>
              ))}
            </div>
          )}
          <div className="mb-3 flex min-h-8 flex-wrap items-center gap-x-3 text-xs text-ink-soft" aria-live="polite">
            {focus?.kind === "pillar" || area
              ? <><span>{shown.length} of {rows.length} factors {area ? `for ${AREA_INFO[area].english.toLowerCase()}` : "for this pillar"}</span><button type="button" onClick={() => setFocus(null)} className="text-sm text-ink underline underline-offset-2">Show all</button></>
              : <span>+ helps, − hinders, · noted. {stacked ? "Select a factor to see its pillars, or a pillar for its own evidence." : "Select a factor to mark its pillars, or a pillar to filter."}</span>}
          </div>
          {focus?.kind === "pillar" && focus.key === "transit.luck" && <p className="mb-3 text-xs text-ink-soft">{LUCK_NOTE}</p>}
          {shown.length ? <EvidenceTable groups={FORECAST_GROUPS} rows={shown} selected={row?.id ?? null} onSelect={(id) => setFocus(focus?.kind === "row" && focus.id === id ? null : { kind: "row", id })}
            renderDetail={stacked ? (r) => r.pillars.length ? <MiniPillars natal={natal} inEffect={inEffect} lit={r.pillars} onOpen={setOpen} /> : <p className="px-7 pb-3 text-xs text-ink-soft">This factor is not tied to one pillar.</p> : undefined} />
            : <p className="text-sm text-ink-soft">Nothing recorded here this {month ? "month" : "year"}.</p>}
        </section>

        <section aria-labelledby="sectors">
          <Heading id="sectors" hanzi="流年方位">Sectors to leave undisturbed</Heading>
          <YearSectors year={f.year} />
        </section>
      </div>

      <section id="month-by-month" aria-labelledby="months" className="scroll-mt-28 lg:scroll-mt-20">
        <Heading id="months" hanzi="流月">The months compared</Heading>
        <MonthTable forecast={f} nowMs={nowMs} date={date} picked={picked} onPick={tapMonth} />
        <p className="mt-2 text-xs text-ink-soft">Read by the same steps as the year, without counting the decade or the year stem again. Select a month {stacked ? "for its evidence" : "to see its evidence above"}.</p>
      </section>

      <section aria-labelledby="app-reading">
        <Heading id="app-reading" hanzi="参考断语">The app&rsquo;s reading of {f.year}, from the counted factors</Heading>
        <div className={`${CARD} space-y-3 p-5 text-sm`}>
          <p><OutlookChip outlook={f.outlook} />{f.lean && <span className="ml-2 text-ink-soft">leaning {f.lean}</span>}</p>
          <p className="flex flex-wrap gap-x-5 gap-y-2">{f.areas.map((a) => <span key={a.area}><Zh>{AREA_INFO[a.area].hanzi}</Zh> {AREA_INFO[a.area].english} <span className={`ml-1 rounded-full px-2 py-0.5 text-xs ${AREA_STATUS[a.status].tone}`}>{AREA_STATUS[a.status].label}</span></span>)}</p>
          <p className="text-xs text-ink-soft">The principles are classical, from 《滴天髓阐微》 and 《三命通会》. How far each one moves the outlook, and which area it belongs to, is this app&rsquo;s choice.</p>
        </div>
      </section>

      <OwnReading key={`${profileId}-${f.year}`} settingKey={yearReadingKey(profileId, f.year)} id="own-year-reading" label={`Your reading of ${f.year}, kept with this profile`} />
      {stacked && <PillarSheet natal={natal} inEffect={inEffect} rows={rows} open={open} onOpen={setOpen} notes={{ "transit.luck": LUCK_NOTE }} />}
    </>
  );
}

const Mark = ({ e }: { e: Effect }) => <span className={`font-semibold ${EFFECT_MARK[e].tone}`}><span className="sr-only">{EFFECT_MARK[e].label}</span><span aria-hidden>{EFFECT_MARK[e].mark}</span></span>;

/** Twelve months side by side by factor, so that the pattern shows without opening each one. */
function MonthTable({ forecast: f, nowMs, date, picked, onPick }: { forecast: AnnualForecast; nowMs: number; date: FormatDate; picked: number | null; onPick(i: number | null): void }) {
  const reason = <R extends OutlookReason["rule"]>(m: TransitReading, rule: R) => m.reasons.find((r): r is Extract<OutlookReason, { rule: R }> => r.rule === rule);
  const th = "px-2 py-2 text-left font-normal text-ink-soft";
  return (
    <div className="relative overflow-x-auto rounded-[var(--radius-card)] border border-hairline" tabIndex={0} role="group" aria-label="Months compared, scrolls sideways">
      <table className="w-full min-w-[44rem] text-sm">
        <thead className="border-b border-hairline text-xs"><tr>
          <th className={th}><Zh>流月</Zh> Month</th><th className={th}><Zh>天干</Zh> Stem</th><th className={th}><Zh>地支</Zh> Branch</th><th className={th}><Zh>冲</Zh> Clash</th>
          <th className={th}><Zh>天克地冲</Zh> Day</th><th className={th}><Zh>神煞</Zh> Your stars</th><th className={th}><Zh>参考</Zh> App&rsquo;s outlook</th>
        </tr></thead>
        <tbody className="divide-y divide-hairline">
          {f.months.map((m, i) => {
            const stem = reason(m, "stem")!, branch = reason(m, "branch")!, clash = reason(m, "clash"), day = reason(m, "opposes_day");
            const isNow = nowMs >= m.startEpochMs && nowMs < m.endEpochMs;
            return (
              <tr key={m.startEpochMs} className={picked === i ? "bg-paper-raised" : ""}>
                <th scope="row" className="p-0 text-left font-normal">
                  <button type="button" data-month={i} aria-pressed={picked === i} onClick={() => onPick(picked === i ? null : i)} className={`w-full px-2 py-2 text-left hover:bg-paper-raised ${picked === i ? "ring-1 ring-inset ring-ink" : ""}`}>
                    <Zh serif className="text-lg"><span className={`el-${STEM_INFO[m.pillar.stem].element}`}>{STEM_INFO[m.pillar.stem].hanzi}</span><span className={`el-${BRANCH_INFO[m.pillar.branch].element}`}>{BRANCH_INFO[m.pillar.branch].hanzi}</span></Zh>{" "}
                    <span className="whitespace-nowrap text-xs text-ink-soft">{date(m.startEpochMs)}{isNow && <span className="text-cinnabar"> now</span>}</span>
                  </button>
                </th>
                <td className="px-2 py-2"><Mark e={stem.effect} /> <Zh>{TEN_GOD_INFO[m.stemTenGod].hanzi}</Zh>{stem.limit && <Zh className="ml-1 text-xs text-ink-soft">{stem.limit === "bound" ? "合绊" : "虚浮"}</Zh>}</td>
                <td className="px-2 py-2"><Mark e={branch.effect} /> <Zh>{TEN_GOD_INFO[m.hidden[0]!.tenGod].hanzi}</Zh>{branch.group && <span className="ml-1 text-xs text-ink-soft"><Zh>{branch.group === "directional" ? "三会" : "三合"}{ELEMENT_INFO[branch.element].hanzi}</Zh></span>}</td>
                <td className="px-2 py-2">{clash ? <><Mark e={clash.effect} /> <Zh>{clash.targets.map((t) => ({ year: "年", month: "月", day: "日", hour: "时", luck: "运" })[t]).join("")}{clash.easedBy.length > 0 && "（合）"}</Zh></> : <span className="text-ink-faint">—</span>}</td>
                <td className="px-2 py-2">{day ? <Mark e={day.effect} /> : <span className="text-ink-faint">—</span>}</td>
                <td className="px-2 py-2">{m.personal.length ? <Zh>{m.personal.map((h) => PERSONAL_STAR_COPY[h.star].hanzi).join(" ")}</Zh> : <span className="text-ink-faint">—</span>}</td>
                <td className="whitespace-nowrap px-2 py-2"><OutlookChip outlook={m.outlook} />{m.lean && <span className="ml-1 text-xs text-ink-soft">{m.lean === "supportive" ? "↑" : "↓"}<span className="sr-only">leaning {m.lean}</span></span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
