"use client";

import { useState } from "react";
import { EFFECT_MARK, OUTLOOK_COPY } from "@/content/annualForecastCopy";
import { INTERACTION_TEXT } from "@/content/interactionCopy";
import { chartReadingKey } from "@/db/repo";
import { LIFE_STAGE_INFO } from "@/content/lifeStageCopy";
import { lifeStageOf } from "@/engine/lifeStages";
import { luckEffect, luckIndexAt, yearPillarOf, type Effect } from "@/engine/annualForecast";
import { findInteractions, SLOTS, tenGodOf, type PillarRef } from "@/engine/baziEngine";
import { ELEMENT_INFO, STEM_INFO, TEN_GOD_INFO, type Element } from "@/engine/glossary";
import type { Natal } from "@/engine/natal";
import { hiddenStemsOf } from "@/engine/tymeAdapter";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { agreedElements, NATAL_GROUPS, natalEvidence, type BaziConfig } from "@/lib/natalEvidence";
import { keepInView } from "../ui/BottomSheet";
import { BarAction, ContextBar } from "../ui/ContextBar";
import { EvidenceTable } from "../today/EvidenceTable";
import { MiniPillars, PillarSheet } from "../today/PillarSheet";
import { PillarMatrix, type PillarColumn } from "../today/PillarMatrix";
import { Zh } from "../ui/Zh";
import { ElementWeights } from "./BaziWorking";
import { CARD, Heading, PillarGlyph } from "./ForecastParts";
import { OwnReading } from "./OwnReading";
import { YearStrip } from "./YearStrip";

type Focus = { kind: "row"; id: string } | { kind: "pillar"; key: string } | null;
const Mark = ({ e }: { e: Effect }) => <span className={`font-semibold ${EFFECT_MARK[e].tone}`}><span className="sr-only">{EFFECT_MARK[e].label}</span><span aria-hidden>{EFFECT_MARK[e].mark}</span></span>;
const Elements = ({ of }: { of: readonly Element[] }) => of.length ? of.map((e) => <Zh key={e} className={`el-${e} mr-1`}>{ELEMENT_INFO[e].hanzi}</Zh>) : <>—</>;

