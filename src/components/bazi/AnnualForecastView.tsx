"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  OUTLOOK_COPY, SLOT_AREA, SPECIAL_COPY, STAR_COPY, STAR_TONE, TAI_SUI_COPY, TEN_GOD_THEME,
} from "@/content/annualForecastCopy";
import { annualForecast, baziYearAt, forecastExport, pillarEnglish, type Outlook, type OutlookReason, type TransitReading } from "@/engine/annualForecast";
import type { AnnualStars } from "@/engine/annualStars";
import { SLOTS, type Interaction, type Slot } from "@/engine/baziEngine";
import { BRANCH_INFO, ELEMENT_INFO, STEM_INFO, TEN_GOD_INFO } from "@/engine/glossary";
import { computeNatal } from "@/engine/natal";
import type { Pillar } from "@/engine/tymeAdapter";
import { CopyForAI } from "../CopyForAI";
import { useData } from "../DataProvider";
import { PageHeader } from "../ui/PageHeader";
import { Zh } from "../ui/Zh";
import { BaziTabs } from "./BaziTabs";
import { INTERACTION_TEXT, POSITIVE_INTERACTIONS, SLOT_LABEL } from "./BaziView";

const CARD = "rounded-[var(--radius-card)] border border-hairline bg-paper-raised";
const REF_NAME: Record<string, string> = { "transit.luck": "the luck pillar", "transit.year": "the year", "transit.month": "this month" };
const slotOf = (key: string): Slot | null => (key.startsWith("natal.") ? (key.slice(6) as Slot) : null);
const refName = (key: string) => {
  const s = slotOf(key);
  return s ? `your ${SLOT_LABEL[s][1].toLowerCase()} pillar` : REF_NAME[key]!;
};

function OutlookChip({ outlook }: { outlook: Outlook }) {
  const o = OUTLOOK_COPY[outlook];
  return <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${o.tone}`}><Zh>{o.hanzi}</Zh> {o.english}</span>;
}

function PillarGlyph({ pillar, size }: { pillar: Pillar; size: string }) {
  return (
    <Zh serif className={`${size} font-semibold leading-tight`}>
      <span className={`el-${STEM_INFO[pillar.stem].element}`}>{STEM_INFO[pillar.stem].hanzi}</span>
      <span className={`el-${BRANCH_INFO[pillar.branch].element}`}>{BRANCH_INFO[pillar.branch].hanzi}</span>
    </Zh>
  );
}

/** One step of the judgement: the principle's Chinese name, then what it means here. */
function reasonText(r: OutlookReason, unit: "year" | "month"): [string, string] {
  const fav = (x: boolean) => (x ? "favourable" : "unfavourable");
  switch (r.rule) {
    case "stem": {
      const base = `The ${unit}'s stem brings ${ELEMENT_INFO[r.element].english}, ${fav(r.favourable)} for you`;
      if (r.limit === "bound") return ["合绊", `${base}, but it is tied up by the stem of ${r.boundTo.map(refName).join(" and ")}, so it has little effect.`];
      if (r.limit === "unrooted") return ["虚浮", `${base}, but it has no root in any branch, so it has little effect.`];
      return ["天干", `${base}. It leads the ${unit}.`];
    }
    case "branch":
      return r.group
        ? [r.group === "directional" ? "三会" : "三合", `The branch completes a full group of ${ELEMENT_INFO[r.element].english}, ${fav(r.favourable)} for you.`]
        : ["地支", `The branch brings ${ELEMENT_INFO[r.element].english}, ${fav(r.favourable)} for you.`];
    case "clash": {
      const target = r.targets.map((t) => (t === "luck" ? "the luck pillar" : `your ${t} branch`)).join(" and ");
      const el = `${fav(r.favourable)} ${ELEMENT_INFO[r.element].english}`;
      if (r.result === "storage") return ["冲", `Clashes with ${target}, but both are Earth storage branches, so the effect is light.`];
      if (r.result === "removes") return ["冲去", `Clashes with ${target} strongly enough to push out ${el}, which ${r.favourable ? "hurts" : "helps"}.`];
      return ["冲激", `Clashes with ${target}, but the ${ELEMENT_INFO[r.element].english} there is too strong to remove. ${r.favourable ? "It is favourable, so no harm is done." : "It is unfavourable, and stirring it up makes things harder."}`];
    }
    case "offends_year": {
      const why = {
        not_weak: "Your Day Master is not weak, so this does little harm.",
        favourable: "The year stem is favourable for you, so this does no harm.",
        rescued: "Another stem in your chart or luck pillar eases the conflict.",
        yin: "This is lighter for a Yin Day Master.",
      };
      return ["日犯岁君", `Your Day Master controls the year stem. ${r.excuse ? why[r.excuse] : "With a weak Day Master and nothing to ease it, take extra care."}`];
    }
    case "pressed_by_year": return ["岁伤日干", "The year stem controls your Day Master. Traditionally a lighter kind of pressure."];
    case "opposes_day": return ["天克地冲", `Stem and branch both oppose your day pillar. ${r.effect ? "Your Day Master is weak, so this is harder to absorb." : "Your Day Master is not weak and can absorb it."}`];
    case "year_equals_luck": return ["岁运并临", r.harsh ? "The year repeats your luck pillar and brings a forceful Ten God, which adds strain." : "The year repeats your luck pillar, but not with the Ten Gods traditionally feared."];
    case "luck":
      return ["大运", r.effect > 0 ? "Your luck pillar is favourable and lifts the year."
        : r.effect < 0 ? "Your luck pillar is unfavourable and weighs on the year."
        : `Your luck pillar is divided: branch ${fav(r.branchFavourable)}, stem ${fav(r.stemFavourable)}. It neither lifts nor weighs on the year.`];
  }
}

