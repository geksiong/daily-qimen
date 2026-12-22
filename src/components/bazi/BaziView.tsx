"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { baziYearAt, luckIndexAt, yearPillarOf } from "@/engine/annualForecast";
import { findInteractions, type Interaction, type PillarRef, type Slot, type Strength } from "@/engine/baziEngine";
import { BRANCH_INFO, ELEMENT_INFO, STEM_INFO, TEN_GOD_INFO } from "@/engine/glossary";
import { computeNatal } from "@/engine/natal";
import { CopyForAI } from "../CopyForAI";
import { useData } from "../DataProvider";
import { usePreferences } from "../PreferencesProvider";
import { ChartSettings } from "../settings/ChartSettings";
import { PageHeader } from "../ui/PageHeader";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";
import { BaziWorking } from "./BaziWorking";
import { CurrentDecade } from "./CurrentDecade";
import { BaziTabs } from "./BaziTabs";
import { YearStrip } from "./YearStrip";

const ORDER: Slot[] = ["hour", "day", "month", "year"]; // traditional right-to-left reading, rendered left-to-right
export const SLOT_LABEL: Record<Slot, [string, string]> = { hour: ["时柱", "Hour"], day: ["日柱", "Day"], month: ["月柱", "Month"], year: ["年柱", "Year"] };

export const INTERACTION_TEXT: Record<Interaction["type"], { hanzi: string; english: string; meaning: string }> = {
  stem_combo: { hanzi: "合", english: "Stem combination", meaning: "The two stems bond; their energies cooperate and may blend." },
  stem_clash: { hanzi: "冲", english: "Stem clash", meaning: "Opposing stems pull against each other; tension in outward plans." },
  six_combo: { hanzi: "六合", english: "Six combination", meaning: "A close pairing of branches; support, alliances and attachment." },
  three_harmony: { hanzi: "三合", english: "Three harmony", meaning: "Branches gather into one element; a strong shared current." },
  directional: { hanzi: "三会", english: "Directional", meaning: "A full season assembles; that element dominates." },
  six_clash: { hanzi: "六冲", english: "Clash", meaning: "Branches in direct opposition; movement, change or friction." },
  six_harm: { hanzi: "六害", english: "Harm", meaning: "Hidden friction; misunderstandings undermine a relationship." },
  punishment: { hanzi: "刑", english: "Punishment", meaning: "Pressure that turns against itself; strain, rules or self-sabotage." },
};
export const POSITIVE_INTERACTIONS = new Set<Interaction["type"]>(["stem_combo", "six_combo", "three_harmony", "directional"]);

function Arcs({ interactions, active, part }: { interactions: Interaction[]; active: number | null; part: "stem" | "branch" }) {
  // Columns at 12.5/37.5/62.5/87.5% of a 400-wide viewBox. Stem arcs sit above the pillars, branch arcs below.
  const x = (key: string) => 50 + ORDER.indexOf(key.split(".")[1] as Slot) * 100;
  if (!interactions.some((it) => it.members.filter((m) => m.part === part).length >= 2)) return <div className="h-3" />;
  return (
        <svg aria-hidden viewBox="0 0 400 48" className="block h-12 w-full" preserveAspectRatio="none">
          {interactions.map((it, i) => {
            const members = it.members.filter((m) => m.part === part);
            if (members.length < 2) return null;
            const xs = members.map((m) => x(m.key)).sort((a, b) => a - b);
            const lo = xs[0]!, hi = xs[xs.length - 1]!;
            const h = 12 + (hi - lo) / 10;
            const y0 = part === "stem" ? 46 : 2;
            const y1 = part === "stem" ? 46 - h : 2 + h;
            const on = active === null || active === i;
            return (
              <path key={i} d={`M${lo},${y0} C${lo},${y1} ${hi},${y1} ${hi},${y0}`} fill="none"
                stroke={POSITIVE_INTERACTIONS.has(it.type) ? "var(--ok-fg)" : "var(--bad-fg)"}
                strokeWidth={active === i ? 2.5 : 1.5} strokeDasharray={it.partial ? "4 3" : undefined} opacity={on ? 1 : 0.15}
                vectorEffect="non-scaling-stroke" />
            );
          })}
        </svg>
  );
}

