"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createEntry, getSetting, updateEntryNotes } from "@/db/repo";
import { isIntent, type Intent } from "@/engine/intents";
import { computeNatal } from "@/engine/natal";
import { formatOffsetBadge } from "@/engine/solarTime";
import { buildToday } from "@/engine/today";
import { buildTopicOverview } from "@/engine/topicOverview";
import { dayTaboos } from "@/engine/tymeAdapter";
import { ENGINE_VERSION } from "@/engine/version";
import { bannerTokens } from "@/lib/bannerTokens";
import { answeredHour, dayAnswer } from "@/lib/dayAnswer";
import { formatRange } from "@/lib/format";
import { CopyForAI } from "./CopyForAI";
import { useData } from "./DataProvider";
import { usePreferences } from "./PreferencesProvider";
import { AnswerCard } from "./today/AnswerCard";
import { DayBasis } from "./today/DayBasis";
import { PractitionerToday } from "./today/PractitionerToday";
import { Scrubber } from "./today/Scrubber";
import { TodayBanner } from "./today/TodayBanner";
import { TopicOverview } from "./today/TopicOverview";
import { TopicSelect } from "./today/TopicSelect";
import { Button, inputClass } from "./ui/form";
import { PageHeader } from "./ui/PageHeader";
import { Zh } from "./ui/Zh";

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

/** A time the person cannot move, kept per profile as an instant so that it lapses by itself once its window ends. */
function useFixedTime(profileId: string | undefined): [number | null, (epochMs: number | null) => void] {
  const key = profileId ? `fixed-time:${profileId}` : null;
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    if (!key) return;
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only storage read
      setAt(Number(localStorage.getItem(key)) || null);
    } catch { /* storage unavailable */ }
  }, [key]);
  return [at, (v) => {
    setAt(v);
    try { if (key) { if (v === null) localStorage.removeItem(key); else localStorage.setItem(key, String(v)); } } catch { /* ignore */ }
  }];
}