const EFFECT = {
  1: { mark: "+", label: "Helps: ", tone: "text-[var(--ok-fg)]" },
  0: { mark: "·", label: "Noted: ", tone: "text-ink-soft" },
  [-1]: { mark: "−", label: "Hinders: ", tone: "text-[var(--bad-fg)]" },
} as const;

function Reasons({ reading, unit }: { reading: TransitReading; unit: "year" | "month" }) {
  return (
    <ul className="space-y-1.5 text-sm">
      {reading.reasons.map((r) => {
        const e = EFFECT[r.effect];
        const [hanzi, text] = reasonText(r, unit);
        return (
          <li key={r.rule} className="flex gap-2">
            <span aria-hidden className={`w-3 shrink-0 text-center ${e.tone}`}>{e.mark}</span>
            <span><span className="sr-only">{e.label}</span><Zh className="mr-1.5 text-ink-soft">{hanzi}</Zh>{text}</span>
          </li>
        );
      })}
    </ul>
  );
}

function InteractionRow({ it, self }: { it: Interaction; self: string }) {
  const t = INTERACTION_TEXT[it.type];
  const others = [...new Set(it.members.map((m) => m.key))].filter((k) => k !== self);
  const slots = SLOTS.filter((s) => others.includes(`natal.${s}`));
  return (
    <li className="space-y-0.5">
      <p className="flex flex-wrap items-baseline gap-2">
        <span className={`rounded-full px-2 py-0.5 text-xs ${POSITIVE_INTERACTIONS.has(it.type) ? "st-green" : "st-red"}`}>
          <Zh>{t.hanzi}</Zh> {t.english}{it.partial ? " (partial)" : ""}{it.element ? ` → ${ELEMENT_INFO[it.element].english}` : ""}
        </span>
        <span>with {others.map(refName).join(" + ")}</span>
      </p>
      <p className="text-ink-soft">{t.meaning}{slots.length > 0 && ` Touches ${slots.map((s) => SLOT_AREA[s]).join("; ")}.`}</p>
    </li>
  );
}

