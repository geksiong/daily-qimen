"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createEntry, getFixedDeadline, getSetting, setFixedDeadline } from "@/db/repo";
import { ENGINE_VERSION } from "@/engine/version";
import { CopyForAI } from "./CopyForAI";
import { Button } from "./ui/form";
import { BRANCH_INFO, ELEMENT_INFO, OFFICER_INFO, QIMEN_DOOR_INFO, STEM_INFO, TEN_GOD_INFO, TWELVE_GOD_INFO, type PalaceNumber } from "@/engine/glossary";
import { INTENTS, INTENT_INFO, isIntent, type Intent } from "@/engine/intents";
import { computeNatal } from "@/engine/natal";
import { formatOffsetBadge } from "@/engine/solarTime";
import { buildToday } from "@/engine/today";
import { dayTaboos } from "@/engine/tymeAdapter";
import { DIRECTION_NAME, formatRange, shiChenHanzi, tok } from "@/lib/format";
import { PALACE_INFO } from "@/engine/glossary";
import { useData } from "./DataProvider";
import { PillarCard } from "./PillarCard";
import { usePreferences } from "./PreferencesProvider";
import { CompassRing } from "./qimen/CompassRing";
import { AdvisorQimenPlate } from "./qimen/AdvisorQimenPlate";
import { Scrubber } from "./today/Scrubber";
import { TodayBanner } from "./today/TodayBanner";
import { YearCard } from "./today/YearCard";
import { PageHeader } from "./ui/PageHeader";
import { Term } from "./ui/Term";
import { Zh } from "./ui/Zh";

const RELATION_WORD = { supports: "Supports", nourishes: "Nourishes", drains: "Draws on", pressures: "Pressures", rewards: "Rewards" } as const;

function useStoredIntent(profileId: string | undefined): [Intent, (i: Intent) => void] {
  const key = profileId ? `intent:${profileId}` : null;
  const [intent, setIntent] = useState<Intent>("general");
  useEffect(() => {
    if (!key) return;
    try {
      const v = localStorage.getItem(key);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only storage read
      setIntent(isIntent(v) ? v : "general");
    } catch { /* storage unavailable */ }
  }, [key]);
  return [intent, (i) => { setIntent(i); try { if (key) localStorage.setItem(key, i); } catch { /* ignore */ } }];
}

