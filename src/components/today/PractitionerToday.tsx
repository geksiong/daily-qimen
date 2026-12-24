"use client";

import { useState, type ReactNode } from "react";
import { luckIndexAt } from "@/engine/annualForecast";
import type { PalaceNumber } from "@/engine/glossary";
import { PALACE_INFO } from "@/engine/glossary";
import { INTENT_INFO, type Intent } from "@/engine/intents";
import type { Natal } from "@/engine/natal";
import type { SchoolConfig } from "@/engine/schoolConfig";
import type { TodayModel } from "@/engine/today";
import { PALACE_LAYOUT } from "@/lib/palaceDetail";
import { DIRECTION_NAME, formatRange, shiChenHanzi } from "@/lib/format";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { EVIDENCE_GROUPS, todayEvidence } from "@/lib/todayEvidence";
import { AdvisorQimenPlate } from "../qimen/AdvisorQimenPlate";
import { MiniPlate } from "../qimen/MiniPlate";
import { PalacePanel } from "../qimen/PalacePanel";
import { BottomSheet, keepInView } from "../ui/BottomSheet";
import { BarAction, ContextBar } from "../ui/ContextBar";
import { Zh } from "../ui/Zh";
import { EvidenceTable } from "./EvidenceTable";
import { MiniPillars, PillarSheet } from "./PillarSheet";
import { PillarMatrix } from "./PillarMatrix";
import { SectorsToAvoid } from "./SectorsToAvoid";

type Focus = { kind: "row"; id: string } | { kind: "pillar"; key: string } | { kind: "palace"; palace: PalaceNumber } | null;