function Specials({ reading }: { reading: TransitReading }) {
  return reading.special.map((s, i) => {
    const c = SPECIAL_COPY[s.type];
    return (
      <li key={i}>
        <span className="st-amber mr-2 rounded-full px-2 py-0.5 text-xs"><Zh>{c.hanzi}</Zh> {c.english}</span>
        {"slot" in s && <span>{SLOT_LABEL[s.slot][1]} pillar. </span>}
        <span className="text-ink-soft">{c.meaning}</span>
      </li>
    );
  });
}

/** The year's stars on the birth-year animal: the cycle star first, then any others. */
function Stars({ stars }: { stars: AnnualStars }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {[stars.cycle, ...stars.extras].map((id, i) => {
        const c = STAR_COPY[id];
        const t = STAR_TONE[c.tone];
        return (
          <li key={id} className={`${CARD} space-y-2 p-4 text-sm`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-base"><Zh serif>{c.hanzi}</Zh> {c.english}{i === 0 && <>{" "}<span className="ml-2 text-xs text-ink-soft">main star</span></>}</h4>
              <span className={`rounded-full px-2 py-0.5 text-xs ${t.tone}`}>{t.label}</span>
            </div>
            <p>{c.meaning}</p>
            <p className="text-ink-soft">{c.suggestion}</p>
          </li>
        );
      })}
    </ul>
  );
}

function Heading({ id, hanzi, children }: { id: string; hanzi: string; children: ReactNode }) {
  return <h2 id={id} className="mb-3 flex items-baseline gap-2"><Zh serif className="text-xl">{hanzi}</Zh><span className="text-sm text-ink-soft">{children}</span></h2>;
}