/** Practitioner's birth chart (UI_UX §3.8): pillars and weights beside the evidence, the decades compared, then the app's reading and one's own. */
export function PractitionerChart({ profileId, natal, config, nowMs, nowYear }: { profileId: string; natal: Natal; config: BaziConfig; nowMs: number; nowYear: number }) {
  const [focus, setFocus] = useState<Focus>(null);
  /** On stacked layouts, the pillar open in the sheet (UI_UX §0.8). `focus` then never holds a pillar. */
  const [open, setOpen] = useState<string | null>(null);
  const stacked = !useMediaQuery("(min-width: 80rem)");
  const [picked, setPicked] = useState<number | null>(null);
  const current = luckIndexAt(natal.luck, nowMs), shown = picked ?? current;
  const luck = natal.luck.pillars[shown];
  // This year belongs beside its own decade only.
  const year = shown === current ? yearPillarOf(nowYear) : null;
  const transits: PillarRef[] = [...(luck ? [{ key: "transit.luck", pillar: luck.pillar }] : []), ...(year ? [{ key: "transit.year", pillar: year }] : [])];
  const inEffect: PillarColumn[] = [
    { key: "transit.luck", hanzi: "大运", english: "Luck", pillar: luck?.pillar ?? null },
    ...(year ? [{ key: "transit.year", hanzi: "流年", english: "Year", pillar: year }] : []),
  ];
  const rows = natalEvidence(natal, config, transits);
  const row = focus?.kind === "row" ? rows.find((r) => r.id === focus.id) : undefined;
  const visible = focus?.kind === "pillar" ? rows.filter((r) => r.pillars.includes(focus.key)) : rows;
  const y = natal.analysis.yongShen, agreed = agreedElements(natal, config);
  const pickPillar = (key: string) => {
    if (!stacked) return setFocus(focus?.kind === "pillar" && focus.key === key ? null : { kind: "pillar", key });
    setOpen(open === key ? null : key); keepInView(document.querySelector(`[data-pillar="${key}"]`));
  };
  const pickDecade = (i: number) => { setPicked(i); setFocus(null); };
  /** From the table, the decade's evidence opens over it; a second tap on the same decade closes it. */
  const tapDecade = (i: number) => {
    pickDecade(i);
    if (!stacked) return;
    setOpen(i === shown && open === "transit.luck" ? null : "transit.luck"); keepInView(document.querySelector(`[data-decade="${i}"]`));
  };
  return (
    <>
      {stacked && luck && (
        <ContextBar label="Decade being read" unit="decade" onPrevious={shown > 0 ? () => pickDecade(shown - 1) : null} onNext={shown < natal.luck.pillars.length - 1 ? () => pickDecade(shown + 1) : null}
          actions={shown !== current && current >= 0 && <BarAction onClick={() => pickDecade(current)}>Now</BarAction>}>
          <Zh className="font-medium">大运 {luck.pillar.hanzi}</Zh> · <span className="tabular-nums">{luck.startYear}–{luck.endYear}</span>
        </ContextBar>
      )}
      <div className="grid gap-8 xl:grid-cols-2 xl:items-start">
        <div className="space-y-8 xl:sticky xl:top-20">
          <section aria-labelledby="pillars-h">
            <Heading id="pillars-h" hanzi="四柱">Your chart and what is in effect</Heading>
            <PillarMatrix natal={natal} inEffect={inEffect} highlighted={new Set(row?.pillars)} picked={stacked ? open : focus?.kind === "pillar" ? focus.key : null} onPick={pickPillar} />
            {!natal.timeKnown && <p className="mt-2 text-xs text-ink-soft">The birth time is unknown, so the hour pillar is left out and the luck pillar dates are approximate.</p>}
          </section>
          <section aria-labelledby="weights-h">
            <Heading id="weights-h" hanzi="五行">Element weights</Heading>
            <ElementWeights weights={y.weights} />
            <p className="mt-2 text-xs text-ink-soft"><Zh>日主</Zh> itself is not weighed. Hidden stems count 1, 0.5 and 0.3, and the month branch counts double.</p>
          </section>
        </div>
        <section aria-labelledby="evidence-h">
          <Heading id="evidence-h" hanzi="参断">Evidence</Heading>
          <div className="mb-3 flex min-h-8 flex-wrap items-center gap-x-3 text-xs text-ink-soft" aria-live="polite">
            {focus?.kind === "pillar"
              ? <><span>{visible.length} of {rows.length} factors for this pillar</span><button type="button" onClick={() => setFocus(null)} className="text-sm text-ink underline underline-offset-2">Show all</button></>
              : <span>Under <Zh>旺衰</Zh>, + supports <Zh>日主</Zh> and − draws on it. Elsewhere + helps and − hinders. {stacked ? "Select a factor to see its pillars, or a pillar for its own evidence." : "Select a factor to mark its pillars, or a pillar to filter."}</span>}
          </div>
          <EvidenceTable groups={NATAL_GROUPS} rows={visible} selected={row?.id ?? null} onSelect={(id) => setFocus(focus?.kind === "row" && focus.id === id ? null : { kind: "row", id })}
            renderDetail={stacked ? (r) => r.pillars.length ? <MiniPillars natal={natal} inEffect={inEffect} lit={r.pillars} onOpen={setOpen} /> : <p className="px-7 pb-3 text-xs text-ink-soft">This factor is not tied to one pillar.</p> : undefined} />
        </section>
      </div>

      <section aria-labelledby="dayun">
        <Heading id="dayun" hanzi="大运">The decades compared</Heading>
        <DecadeTable natal={natal} shown={shown} current={current} onPick={tapDecade} />
        <p className="mt-2 text-xs text-ink-soft">
          {natal.luck.forward ? <><Zh>顺行</Zh> Forward</> : <><Zh>逆行</Zh> Backward</>}. The first begins {natal.luck.startOffset.years}y {natal.luck.startOffset.months}m {natal.luck.startOffset.days}d after birth{natal.timeKnown ? "" : ", approximately"}. {stacked ? "Select a decade for its evidence." : "Select a decade to see it beside the chart."}
        </p>
        {luck && <>
          <h3 className="mb-2 mt-6 flex items-baseline gap-2 text-sm"><Zh>流年</Zh><span className="text-ink-soft">Years in <Zh>{luck.pillar.hanzi}</Zh></span></h3>
          <YearStrip natal={natal} luck={luck} nowYear={nowYear} />
        </>}
      </section>

      <section aria-labelledby="app-reading">
        <Heading id="app-reading" hanzi="参考断语">The app&rsquo;s reading, from the counted factors</Heading>
        <div className={`${CARD} space-y-3 p-5 text-sm`}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
            <dt className="text-ink-soft"><Zh>日主</Zh> Day Master</dt><dd><Zh>{STEM_INFO[natal.analysis.dayMaster].hanzi}</Zh> {STEM_INFO[natal.analysis.dayMaster].english}, {y.strength}. Support is {Math.round(y.ratio * 100)}% (over 50% strong, under 35% weak).</dd>
            <dt className="text-ink-soft"><Zh>用神</Zh> Primary</dt><dd><Elements of={[y.primary]} /></dd>
            <dt className="text-ink-soft"><Zh>喜</Zh> Favourable</dt><dd><Elements of={y.favourable} /></dd>
            <dt className="text-ink-soft"><Zh>忌</Zh> Unfavourable</dt><dd><Elements of={y.unfavourable} /></dd>
            <dt className="text-ink-soft">All methods favour</dt><dd>{agreed.length ? <Elements of={agreed} /> : "None in common"}</dd>
          </dl>
          <p className="text-xs text-ink-soft">The weights and thresholds are this app&rsquo;s choice, and its climate and structure methods are simplified. The method in your settings decides the favourable elements used across the app.</p>
        </div>
      </section>

      <OwnReading key={profileId} settingKey={chartReadingKey(profileId)} id="own-chart-reading" label="Your reading of this chart, kept with this profile" />
      {stacked && <PillarSheet natal={natal} inEffect={inEffect} rows={rows} open={open} onOpen={setOpen} />}
    </>
  );
}