/** Practitioner's workbench (UI_UX §3.2): the charts beside the evidence, linked both ways, with the app's reading after them. */
export function PractitionerToday({ model: m, natal, intent, config, zone, epochMs, taboos, onHour, children }: {
  model: TodayModel; natal: Natal; intent: Intent; config: SchoolConfig; zone: string; epochMs: number;
  taboos: { recommends: string[]; avoids: string[] };
  onHour(i: number): void;
  /** The app's reading and the practitioner's own. */
  children: ReactNode;
}) {
  const [focus, setFocus] = useState<Focus>(null);
  /** On stacked layouts, the pillar or palace open in the sheet (UI_UX §0.8). `focus` then holds evidence rows only. */
  const [open, setOpen] = useState<Exclude<Focus, { kind: "row" }>>(null);
  const stacked = !useMediaQuery("(min-width: 80rem)");
  const rows = todayEvidence(m, natal, intent, config);
  const row = focus?.kind === "row" ? rows.find((r) => r.id === focus.id) : undefined;
  const shown = focus?.kind === "pillar" ? rows.filter((r) => r.pillars.includes(focus.key))
    : focus?.kind === "palace" ? rows.filter((r) => r.palaces.includes(focus.palace)) : rows;
  const q = m.selected.qimen, w = m.selected.window, dir = m.selected.direction;
  const p = m.chart.pillars, luck = natal.luck.pillars[luckIndexAt(natal.luck, epochMs)]?.pillar ?? null;
  const inEffect = [
    { key: "transit.luck", hanzi: "大运", english: "Luck", pillar: luck }, { key: "transit.year", hanzi: "流年", english: "Year", pillar: p.year },
    { key: "transit.month", hanzi: "流月", english: "Month", pillar: p.month }, { key: "transit.day", hanzi: "流日", english: "Day", pillar: m.almanac.dayPillar },
    { key: "transit.hour", hanzi: "流时", english: "Hour", pillar: p.hour },
  ];
  const at = stacked ? open : focus;
  const pickPillar = (key: string) => {
    const next = at?.kind === "pillar" && at.key === key ? null : { kind: "pillar" as const, key };
    if (!stacked) return setFocus(next);
    setOpen(next); keepInView(document.querySelector(`[data-pillar="${key}"]`));
  };
  const pickPalace = (palace: PalaceNumber) => {
    const next = at?.kind === "palace" && at.palace === palace ? null : { kind: "palace" as const, palace };
    if (!stacked) return setFocus(next);
    setOpen(next); keepInView(document.querySelector(`[data-palace="${palace}"]`));
  };
  const openPalace = stacked && open?.kind === "palace" ? open.palace : null;
  const stepPalace = (by: number) => { if (openPalace) pickPalace(PALACE_LAYOUT[(PALACE_LAYOUT.indexOf(openPalace) + by + 9) % 9]!); };
  const i = m.selectedIndex;
  const place = (p: PalaceNumber) => <>{DIRECTION_NAME[PALACE_INFO[p].direction]} <Zh>{PALACE_INFO[p].directionHanzi}</Zh></>;
  return (
    <>
    {stacked && (
      <ContextBar label="Hour being read" unit="hour" onPrevious={i > 0 ? () => onHour(i - 1) : null} onNext={i < m.hours.length - 1 ? () => onHour(i + 1) : null}
        actions={i !== m.currentIndex && <BarAction onClick={() => onHour(m.currentIndex)}>Now</BarAction>}>
        <Zh className="font-medium">{INTENT_INFO[intent].hanzi}</Zh><span className="sr-only"> {INTENT_INFO[intent].label}</span> · <span className="tabular-nums">{formatRange(w.startEpochMs, w.endEpochMs, zone)}</span> · <Zh>{p.hour.hanzi}</Zh>
      </ContextBar>
    )}
    <div className="grid gap-x-8 gap-y-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
      <div className="space-y-6">
        <section aria-labelledby="pillars-h">
          <h2 id="pillars-h" className="mb-3 flex items-baseline gap-2"><Zh serif className="text-xl">四柱岁运</Zh><span className="text-sm text-ink-soft">Your chart and what is in effect</span></h2>
          <PillarMatrix natal={natal} inEffect={inEffect} highlighted={new Set(row?.pillars)} picked={at?.kind === "pillar" ? at.key : null} onPick={pickPillar} />
        </section>
        <section aria-labelledby="plate-h">
          <h2 id="plate-h" className="mb-3 flex flex-wrap items-baseline gap-2">
            <Zh serif className="text-xl">时盘</Zh>
            <span className="text-sm text-ink-soft"><Zh>{shiChenHanzi(w.branch, w.part)}</Zh> <span className="tabular-nums">{formatRange(w.startEpochMs, w.endEpochMs, zone)}</span></span>
          </h2>
          <AdvisorQimenPlate plate={m.chart.plate} selfPalace={q.selfPalace} matterPalace={q.matterPalace} secondaryPalaces={q.secondaryPalaces}
            highlighted={new Set(at?.kind === "palace" ? [at.palace] : row?.palaces)} onPick={pickPalace} />
          <p className="mt-3 text-sm"><Zh className="font-medium">方位</Zh> <span className="text-ink-soft">Direction</span> {dir ? <>Face {place(dir.facing)}, back to {place(dir.backing)}</> : "None favourable this hour"}</p>
          <SectorsToAvoid almanac={m.almanac} basis={config.five_yellow_basis} />
        </section>
      </div>

      <div className="space-y-8">
        <section aria-labelledby="evidence-h">
          <h2 id="evidence-h" className="flex items-baseline gap-2"><Zh serif className="text-xl">参断</Zh><span className="text-sm text-ink-soft">Evidence</span></h2>
          <div className="mb-3 mt-1 flex min-h-8 flex-wrap items-center gap-x-3 text-xs text-ink-soft" aria-live="polite">
            {focus?.kind === "pillar" || focus?.kind === "palace"
              ? <><span>{shown.length} of {rows.length} factors {focus.kind === "pillar" ? "for this pillar" : `for palace ${focus.palace}`}</span><button type="button" onClick={() => setFocus(null)} className="text-sm text-ink underline underline-offset-2">Show all</button></>
              : <span>+ helps, − hinders, · noted. {stacked ? "Select a factor to see where it sits, or a pillar or palace for its own evidence." : "Select a factor to mark it on the charts, or a pillar or palace to filter."}</span>}
          </div>
          {shown.length ? <EvidenceTable groups={EVIDENCE_GROUPS} rows={shown} selected={row?.id ?? null} onSelect={(id) => setFocus(focus?.kind === "row" && focus.id === id ? null : { kind: "row", id })}
            renderDetail={stacked ? (r) => <>
              <MiniPillars natal={natal} inEffect={inEffect} lit={r.pillars} onOpen={(key) => setOpen({ kind: "pillar", key })} />
              {(r.palaces.length > 0 || r.pillars.length === 0) && <MiniPlate plate={m.chart.plate} lit={r.palaces} onPick={(palace) => setOpen({ kind: "palace", palace })} />}
            </> : undefined} />
            : <p className="text-sm text-ink-soft">Nothing recorded here today.</p>}
          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
            <dt><Zh className="font-medium">宜</Zh></dt><dd><Zh className="text-ink-soft">{taboos.recommends.slice(0, 12).join(" ") || "—"}</Zh></dd>
            <dt><Zh className="font-medium">忌</Zh></dt><dd><Zh className="text-ink-soft">{taboos.avoids.slice(0, 12).join(" ") || "—"}</Zh></dd>
          </dl>
        </section>
        {children}
      </div>
    </div>
    {stacked && open?.kind === "pillar" && <PillarSheet natal={natal} inEffect={inEffect} rows={rows} open={open.key} onOpen={(key) => setOpen(key === null ? null : { kind: "pillar", key })} />}
    {openPalace && (
      <BottomSheet label={`Palace ${openPalace}`} itemName="palace" onPrevious={() => stepPalace(-1)} onNext={() => stepPalace(1)} onClose={() => setOpen(null)}>
        <PalacePanel bare chart={m.chart} palace={openPalace} source="moment" evidence={rows.filter((r) => r.palaces.includes(openPalace))} />
      </BottomSheet>
    )}
    </>
  );
}