const STRENGTH_TEXT: Record<Strength, string> = {
  strong: "Strong: the rest of your chart gives this element good support.",
  balanced: "Balanced: the rest of your chart gives this element moderate support.",
  weak: "Weak: the rest of your chart gives this element little support. This describes the chart, not your character.",
};

export function BaziView() {
  const { status, activeProfile } = useData();
  const { mode } = usePreferences();
  const [expanded, setExpanded] = useState(false);
  const practitioner = mode === "practitioner";
  const detail = practitioner || expanded;
  const [active, setActive] = useState<number | null>(null);
  const [decade, setDecade] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number | null>(null);
  useEffect(() => { setNowMs(Date.now()); }, []); // eslint-disable-line react-hooks/set-state-in-effect -- client clock

  const natal = useMemo(() => {
    if (!activeProfile) return null;
    try {
      return computeNatal({ date: activeProfile.birthDate, time: activeProfile.birthTime, zone: activeProfile.birthTz, longitude: activeProfile.birthLng, luckDirectionBasis: activeProfile.luckDirectionBasis }, activeProfile.schoolConfig);
    } catch { return null; }
  }, [activeProfile]);

  if (status !== "ready") return null;
  if (!activeProfile || !natal) return <p className="text-sm text-ink-soft">Create a profile first: <Link href="/welcome/" className="underline">get started</Link>.</p>;

  const a = natal.analysis;
  const y = a.yongShen;
  const interactions = a.interactions;
  const nowYear = nowMs === null ? null : baziYearAt(nowMs);
  const currentDecade = nowMs === null ? -1 : luckIndexAt(natal.luck, nowMs);
  const shownDecade = decade ?? (currentDecade >= 0 ? currentDecade : 0);
  const luck = natal.luck.pillars[shownDecade]!;

  // Transit interactions: current luck pillar and this year against the natal chart.
  const transitRefs: PillarRef[] = [];
  if (currentDecade >= 0) transitRefs.push({ key: "transit.luck", pillar: natal.luck.pillars[currentDecade]!.pillar });
  if (nowYear !== null) transitRefs.push({ key: "transit.year", pillar: yearPillarOf(nowYear) });
  const natalRefs: PillarRef[] = ORDER.filter((s) => natal.pillars[s]).map((s) => ({ key: `natal.${s}`, pillar: natal.pillars[s]! }));
  const transits = findInteractions([...natalRefs, ...transitRefs]).filter((i) => i.members.some((m) => m.key.startsWith("transit")) && i.members.some((m) => m.key.startsWith("natal")));
  const refName = (key: string) => ({ "transit.luck": "luck pillar", "transit.year": "this year" } as Record<string, string>)[key] ?? SLOT_LABEL[key.split(".")[1] as Slot][1].toLowerCase();

  return (
    <div className="mx-auto max-w-4xl space-y-12">
      <div>
      <BaziTabs current="chart" />
      <PageHeader hanzi="八字" english="Four Pillars" subtitle={<>
        <span>{activeProfile.name} · {activeProfile.birthDate} {activeProfile.birthTime ?? "(time unknown)"}</span>
        <ChartSettings page="bazi" profile={activeProfile} solarApplied={natal.tstApplied} solarOffsetMinutes={natal.tstApplied ? natal.tstOffsetMinutes : undefined}
          solarUnavailableReason={activeProfile.schoolConfig.use_true_solar_time ? !activeProfile.birthTime ? "birth time is unknown" : activeProfile.birthLng === null ? "birth longitude is unknown" : undefined : undefined} />
      </>} />
      </div>

      <section aria-labelledby="pillars">
        <h2 id="pillars" className="sr-only">Natal pillars</h2>
        <Arcs interactions={interactions} active={active} part="stem" />
        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          {ORDER.map((s) => {
            const p = natal.pillars[s];
            const pa = a.pillars[s];
            return (
              <figure key={s} className={`rounded-[var(--radius-card)] border bg-paper-raised px-2 py-4 text-center ${s === "day" ? "border-ink-faint" : "border-hairline"} ${p ? "" : "border-dashed"}`}>
                <figcaption className="text-xs text-ink-soft"><Zh>{SLOT_LABEL[s][0]}</Zh> {SLOT_LABEL[s][1]}</figcaption>
                {p && pa ? (
                  <>
                    {detail && (
                      <p className="mt-2 min-h-4 text-[0.7rem] text-ink-soft">
                        <Zh>{pa.stemTenGod ? TEN_GOD_INFO[pa.stemTenGod].hanzi : "日主"}</Zh>
                        {!practitioner && <span className="block">{pa.stemTenGod ? TEN_GOD_INFO[pa.stemTenGod].english : "Day Master"}</span>}
                      </p>
                    )}
                    <Zh serif className={`el-${STEM_INFO[p.stem].element} block text-4xl font-semibold leading-tight sm:text-5xl`}>{STEM_INFO[p.stem].hanzi}</Zh>
                    <Zh serif className={`el-${BRANCH_INFO[p.branch].element} block text-4xl font-semibold leading-tight sm:text-5xl`}>{BRANCH_INFO[p.branch].hanzi}</Zh>
                    <p className="mt-2 text-[0.7rem] text-ink-soft">{STEM_INFO[p.stem].english} · {BRANCH_INFO[p.branch].animal}</p>
                    {detail && <p className="mt-2 flex flex-wrap justify-center gap-x-2 gap-y-0.5 text-[0.7rem]" title="Hidden stems 藏干">
                      {pa.hidden.map((h) => (
                        <span key={h.stem} title={`${STEM_INFO[h.stem].english}: ${TEN_GOD_INFO[h.tenGod].english}`} className={`el-${STEM_INFO[h.stem].element}`}><Zh>{STEM_INFO[h.stem].hanzi}</Zh><Zh className="text-ink-faint">{TEN_GOD_INFO[h.tenGod].hanzi}</Zh>{!practitioner && <span className="block text-ink-soft">{TEN_GOD_INFO[h.tenGod].english}</span>}</span>
                      ))}
                    </p>}
                  </>
                ) : <p className="py-10 text-xs text-ink-faint">Unknown</p>}
              </figure>
            );
          })}
        </div>
        <Arcs interactions={interactions} active={active} part="branch" />
        {!practitioner && (
          <button type="button" className="mt-2 text-sm text-ink-soft underline underline-offset-2 hover:text-ink" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? "Hide technical detail" : "Show technical detail: Ten Gods, hidden stems and method"}
          </button>
        )}
        <ul className="mt-4 flex flex-wrap gap-2 text-sm" onMouseLeave={() => setActive(null)}>
          {interactions.map((it, i) => {
            const t = INTERACTION_TEXT[it.type];
            const who = [...new Set(it.members.map((m) => SLOT_LABEL[m.key.split(".")[1] as Slot][1].toLowerCase()))].join(" + ");
            return (
              <li key={i}>
                <button type="button" onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(active === i ? null : i)}
                  title={t.meaning} aria-pressed={active === i}
                  className={`rounded-full px-3 py-1 ${POSITIVE_INTERACTIONS.has(it.type) ? "st-green" : "st-red"}`}>
                  <Bilingual hanzi={t.hanzi} english={t.english} />{it.partial ? " (partial)" : ""}{it.element ? ` → ${ELEMENT_INFO[it.element].english}` : ""} · {who}
                </button>
              </li>
            );
          })}
          {interactions.length === 0 && <li className="text-ink-soft">No clashes, combinations or punishments between your pillars.</li>}
        </ul>
        {active !== null && interactions[active] && <p className="mt-3 text-sm text-ink-soft" aria-live="polite">{INTERACTION_TEXT[interactions[active]!.type].meaning}</p>}
      </section>

      <section aria-labelledby="dm" className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-6">
        <h2 id="dm" className="flex items-baseline gap-2"><Zh serif className="text-xl">日主</Zh><span className="text-sm text-ink-soft">Day Master</span></h2>
        <div className="mt-3 space-y-3 text-sm">
          <p>
            <Zh serif className={`el-${STEM_INFO[a.dayMaster].element} mr-2 text-3xl`}>{STEM_INFO[a.dayMaster].hanzi}</Zh>
            {practitioner
              ? <>{STEM_INFO[a.dayMaster].english}, <strong>{y.strength}</strong></>
              : <>You are <strong>{STEM_INFO[a.dayMaster].english}</strong>. {STRENGTH_TEXT[y.strength]}</>}
          </p>
          <p>
            {practitioner ? <>Favourable <Zh>用神</Zh></> : "Elements that help you"}: {y.favourable.map((e, i) => <span key={e} className={`el-${e} mr-2 ${i === 0 ? "font-semibold" : ""}`}><Bilingual hanzi={ELEMENT_INFO[e].hanzi} english={ELEMENT_INFO[e].english} /></span>)}
          </p>
          {y.unfavourable.length > 0 && <p className="text-ink-soft">{practitioner ? <>Unfavourable <Zh>忌神</Zh></> : "Elements to take care with"}: {y.unfavourable.map((e) => ELEMENT_INFO[e].english).join(", ")}</p>}
          {y.specialStructurePossible && <p className="text-xs text-ink-soft">This chart may have a special structure, in which case the helpful and unhelpful elements could be reversed. Practitioner review suggested.</p>}
        </div>
        {detail && <BaziWorking natal={natal} transformationsOn={activeProfile.schoolConfig.bazi_transformations === "evaluate"} />}
      </section>

      {!practitioner && currentDecade >= 0 && <CurrentDecade luck={natal.luck.pillars[currentDecade]!} favourable={y.favourable} />}

      <section aria-labelledby="dayun">
        <h2 id="dayun" className="mb-1 flex items-baseline gap-2"><Zh serif className="text-xl">大运</Zh><span className="text-sm text-ink-soft">Luck pillars</span></h2>
        <p className="mb-4 text-xs text-ink-soft">
          {natal.luck.forward ? "Forward" : "Backward"} · first pillar begins {natal.luck.startOffset.years}y {natal.luck.startOffset.months}m {natal.luck.startOffset.days}d after birth
          {natal.timeKnown ? "" : " (approximate: birth time unknown)"}
        </p>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {natal.luck.pillars.map((l, i) => (
            <button key={i} type="button" onClick={() => setDecade(i)} aria-pressed={i === shownDecade}
              className={`min-w-20 shrink-0 rounded-[var(--radius-card)] border px-2 py-3 text-center ${i === shownDecade ? "border-ink" : "border-hairline"} ${i === currentDecade ? "bg-paper-raised" : ""}`}>
              <Zh serif className="block text-2xl">{l.pillar.hanzi}</Zh>
              <span className="block text-[0.65rem] tabular-nums text-ink-soft">{l.startYear}–{l.endYear}</span>
              <span className="block text-[0.65rem] text-ink-faint">age {l.startAge}{i === currentDecade ? " · now" : ""}</span>
            </button>
          ))}
        </div>
        <h3 className="mt-6 mb-2 flex items-baseline gap-2 text-sm"><Zh>流年</Zh><span className="text-ink-soft">Years in {luck.pillar.hanzi}</span></h3>
        <YearStrip natal={natal} luck={luck} nowYear={nowYear} />
      </section>

      {transits.length > 0 && (
        <section aria-labelledby="transits">
          <h2 id="transits" className="mb-3 flex items-baseline gap-2"><Zh serif className="text-xl">岁运</Zh><span className="text-sm text-ink-soft">This decade and year against your chart</span></h2>
          <ul className="space-y-2 text-sm">
            {transits.map((it, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs ${POSITIVE_INTERACTIONS.has(it.type) ? "st-green" : "st-red"}`}><Bilingual hanzi={INTERACTION_TEXT[it.type].hanzi} english={INTERACTION_TEXT[it.type].english} />{it.partial ? " (partial)" : ""}</span>
                <span>{[...new Set(it.members.map((m) => refName(m.key)))].join(" + ")}</span>
                <span className="text-ink-soft">{INTERACTION_TEXT[it.type].meaning}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <CopyForAI screen="bazi" intent="general" payload={{
          interactions: interactions.map((it) => ({ type: it.type, element: it.element, partial: it.partial, members: it.members })),
          element_weights: y.weights,
          transits: transits.map((it) => ({ type: it.type, members: it.members.map((m) => m.key) })),
        }} />
        <span className="text-xs text-ink-faint">
          {detail ? "Ten Gods appear above each stem and beside each hidden stem." : "New to BaZi?"} <Link href="/learn/bazi/#ten-gods" className="underline underline-offset-2">{detail ? "Learn to read them" : "Learn to read a chart"}</Link>
        </span>
      </div>
    </div>
  );
}