function DecadeTable({ natal, shown, current, onPick }: { natal: Natal; shown: number; current: number; onPick(i: number): void }) {
  const dm = natal.pillars.day.stem;
  const refs: PillarRef[] = SLOTS.filter((s) => natal.pillars[s]).map((s) => ({ key: `natal.${s}`, pillar: natal.pillars[s]! }));
  const th = "px-2 py-2 text-left font-normal text-ink-soft";
  return (
    <div className="relative overflow-x-auto rounded-[var(--radius-card)] border border-hairline" tabIndex={0} role="group" aria-label="Decades compared, scrolls sideways">
      <table className="w-full min-w-[40rem] text-sm">
        <thead className="border-b border-hairline text-xs"><tr>
          <th className={th}><Zh>大运</Zh> Decade</th><th className={th}><Zh>天干</Zh> Stem</th><th className={th}><Zh>地支</Zh> Branch</th><th className={th}><Zh>长生</Zh> Stage</th><th className={th}><Zh>刑冲合会</Zh> Contacts with the chart</th><th className={th}><Zh>参考</Zh> App&rsquo;s view</th>
        </tr></thead>
        <tbody className="divide-y divide-hairline">
          {natal.luck.pillars.map((l, i) => {
            const e = luckEffect(natal, l), view = OUTLOOK_COPY[e.effect > 0 ? "supportive" : e.effect < 0 ? "challenging" : "mixed"];
            const contacts = findInteractions([...refs, { key: "transit.luck", pillar: l.pillar }]).filter((it) => it.members.some((m) => m.key === "transit.luck"));
            return (
              <tr key={l.startYear} className={i === shown ? "bg-paper-raised" : ""}>
                <th scope="row" className="p-0 text-left font-normal">
                  <button type="button" data-decade={i} aria-pressed={i === shown} onClick={() => onPick(i)} className={`w-full px-2 py-2 text-left hover:bg-paper-raised ${i === shown ? "ring-1 ring-inset ring-ink" : ""}`}>
                    <PillarGlyph pillar={l.pillar} size="text-lg" /> <span className="whitespace-nowrap text-xs tabular-nums text-ink-soft">{l.startYear}–{l.endYear}, age {l.startAge}{i === current && <span className="text-cinnabar"> now</span>}</span>
                  </button>
                </th>
                <td className="px-2 py-2"><Mark e={e.stemFavourable ? 1 : -1} /> <Zh>{TEN_GOD_INFO[tenGodOf(dm, l.pillar.stem)].hanzi}</Zh></td>
                <td className="px-2 py-2"><Mark e={e.branchFavourable ? 1 : -1} /> <Zh>{TEN_GOD_INFO[tenGodOf(dm, hiddenStemsOf(l.pillar.branch)[0]!.stem)].hanzi}</Zh></td>
                <td className="px-2 py-2"><Zh>{LIFE_STAGE_INFO[lifeStageOf(dm, l.pillar.branch)].hanzi}</Zh></td>
                <td className="px-2 py-2">{contacts.length ? <Zh>{contacts.map((c) => `${c.members.filter((m) => m.key !== "transit.luck").map((m) => ({ year: "年", month: "月", day: "日", hour: "时" })[m.key.slice(6)]).join("")}${c.partial && c.type === "three_harmony" ? "半合" : INTERACTION_TEXT[c.type].hanzi}`).join("、")}</Zh> : <span className="text-ink-faint">—</span>}</td>
                <td className="px-2 py-2"><span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs ${view.tone}`}><Zh>{view.hanzi}</Zh> {view.english}</span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