/** Today hub (UI_UX §3). Client-only: the static export must never bake in the build date. */
export function TodayView() {
  const router = useRouter();
  const { status, error, client, version, profiles, activeProfile, location, locationIsSet, write } = useData();
  const { mode } = usePreferences();
  const [now, setNow] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | undefined>(undefined);
  const [intent, setIntent] = useStoredIntent(activeProfile?.id);
  const [fixedAt, setFixedAt] = useFixedTime(activeProfile?.id);
  const [saved, setSaved] = useState<{ key: string; id: string; notes: string | null } | null>(null);
  /** The practitioner's own reading. Kept here so that switching hour, topic or mode does not lose it. */
  const [draft, setDraft] = useState<{ profileId: string; text: string } | null>(null);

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

  // Separate from the model so that changing the focus or hour does not re-evaluate every topic.
  const overview = useMemo(() => {
    if (!natal || !activeProfile || now === null) return null;
    return buildTopicOverview({ epochMs: now, natal, config: activeProfile.schoolConfig, zone: location.tz, longitude: location.lng, dayStart });
  }, [natal, activeProfile, now, location.tz, location.lng, dayStart]);

  const dateKey = model ? `${model.date.year}-${String(model.date.month).padStart(2, "0")}-${String(model.date.day).padStart(2, "0")}` : null;

  if (status === "error") return <p className="mx-auto max-w-4xl text-sm text-ink-soft">Storage could not be opened: {error}</p>;
  if (!model || !overview || !natal || !activeProfile) return <TodaySkeleton />;

  const zone = location.tz;
  const practitioner = mode === "practitioner";
  const gregorian = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(Date.UTC(model.date.year, model.date.month - 1, model.date.day));

  // What is saved must match what was shown: Advisor's answer is about the fixed or best window, Practitioner's about the selected hour.
  const times = model.hours.map((h, index) => ({ index, range: formatRange(h.window.startEpochMs, h.window.endEpochMs, zone) })).slice(model.currentIndex);
  // Timing advice never applies to medical care that is already arranged.
  const fixedIndex = fixedAt === null || intent === "medical" ? null
    : times.find(({ index }) => fixedAt >= model.hours[index]!.window.startEpochMs && fixedAt < model.hours[index]!.window.endEpochMs)?.index ?? null;
  const fix = (index: number | null) => { setFixedAt(index === null ? null : model.hours[index]!.window.midEpochMs); setSelected(index ?? undefined); };
  const answer = dayAnswer(model, natal, intent, zone, fixedIndex);
  const answered = answeredHour(model, intent, fixedIndex);
  const shown = practitioner ? { index: model.selectedIndex, state: model.resolution.state } : answered;
  const hour = model.hours[shown.index]!;
  const saveKey = `${activeProfile.id}-${mode}-${dateKey}-${hour.window.startEpochMs}-${intent}${!practitioner && fixedIndex !== null ? "-fixed" : ""}`;
  const savedEntry = saved?.key === saveKey ? saved : null;
  const reading = draft?.profileId === activeProfile.id ? draft.text : "";
  const notes = practitioner ? reading.trim() || null : null;
  const save = async () => {
    if (savedEntry) {
      await write((db) => updateEntryNotes(db, savedEntry.id, notes, dateKey));
      setSaved({ ...savedEntry, notes });
      return;
    }
    const e = await write((db) => createEntry(db, {
      profileId: activeProfile.id, kind: "today_banner", intent, question: null,
      eventAtUtc: new Date(hour.window.midEpochMs).toISOString(),
      location: { city: location.label ?? undefined, lat: location.lat ?? undefined, lng: location.lng ?? undefined, tz: zone },
      chartInputs: { date: model.date, selectedIndex: shown.index, intent, isFixedDeadline: !practitioner && fixedIndex !== null, zone, longitude: location.lng, config: activeProfile.schoolConfig, dayStart },
      chartSnapshot: { banner: { state: shown.state }, ...(!practitioner && { headline: answer.headline }), signals: { ...model.signals, qimen: hour.qimen.signal }, officer: model.almanac.officer, hour: hour.window, matterPalace: hour.qimen.matterPalace, direction: hour.direction },
      bannerState: shown.state, engineVersion: ENGINE_VERSION, notes, reviewDate: dateKey,
    }));
    setSaved({ key: saveKey, id: e.id, notes });
  };
  const upToDate = savedEntry !== null && savedEntry.notes === notes;

  const actions = (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="secondary" disabled={upToDate} onClick={() => void save()}>
        {upToDate ? "Saved to journal" : savedEntry ? "Update journal entry" : "Save to journal"}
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
            excluded_palaces: model.almanac.excludedPalaces, signals: model.signals, banner_state: model.resolution.state,
            transit: model.transit,
            best_window: model.best && { strength: model.best.strength, outside_daytime: model.best.outside, start_utc: new Date(model.hours[model.best.index]!.window.startEpochMs).toISOString(), end_utc: new Date(model.hours[model.best.index]!.window.endEpochMs).toISOString() },
            selected_hour: { branch: model.selected.window.branch, start_utc: new Date(model.selected.window.startEpochMs).toISOString(), end_utc: new Date(model.selected.window.endEpochMs).toISOString(), huang_dao: model.selected.huangDao, qimen: model.selected.qimen, direction: model.selected.direction },
          },
          qimen: { ju: model.chart.ju, plate: model.chart.plate },
        }}
      />
    </div>
  );
  const topics = (
    <details>
      <summary className="cursor-pointer text-sm font-medium">Compare all topics today</summary>
      <div className="mt-4"><TopicOverview overview={overview} bazi={model.signals.bazi} intent={intent} onSelect={setIntent} profileName={activeProfile.name} zone={zone} /></div>
    </details>
  );

  return (
    <div className={`mx-auto space-y-8 ${practitioner ? "max-w-6xl" : "max-w-3xl"}`}>
      <PageHeader
        hanzi="今日"
        english="Today"
        subtitle={
          <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1.5">
            <span className="whitespace-nowrap">{gregorian}</span>
            <Zh className="text-ink">{model.almanac.lunarLabel}</Zh>
            {practitioner && <>
              <Zh className="text-ink">{model.almanac.solarTerm}</Zh>
              <span title="True Solar Time offset from the clock at your current location" className="whitespace-nowrap rounded-full border border-hairline px-2 py-0.5 text-xs">
                <Zh>真太阳时</Zh> {model.chart.tstOffsetMinutes !== 0 ? formatOffsetBadge(model.chart.tstOffsetMinutes) : "off"}
              </span>
            </>}
            {!locationIsSet && <Link href="/settings/" className="text-xs underline underline-offset-2">Set your location</Link>}
          </span>
        }
      />

      <TopicSelect intent={intent} onSelect={setIntent} label={practitioner ? "Matter" : "What is today for?"} />

      {practitioner ? <>
        <Scrubber hours={model.hours} zone={zone} currentIndex={model.currentIndex} selectedIndex={model.selectedIndex} best={model.best} onSelect={setSelected} />
        <PractitionerToday key={activeProfile.id} model={model} natal={natal} intent={intent} config={activeProfile.schoolConfig} zone={zone} epochMs={now!} onHour={setSelected}
          taboos={dayTaboos(model.date.year, model.date.month, model.date.day)}>
          <section id="answer" aria-labelledby="app-reading" className="scroll-mt-20">
            <h2 id="app-reading" className="mb-3 flex items-baseline gap-2"><Zh serif className="text-xl">参考断语</Zh><span className="text-sm text-ink-soft">The app&rsquo;s reading, from the counted factors</span></h2>
            <TodayBanner state={model.resolution.state} tokens={bannerTokens(model, natal, intent, activeProfile.schoolConfig, zone)} />
            {intent === "medical" && <p className="mt-2 text-xs text-ink-soft">Consult a qualified medical professional; use timing only for scheduling you would do anyway.</p>}
          </section>
          <section aria-labelledby="own-reading" className="space-y-3">
            <h2 id="own-reading"><label htmlFor="own-reading-text" className="flex items-baseline gap-2"><Zh serif className="text-xl">自断</Zh><span className="text-sm text-ink-soft">Your reading, saved as the entry&rsquo;s notes</span></label></h2>
            <textarea id="own-reading-text" rows={4} className={inputClass} value={reading} onChange={(e) => setDraft({ profileId: activeProfile.id, text: e.target.value })}
              placeholder="What you weigh differently, and what you expect to happen" />
            {actions}
          </section>
        </PractitionerToday>
        {topics}
      </> : <>
        <AnswerCard answer={answer} intent={intent} direction={answer.time ? hour.direction : null} times={times} onFix={fix} />
        <Scrubber plain hours={model.hours} zone={zone} currentIndex={model.currentIndex} selectedIndex={model.selectedIndex} best={model.best} onSelect={setSelected} />
        {actions}
        <div className="space-y-5 border-t border-hairline pt-6">
          <details>
            <summary className="cursor-pointer text-sm font-medium">See the full basis</summary>
            <div className="mt-4"><DayBasis model={model} natal={natal} intent={intent} zone={zone} /></div>
          </details>
          {topics}
          <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <Link href="/bazi/forecast/" className="underline underline-offset-2">See your year</Link>
            <Link href="/learn/daily-guide/#answer" className="underline underline-offset-2">How is this decided?</Link>
          </p>
        </div>
      </>}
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