export function AnnualForecastView() {
  const { status, activeProfile, location } = useData();
  const requested = useSearchParams().get("year");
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
  const y = natal.analysis.yongShen;
  const date = (ms: number, withYear = false) =>
    new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: location.tz }).format(ms);
  const currentMonth = f.months.findIndex((m) => nowMs >= m.startEpochMs && nowMs < m.endEpochMs);
  const monthIndex = picked ?? Math.max(currentMonth, 0);
  const month = f.months[monthIndex]!;
  const main = f.hidden[0]!;
  const stemGood = f.reasons.some((r) => r.rule === "stem" && r.favourable);
  const branchGood = f.reasons.some((r) => r.rule === "branch" && r.favourable);
  const themes = [
    { label: "Stem: what shows on the surface", god: f.stemTenGod, good: stemGood },
    { label: "Branch: what works underneath", god: main.tenGod, good: branchGood },
  ];
  const yearLink = (target: number, label: string, icon: ReactNode) =>
    target >= firstYear && target <= lastYear
      ? <Link href={`/bazi/forecast/?year=${target}`} replace scroll={false} onClick={() => setPicked(null)} aria-label={label} className={`${CARD} p-2 text-ink-soft hover:text-ink`}>{icon}</Link>
      : <span className="p-2 text-ink-faint" aria-hidden>{icon}</span>;

  return (
    <div className="mx-auto max-w-4xl space-y-12">
      <div>
        <BaziTabs current="forecast" />
        <PageHeader hanzi="流年" english="Annual forecast" subtitle={activeProfile.name} />
      </div>

      <section aria-labelledby="year-title" className="space-y-6">
        <nav aria-label="Forecast year" className="flex flex-wrap items-center gap-3">
          {yearLink(f.year - 1, `Previous year, ${f.year - 1}`, <ChevronLeft className="h-4 w-4" />)}
          <span className="min-w-14 text-center text-lg tabular-nums" aria-live="polite">{f.year}</span>
          {yearLink(f.year + 1, `Next year, ${f.year + 1}`, <ChevronRight className="h-4 w-4" />)}
          {f.year !== thisYear && <Link href={`/bazi/forecast/?year=${thisYear}`} replace scroll={false} onClick={() => setPicked(null)} className="text-sm underline underline-offset-2">Back to {thisYear}</Link>}
        </nav>

        <div className={`${CARD} grid gap-6 p-6 md:grid-cols-[auto_1fr]`}>
          <div className="text-center md:pr-4">
            <PillarGlyph pillar={f.pillar} size="text-5xl" />
            <h2 id="year-title" className="mt-2 text-sm">{pillarEnglish(f.pillar)}</h2>
            <p className="mt-1 text-xs text-ink-soft">{date(f.startEpochMs, true)} – {date(f.endEpochMs, true)}</p>
            <p className="text-xs text-ink-faint">Li Chun to Li Chun <Zh>立春</Zh></p>
          </div>
          <div className="space-y-3">
            <p><OutlookChip outlook={f.outlook} />{f.lean && <span className="ml-2 text-sm text-ink-soft">leaning {f.lean}</span>}</p>
            <p>{OUTLOOK_COPY[f.outlook].summary}</p>
            <Reasons reading={f} unit="year" />
            <p className="text-xs text-ink-soft">
              Based on your favourable elements ({y.favourable.map((e) => ELEMENT_INFO[e].english).join(", ")}), found with the {y.method.replace("_", " ")} method. The principles are classical; how they are ranked here is this app&rsquo;s simplification.
              {y.specialStructurePossible && " Your chart may have a special structure, in which case favourable and unfavourable could be reversed."}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="themes">
        <Heading id="themes" hanzi="主题">Themes of the year</Heading>
        <div className="grid gap-4 md:grid-cols-2">
          {themes.map(({ label, god, good }) => (
            <div key={label} className={`${CARD} space-y-2 p-5 text-sm`}>
              <p className="text-xs text-ink-soft">{label}</p>
              <h3 className="text-base"><Zh serif>{TEN_GOD_INFO[god].hanzi}</Zh> {TEN_GOD_INFO[god].english}</h3>
              <p>{TEN_GOD_THEME[god].theme}</p>
              <p className="text-ink-soft">{good ? TEN_GOD_THEME[god].help : TEN_GOD_THEME[god].watch}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="luck">
        <Heading id="luck" hanzi="大运">The decade behind it</Heading>
        <div className="space-y-2 text-sm">
          {f.luck
            ? <p><Zh serif className="mr-2 text-xl">{f.luck.pillar.hanzi}</Zh>{pillarEnglish(f.luck.pillar)} luck pillar, {f.luck.startYear}–{f.luck.endYear}</p>
            : <p>No luck pillar is in effect for most of this year.</p>}
          {f.luckChange && (
            <p>
              <span className="st-amber mr-2 rounded-full px-2 py-0.5 text-xs"><Zh>交运</Zh> Luck pillar change</span>
              {f.luckChange.from ? <><Zh>{f.luckChange.from.pillar.hanzi}</Zh> gives way to </> : "Your first luck pillar begins: "}
              <Zh>{f.luckChange.to.pillar.hanzi}</Zh> around {date(f.luckChange.atEpochMs, true)}. Expect a gradual shift in direction.
              {!natal.timeKnown && " The date is approximate because the birth time is unknown."}
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="tai-sui">
        <Heading id="tai-sui" hanzi="太岁">Tai Sui and your birth year ({BRANCH_INFO[natal.pillars.year.branch].animal})</Heading>
        {f.taiSui.length === 0 ? <p className="text-sm text-ink-soft">Your birth-year animal has no conflict with Tai Sui this year.</p> : (
          <ul className="space-y-2 text-sm">
            {f.taiSui.map((r) => (
              <li key={r}><span className="st-amber mr-2 rounded-full px-2 py-0.5 text-xs"><Zh>{TAI_SUI_COPY[r].hanzi}</Zh> {TAI_SUI_COPY[r].english}</span><span className="text-ink-soft">{TAI_SUI_COPY[r].meaning}</span></li>
            ))}
          </ul>
        )}
        <h3 className="mb-3 mt-6 flex items-baseline gap-2"><Zh serif className="text-lg">流年神煞</Zh><span className="text-sm text-ink-soft">Stars of the year for the {BRANCH_INFO[natal.pillars.year.branch].animal}</span></h3>
        <Stars stars={f.stars} />
        <p className="mt-3 text-xs text-ink-soft">
          Everyone born in the year of the {BRANCH_INFO[natal.pillars.year.branch].animal} shares these stars, and they do not change the outlook above. The animal year starts at Li Chun, so January and February birthdays may differ from Lunar New Year lists. Star positions follow classical tables; the advice is this app&rsquo;s own.
        </p>
      </section>

      <section aria-labelledby="interactions">
        <Heading id="interactions" hanzi="岁运">The year against your chart</Heading>
        <ul className="space-y-4 text-sm">
          <Specials reading={f} />
          {f.interactions.map((it, i) => <InteractionRow key={i} it={it} self="transit.year" />)}
          {f.interactions.length + f.special.length === 0 && <li className="text-ink-soft">The year forms no combinations or clashes with your chart.</li>}
        </ul>
        {!natal.timeKnown && <p className="mt-3 text-xs text-ink-soft">The birth time is unknown, so the hour pillar is left out.</p>}
      </section>

      <section aria-labelledby="months">
        <Heading id="months" hanzi="流月">Month by month</Heading>
        <p className="mb-4 text-xs text-ink-soft">Months start at solar terms, not on the 1st. Each is read by the same principles as the year, without counting the decade again. Choose one for details.</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {f.months.map((m, i) => (
            <button key={m.startEpochMs} type="button" onClick={() => setPicked(i)} aria-pressed={i === monthIndex}
              className={`rounded-[var(--radius-card)] border bg-paper-raised px-2 py-3 text-center ${i === monthIndex ? "border-ink" : "border-hairline"}`}>
              <span className="block text-xs text-ink-soft">from {date(m.startEpochMs)}{i === currentMonth ? " · now" : ""}</span>
              <span className="my-1 block"><PillarGlyph pillar={m.pillar} size="text-2xl" /></span>
              <OutlookChip outlook={m.outlook} />
              <span className="mt-1 block h-4 text-[0.65rem] text-ink-soft">{m.lean ? `leaning ${m.lean}` : ""}</span>
            </button>
          ))}
        </div>
        <div className={`${CARD} mt-4 space-y-4 p-5 text-sm`} aria-live="polite">
          <h3 className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-base"><Zh serif>{month.pillar.hanzi}</Zh> {pillarEnglish(month.pillar)}</span>
            <span className="text-xs text-ink-soft">{date(month.startEpochMs, true)} – {date(month.endEpochMs, true)}</span>
          </h3>
          <p><Zh>{TEN_GOD_INFO[month.stemTenGod].hanzi}</Zh> {TEN_GOD_INFO[month.stemTenGod].english}: {TEN_GOD_THEME[month.stemTenGod].theme}</p>
          <Reasons reading={month} unit="month" />
          {month.interactions.length + month.special.length > 0 && (
            <ul className="space-y-3 border-t border-hairline pt-4">
              <Specials reading={month} />
              {month.interactions.map((it, i) => <InteractionRow key={i} it={it} self="transit.month" />)}
            </ul>
          )}
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <CopyForAI screen="annual_forecast" intent="general" question={`Please interpret my annual forecast for ${f.year}.`} payload={{ annual_forecast: forecastExport(f) }} />
        <span className="text-xs text-ink-faint">For reflection, not certainty. <Link href="/learn/bazi/#annual-forecast" className="underline underline-offset-2">How the forecast works</Link></span>
      </div>
    </div>
  );
}