/** Today hub (UI_UX §3). Client-only: the static export must never bake in the build date. */
export function TodayView() {
  const router = useRouter();
  const { status, error, client, version, profiles, activeProfile, location, locationIsSet, write } = useData();
  const { mode } = usePreferences();
  const [now, setNow] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | undefined>(undefined);
  const [showPlate, setShowPlate] = useState<boolean | null>(null);
  const [intent, setIntent] = useStoredIntent(activeProfile?.id);
  const [savedKey, setSavedKey] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock is read only on the client
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (status === "ready" && profiles.length === 0) router.replace("/welcome/");
  }, [status, profiles.length, router]);

  const natal = useMemo(() => {
    if (!activeProfile) return null;
    try {
      return computeNatal({
        date: activeProfile.birthDate, time: activeProfile.birthTime, zone: activeProfile.birthTz,
        longitude: activeProfile.birthLng, luckDirectionBasis: activeProfile.luckDirectionBasis,
      }, activeProfile.schoolConfig);
    } catch { return null; }
  }, [activeProfile]);

  const dayStart = useMemo(() => (client ? client.read((db) => getSetting<"zi_2300" | "midnight">(db, "scrubber_day_start")) : null) ?? "zi_2300",
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-read when the database changes
    [client, version]);

  const model = useMemo(() => {
    if (!natal || !activeProfile || now === null) return null;
    return buildToday({
      epochMs: now, natal, config: activeProfile.schoolConfig, zone: location.tz, longitude: location.lng,
      intent, isFixedDeadline: false, dayStart, selectedIndex: selected,
    });
  }, [natal, activeProfile, now, location.tz, location.lng, intent, dayStart, selected]);

  const dateKey = model ? `${model.date.year}-${String(model.date.month).padStart(2, "0")}-${String(model.date.day).padStart(2, "0")}` : null;
  const isFixed = useMemo(() => (client && activeProfile && dateKey ? client.read((db) => getFixedDeadline(db, activeProfile.id, dateKey)) : false),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-read when the database changes
    [client, activeProfile, dateKey, version]);

  if (status === "error") return <p className="mx-auto max-w-4xl text-sm text-ink-soft">Storage could not be opened: {error}</p>;
  if (!model || !natal || !activeProfile) return <TodaySkeleton />;

  // Re-resolve with the stored fixed-deadline flag (cheap: no recomputation of hours).
  const resolution = isFixed && (model.resolution.state === "personal_veto" || model.resolution.state === "hard_stop")
    ? { ...model.resolution, state: `${model.resolution.state}_fixed` as const }
    : model.resolution;

  const zone = location.tz;
  const sel = model.selected;
  const plate = model.chart.plate;
  const matter = sel.qimen.matterPalace;
  const matterCell = plate.palaces[matter];
  const nextHour = model.nextGreenIndex !== null ? model.hours[model.nextGreenIndex]! : null;
  const tokens = {
    officer: tok.officer(model.almanac.officer),
    door: tok.door(matterCell.door),
    deity: tok.deity(matterCell.deity),
    palace: tok.palace(matter),
    shiChen: `${shiChenHanzi(sel.window.branch, sel.window.part)} ${formatRange(sel.window.startEpochMs, sel.window.endEpochMs, zone)}`,
    dayBranch: tok.branch(model.almanac.dayPillar.branch),
    formation: tok.formation(sel.qimen.formation),
    nextWindow: nextHour ? `${shiChenHanzi(nextHour.window.branch, nextHour.window.part)} (${formatRange(nextHour.window.startEpochMs, nextHour.window.endEpochMs, zone)})` : "tomorrow",
  };

  const officer = OFFICER_INFO[model.almanac.officer];
  const god = TWELVE_GOD_INFO[model.almanac.twelveGod];
  const gregorian = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(Date.UTC(model.date.year, model.date.month - 1, model.date.day));
  const dm = STEM_INFO[natal.pillars.day.stem];
  const today = model.transit.today;
  const taboos = mode === "practitioner" ? dayTaboos(model.date.year, model.date.month, model.date.day) : null;
  const plateView = showPlate ?? mode === "practitioner";
  const excludedLabels: Partial<Record<PalaceNumber, string>> = {};
  for (const p of model.almanac.excludedPalaces) excludedLabels[p] = model.almanac.sanSha.includes(p) ? "煞" : "五黄";

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <PageHeader
        hanzi="今日"
        english="Today"
        subtitle={
          <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1.5">
            <span className="whitespace-nowrap">{gregorian}</span>
            <Zh className="text-ink">{model.almanac.lunarLabel}</Zh>
            <Zh className="text-ink">{model.almanac.solarTerm}</Zh>
            <span title="True Solar Time offset from the clock at your current location" className="whitespace-nowrap rounded-full border border-hairline px-2 py-0.5 text-xs">
              <Zh>真太阳时</Zh> {model.chart.tstOffsetMinutes !== 0 ? formatOffsetBadge(model.chart.tstOffsetMinutes) : "off"}
            </span>
            {!locationIsSet && <Link href="/settings/" className="text-xs underline underline-offset-2">Set your location</Link>}
          </span>
        }
      />

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label htmlFor="intent" className="text-ink-soft">Focus</label>
        <select id="intent" value={intent} onChange={(e) => setIntent(e.target.value as Intent)}
          className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised px-3 py-1.5">
          {INTENTS.map((i) => <option key={i} value={i}>{INTENT_INFO[i].label} · {INTENT_INFO[i].hanzi}</option>)}
        </select>
        <span className="text-ink-faint">for {activeProfile.name}</span>
        {intent === "medical" && (
          <p className="w-full text-xs text-ink-soft">Consult a qualified medical professional; use timing only for scheduling you would do anyway.</p>
        )}
      </div>

      <TodayBanner
        state={resolution.state}
        tokens={tokens}
        isFixedDeadline={isFixed}
        onToggleFixed={(v) => dateKey && void write((db) => setFixedDeadline(db, activeProfile.id, dateKey, v))}
      />

      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          disabled={savedKey === `${dateKey}-${sel.window.branch}-${intent}`}
          onClick={() => void write((db) => createEntry(db, {
            profileId: activeProfile.id, kind: "today_banner", intent, question: null,
            eventAtUtc: new Date(sel.window.midEpochMs).toISOString(),
            location: { city: location.label ?? undefined, lat: location.lat ?? undefined, lng: location.lng ?? undefined, tz: zone },
            chartInputs: { date: model.date, selectedIndex: model.selectedIndex, intent, isFixedDeadline: isFixed, zone, longitude: location.lng, config: activeProfile.schoolConfig, dayStart },
            chartSnapshot: { banner: resolution, signals: model.signals, officer: model.almanac.officer, hour: sel.window, matterPalace: matter, direction: sel.direction },
            bannerState: resolution.state, engineVersion: ENGINE_VERSION, notes: null, reviewDate: dateKey,
          })).then(() => setSavedKey(`${dateKey}-${sel.window.branch}-${intent}`))}
        >
          {savedKey === `${dateKey}-${sel.window.branch}-${intent}` ? "Saved to journal" : "Save to journal"}
        </Button>
        <CopyForAI
          screen="today"
          intent={intent}
          tstOffsetMinutes={model.chart.tstOffsetMinutes}
          payload={{
            today: {
              date: model.date, lunar: model.almanac.lunarLabel, solar_term: model.almanac.solarTerm,
              officer: model.almanac.officer, twelve_god: model.almanac.twelveGod, huang_dao: model.almanac.huangDao,
              si_jue: model.almanac.siJue, si_li: model.almanac.siLi, sui_po: model.almanac.suiPo,
              excluded_palaces: model.almanac.excludedPalaces, signals: model.signals, banner_state: resolution.state,
              transit: model.transit,
              selected_hour: { branch: sel.window.branch, start_utc: new Date(sel.window.startEpochMs).toISOString(), end_utc: new Date(sel.window.endEpochMs).toISOString(), huang_dao: sel.huangDao, qimen: sel.qimen, direction: sel.direction },
            },
            qimen: { ju: model.chart.ju, plate: model.chart.plate },
          }}
        />
      </div>

      <YearCard model={model} intent={intent} birthBranch={natal.pillars.year.branch} zone={zone} />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Tier 1: Tong Shu */}
        <section aria-labelledby="t1" className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-ink-faint">Almanac <Zh>通书</Zh></p>
          <div className="mt-3 flex items-center gap-5">
            <Zh serif aria-hidden className="text-6xl font-semibold leading-none">{officer.hanzi}</Zh>
            <div>
              <h2 id="t1" className="text-xl font-medium"><Term id={officer.id} /></h2>
              <p className="mt-1 text-sm text-ink-soft">{officer.meaning}</p>
            </div>
          </div>
          <p className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border border-hairline px-2.5 py-0.5"><Term id={god.id} /> · <Zh>{god.path === "huang_dao" ? "黄道" : "黑道"}</Zh></span>
            <span className={`rounded-full px-2.5 py-0.5 ${model.signals.bazi === "red" ? "st-red" : "st-green"}`}>
              {model.signals.bazi === "red"
                ? <>Personal clash <Zh>冲</Zh>: {model.signals.baziReasons.map((r) => ({ clash_day_branch: "day branch", clash_year_branch: "year branch", punish_or_harm_with_unfavourable_stem: "punishment/harm" })[r]).join(", ")}</>
                : <>No personal clash</>}
            </span>
            {model.almanac.siJue && <span className="st-red rounded-full px-2.5 py-0.5">Four Extinctions <Zh>四绝</Zh></span>}
            {model.almanac.siLi && <span className="st-red rounded-full px-2.5 py-0.5">Four Separations <Zh>四离</Zh></span>}
            {model.almanac.suiPo && <span className="st-amber rounded-full px-2.5 py-0.5">Year Breaker <Zh>岁破</Zh></span>}
          </p>
          {taboos && (
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex gap-2"><dt><Zh className="font-medium text-[var(--ok-fg)]">宜</Zh></dt><dd><Zh className="text-ink-soft">{taboos.recommends.slice(0, 12).join(" ") || "—"}</Zh></dd></div>
              <div className="flex gap-2"><dt><Zh className="font-medium text-[var(--bad-fg)]">忌</Zh></dt><dd><Zh className="text-ink-soft">{taboos.avoids.slice(0, 12).join(" ") || "—"}</Zh></dd></div>
            </dl>
          )}
        </section>

        {/* Tier 2: transit weather */}
        <section aria-labelledby="t2" className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-ink-faint">Your day <Zh>流日</Zh></p>
          <h2 id="t2" className="sr-only">BaZi transit</h2>
          <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
            <div>
              <Zh serif className={`el-${STEM_INFO[today.stem].element} block text-4xl font-semibold`}>{today.hanzi}</Zh>
              <span className="text-xs text-ink-soft">Today: {ELEMENT_INFO[STEM_INFO[today.stem].element].english} {BRANCH_INFO[today.branch].animal}</span>
            </div>
            <div className="text-sm">
              <span className="block font-medium">{RELATION_WORD[model.transit.relation]}</span>
              <span aria-hidden className="text-ink-faint">→</span>
            </div>
            <div>
              <Zh serif className={`el-${dm.element} block text-4xl font-semibold`}>{dm.hanzi}</Zh>
              <span className="text-xs text-ink-soft">You: {dm.english} <Zh>日主</Zh></span>
            </div>
          </div>
          <p className="mt-4 text-sm text-ink-soft">
            Today&rsquo;s stem is your <Term id={model.transit.tenGod} className="text-ink" />: {TEN_GOD_INFO[model.transit.tenGod].meaning?.toLowerCase()}
          </p>
          <Link href="/bazi/" className="mt-3 inline-block text-sm underline underline-offset-2">Inspect full chart</Link>
        </section>
      </div>

      {/* Tier 3: the selected hour */}
      <section aria-labelledby="t3" className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="t3" className="flex items-baseline gap-3">
            <Zh serif className="text-2xl">{shiChenHanzi(sel.window.branch, sel.window.part)}</Zh>
            <span className="text-sm tabular-nums text-ink-soft">{formatRange(sel.window.startEpochMs, sel.window.endEpochMs, zone)}</span>
            {model.selectedIndex === model.currentIndex && <span className="text-xs text-cinnabar">now</span>}
          </h2>
          <button type="button" onClick={() => setShowPlate(!plateView)} className="text-sm underline underline-offset-2">
            {plateView ? "Show compass" : "Show Qimen plate"}
          </button>
        </div>
        <div className="mt-5 grid gap-5">
          <div className="space-y-3 text-sm">
            <p className={`inline-block rounded-full px-2.5 py-0.5 text-xs ${sel.qimen.signal === "green" ? "st-green" : "st-red"}`}>
              Qimen {sel.qimen.signal === "green" ? "favourable" : "unfavourable"} for {INTENT_INFO[intent].label.toLowerCase()}
            </p>
            <p>
              {matterCell.door ? (
                <><Term id={matterCell.door} className="font-medium" /> in your matter palace: {QIMEN_DOOR_INFO[matterCell.door].meaning}</>
              ) : "No door in your matter palace this hour."}
            </p>
            {sel.direction ? (
              <p>
                Face <strong>{DIRECTION_NAME[PALACE_INFO[sel.direction.facing].direction]}</strong> <Zh>{PALACE_INFO[sel.direction.facing].directionHanzi}</Zh>,
                back to the {DIRECTION_NAME[PALACE_INFO[sel.direction.backing].direction]?.toLowerCase()}.
              </p>
            ) : <p>No favourable direction this hour.</p>}
            <p className="text-ink-soft">
              {sel.huangDao ? "Yellow Path hour" : "Black Path hour"} <Zh>{sel.huangDao ? "黄道" : "黑道"}</Zh>
              {sel.clashesNatalDay ? " · clashes your day branch" : ""}
              {sel.qimen.formations.length ? ` · ${sel.qimen.formations.map((f) => tok.formation(f)).join(", ")}` : ""}
            </p>
          </div>
          {plateView ? (
            <AdvisorQimenPlate plate={plate} selfPalace={sel.qimen.selfPalace} matterPalace={matter} />
          ) : (
            <CompassRing plate={plate} facing={sel.direction?.facing ?? null} excluded={model.almanac.excludedPalaces} excludedLabels={excludedLabels} />
          )}
        </div>
        <p className="mt-4 text-xs text-ink-soft">The compass shows real-world bearings with north at the top. The Qimen plate follows the traditional Luo Shu layout with south at the top. Both show the same palace directions.</p>
      </section>

      <Scrubber hours={model.hours} zone={zone} currentIndex={model.currentIndex} selectedIndex={model.selectedIndex} onSelect={setSelected} />

      <section aria-labelledby="pillars-h">
        <h2 id="pillars-h" className="mb-4 flex items-baseline gap-2">
          <Zh serif className="text-xl">四柱</Zh>
          <span className="text-sm text-ink-soft">Pillars of this moment</span>
        </h2>
        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          <PillarCard hanziLabel="时" englishLabel="Hour" pillar={model.chart.pillars.hour} />
          <PillarCard hanziLabel="日" englishLabel="Day" pillar={model.chart.pillars.day} emphasis />
          <PillarCard hanziLabel="月" englishLabel="Month" pillar={model.chart.pillars.month} />
          <PillarCard hanziLabel="年" englishLabel="Year" pillar={model.chart.pillars.year} />
        </div>
      </section>
    </div>
  );
}

function TodaySkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading today" className="mx-auto max-w-4xl animate-pulse space-y-8">
      <div className="h-10 w-48 rounded bg-hairline" />
      <div className="h-40 rounded bg-hairline/60" />
      <div className="grid gap-6 lg:grid-cols-2"><div className="h-48 rounded bg-hairline/60" /><div className="h-48 rounded bg-hairline/60" /></div>
    </div>
  );
}
