"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createEntry, updateEntryNotes } from "@/db/repo";
import { optimalDirection } from "@/engine/direction";
import { PALACE_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEM_INFO, type PalaceNumber } from "@/engine/glossary";
import { INTENTS, INTENT_INFO, type Intent } from "@/engine/intents";
import { analyseIntent, castQimen, dayStemPalace } from "@/engine/qimenEngine";
import { instantToWall, wallToInstant } from "@/engine/solarTime";
import { dayAlmanac } from "@/engine/tongShuEngine";
import { ENGINE_VERSION } from "@/engine/version";
import { DIRECTION_NAME, FORMATION_LABEL, formatOffsetBadge } from "@/lib/format";
import { qimenAnswer } from "@/lib/qimenAnswer";
import { PALACE_LAYOUT } from "@/lib/palaceDetail";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { EVIDENCE_GROUPS, qimenEvidence } from "@/lib/todayEvidence";
import { useData } from "../DataProvider";
import { usePreferences } from "../PreferencesProvider";
import { ChartSettings } from "../settings/ChartSettings";
import { Button, Field, inputClass, Segmented } from "../ui/form";
import { PageHeader } from "../ui/PageHeader";
import { Term } from "../ui/Term";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";
import { CopyForAI } from "../CopyForAI";
import { AdvisorQimenPlate } from "./AdvisorQimenPlate";
import { BirthChartAnalysis } from "./BirthChartAnalysis";
import { BirthChartInterpretation } from "./BirthChartInterpretation";
import { BottomSheet, keepInView } from "../ui/BottomSheet";
import { BarAction, ContextBar } from "../ui/ContextBar";
import { HourSearch } from "./HourSearch";
import { MiniPlate } from "./MiniPlate";
import { EvidenceTable } from "../today/EvidenceTable";
import { PalacePanel } from "./PalacePanel";
import { QimenAnswerCard } from "./QimenAnswerCard";
import { QimenMingPan } from "./QimenMingPan";
import { QimenYearView } from "./QimenYearView";

const QIMEN_GROUP = EVIDENCE_GROUPS.filter((g) => g.id === "qimen");

const toLocalInput = (epochMs: number, zone: string) => {
  const w = instantToWall(epochMs, zone);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${w.year}-${p(w.month)}-${p(w.day)}T${p(w.hour)}:${p(w.minute)}`;
};
const momentLabel = (epochMs: number, zone: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone }).format(epochMs);
const fromLocalInput = (v: string, zone: string): number | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(v);
  if (!m) return null;
  try {
    return wallToInstant({ year: +m[1]!, month: +m[2]!, day: +m[3]!, hour: +m[4]!, minute: +m[5]!, second: 0 }, zone).epochMs;
  } catch { return null; }
};

export function QimenView() {
  const { status, activeProfile, location, locationIsSet, write } = useData();
  const { mode } = usePreferences();
  const [intent, setIntent] = useState<Intent>("general");
  const [chartSource, setChartSource] = useState<"birth" | "moment" | "year">("moment");
  const [question, setQuestion] = useState("");
  const [when, setWhen] = useState<string>("");
  const [saved, setSaved] = useState<{ id: string; notes: string | null; reviewDate: string } | null>(null);
  const [reading, setReading] = useState("");
  /** The palace whose detail is open, and the evidence behind a selection. Practitioner only. */
  const [palace, setPalace] = useState<PalaceNumber | null>(null);
  const [rowId, setRowId] = useState<string | null>(null);
  const [reviewDate, setReviewDate] = useState("");
  const [currentEpochMs, setCurrentEpochMs] = useState<number | null>(null);

  /** A new chart is a new entry, with its own reading. */
  const resetSaved = () => { if (saved) setReading(""); setSaved(null); setRowId(null); setPalace(null); };
  /** Below the side-by-side width, detail opens where the tap was instead of in the sidebar (UI_UX §0.8). */
  const stacked = !useMediaQuery("(min-width: 1400px)"), phone = !useMediaQuery("(min-width: 768px)");
  const [fullPlate, setFullPlate] = useState(false);
  const plateRef = useRef<HTMLDivElement>(null), formRef = useRef<HTMLDivElement>(null);
  const closePalace = useCallback(() => setPalace(null), []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock is read only on the client
    setWhen(toLocalInput(Date.now(), location.tz));
  }, [location.tz]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock is read only on the client
    setCurrentEpochMs(Date.now());
    const timer = window.setInterval(() => setCurrentEpochMs(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const birthAvailable = Boolean(activeProfile?.birthTime);
  const yearly = chartSource === "year";
  const useBirth = chartSource === "birth" && birthAvailable;
  const chartZone = useBirth ? activeProfile!.birthTz : location.tz;
  const chartLongitude = useBirth ? activeProfile!.birthLng : location.lng;
  const epochMs = useBirth
    ? fromLocalInput(`${activeProfile!.birthDate}T${activeProfile!.birthTime}`, chartZone)
    : when ? fromLocalInput(when, location.tz) : null;
  const result = useMemo(() => {
    if (!activeProfile || epochMs === null || yearly) return null;
    const chart = castQimen({ epochMs, zone: chartZone, longitude: chartLongitude, config: activeProfile.schoolConfig, chart: useBirth ? "birth" : "moment" });
    if (useBirth) return { chart, analysis: null, direction: null };
    const analysis = analyseIntent(chart.plate, intent, chart.pillars.day.index);
    const w = instantToWall(epochMs, chartZone);
    const almanac = dayAlmanac({ year: w.year, month: w.month, day: w.day }, chartZone, activeProfile.schoolConfig);
    return { chart, analysis, direction: optimalDirection(chart.plate, analysis, almanac.excludedPalaces) };
  }, [activeProfile, epochMs, chartZone, chartLongitude, intent, useBirth, yearly]);

  if (status !== "ready") return null;
  if (!activeProfile) return <p className="text-sm text-ink-soft">Create a profile first: <Link href="/welcome/" className="underline">get started</Link>.</p>;

  const practitioner = mode === "practitioner";
  // Advisor has no reading field, so an update there must keep what is already saved.
  const notes = practitioner ? reading.trim() || null : saved?.notes ?? null;
  const save = async () => {
    if (!result?.analysis || epochMs === null) return;
    if (saved) {
      await write((db) => updateEntryNotes(db, saved.id, notes, reviewDate || null));
      setSaved({ ...saved, notes, reviewDate });
      return;
    }
    const e = await write((db) => createEntry(db, {
      profileId: activeProfile.id, kind: "qimen", intent, question: question.trim() || null,
      eventAtUtc: new Date(epochMs).toISOString(),
      location: useBirth
        ? { city: activeProfile.birthCity ?? undefined, lat: activeProfile.birthLat ?? undefined, lng: activeProfile.birthLng ?? undefined, tz: chartZone }
        : { city: location.label ?? undefined, lat: location.lat ?? undefined, lng: location.lng ?? undefined, tz: chartZone },
      chartInputs: { epochMs, zone: chartZone, longitude: chartLongitude, config: activeProfile.schoolConfig, intent, source: useBirth ? "birth" : "moment" },
      chartSnapshot: { ju: result.chart.ju, pillars: result.chart.pillars, plate: result.chart.plate, analysis: result.analysis, direction: result.direction, ...(!practitioner && { headline: qimenAnswer(result.analysis, result.chart.pillars.hour.stem).headline }) },
      bannerState: null, engineVersion: ENGINE_VERSION, notes, reviewDate: reviewDate || null,
    }));
    setSaved({ id: e.id, notes, reviewDate });
  };

  const r = result;
  const ju = r?.chart.ju;
  const birthPosition = useBirth && r ? dayStemPalace(r.chart.plate, r.chart.pillars.day.index) : null;
  const source = useBirth ? "birth" : "moment";
  const evidence = r?.analysis ? qimenEvidence(r.chart.plate, r.analysis, r.chart.pillars.hour.stem, "reading") : [];
  const row = evidence.find((x) => x.id === rowId);
  const shownPalace = palace ?? birthPosition?.palace ?? r?.analysis?.matterPalace ?? 5;
  const pickRow = (id: string) => { const next = evidence.find((x) => x.id === id); setRowId(id === rowId ? null : id); if (stacked) setPalace(null); else if (id !== rowId && next?.palaces.length) setPalace(next.palaces[0]!); };
  const openPalace = (p: PalaceNumber) => {
    setPalace(stacked && p === palace ? null : p); setRowId(null);
    if (stacked) keepInView(plateRef.current?.querySelector(`[data-palace="${p}"]`));
  };
  const lit = new Set(row ? row.palaces : stacked ? (palace ? [palace] : []) : [shownPalace]);
  const stepPalace = (by: number) => openPalace(PALACE_LAYOUT[(PALACE_LAYOUT.indexOf(shownPalace) + by + 9) % 9]!);
  /** Steps one double hour. The open palace stays open, so the two moments can be compared. */
  const stepHour = (by: number) => {
    if (epochMs === null) return;
    const open = palace;
    setWhen(toLocalInput(epochMs + by * 7_200_000, location.tz)); resetSaved(); setPalace(open);
  };
  /** Loads an hour from the search with the matching palace open. */
  const loadHour = (at: number, p: PalaceNumber) => {
    setWhen(toLocalInput(at, location.tz)); resetSaved(); setPalace(p);
    // Wait for the new chart, then bring it into view: the results sit above it.
    requestAnimationFrame(() => plateRef.current?.scrollIntoView({ block: "start" }));
  };
  const verdict = !useBirth && r?.analysis ? (
    <div className="space-y-6 text-sm">
      <div className={`rounded-[var(--radius-card)] p-4 ${r.analysis.signal === "green" ? "st-green" : "st-red"}`}>
        <p className="font-medium">{r.analysis.signal === "green" ? "Favourable" : "Unfavourable"} for {INTENT_INFO[intent].label.toLowerCase()}</p>
        <p className="mt-1 opacity-90">
          {r.analysis.signal === "green"
            ? "An auspicious door sits in your matter palace with no void, oppression or punishment."
            : `Because: ${r.analysis.reasons.map((x) => x === "not_san_ji_men" ? "the door is not one of the three lucky doors" : x === "no_door" ? "there is no door" : FORMATION_LABEL[x].english.toLowerCase()).join(", ")}.`}
        </p>
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt className="text-ink-soft">Matter <Zh>用神</Zh></dt>
        <dd>
          {PALACE_INFO[r.analysis.matterPalace].direction} · <Zh>{PALACE_INFO[r.analysis.matterPalace].hanzi}</Zh>{r.analysis.matterPalace}
          {r.chart.plate.palaces[r.analysis.matterPalace].door && <> · <Term id={r.chart.plate.palaces[r.analysis.matterPalace].door!} /></>}
        </dd>
        <dt className="text-ink-soft">You <Zh>日干</Zh></dt>
        <dd>{PALACE_INFO[r.analysis.selfPalace].direction} · <Zh>{PALACE_INFO[r.analysis.selfPalace].hanzi}</Zh>{r.analysis.selfPalace} · day stem <Zh>{STEM_INFO[r.chart.pillars.day.stem].hanzi}</Zh></dd>
        <dt className="text-ink-soft">Direction <Zh>方位</Zh></dt>
        <dd>{r.direction ? <>Face {DIRECTION_NAME[PALACE_INFO[r.direction.facing].direction]} <Zh>{PALACE_INFO[r.direction.facing].directionHanzi}</Zh></> : "None favourable"}</dd>
      </dl>
    </div>
  ) : null;
  const plateBlock = r && (
    <div className="space-y-3">
      <AdvisorQimenPlate plate={r.chart.plate} selfPalace={useBirth ? birthPosition?.palace : r.analysis?.selfPalace} matterPalace={useBirth ? undefined : r.analysis?.matterPalace} />
      <p className="text-xs text-ink-soft"><Zh>空</Zh> void · <Zh>马</Zh> Travelling Horse. <Link href="/learn/qimen/#reading" className="underline underline-offset-2">How to read a plate</Link></p>
    </div>
  );
  const cast = r?.analysis && ju ? (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs text-ink-soft">
              <dt>Pillars</dt><dd><Zh className="text-ink">{[r.chart.pillars.year, r.chart.pillars.month, r.chart.pillars.day, r.chart.pillars.hour].map((p) => p.hanzi).join(" ")}</Zh></dd>
              <dt>Ju</dt>
              <dd>
                <Zh className="text-ink">{ju.dun === "yang" ? "阳遁" : "阴遁"}{"一二三四五六七八九"[ju.ju - 1]}局</Zh> · <Zh>{ju.termName}</Zh>
                {ju.labelName !== ju.termName && <> (uses <Zh>{ju.labelName}</Zh>)</>} · <Zh>{{ upper: "上元", middle: "中元", lower: "下元" }[ju.yuan]}</Zh>
                {ju.isIntercalary && <> · <Zh>闰</Zh></>}
                {ju.zhiRunOffsetDays !== null && <> · <Zh>{ju.zhiRunOffsetDays < 0 ? "超神" : ju.zhiRunOffsetDays > 0 ? "接气" : "正授"}</Zh> {Math.abs(ju.zhiRunOffsetDays)}d</>}
              </dd>
              <dt>Lead</dt>
              <dd>
                <Zh className="text-ink">{r.chart.plate.xunShou.hanzi}</Zh> hides <Zh className="text-ink">{STEM_INFO[r.chart.plate.xunShou.hiddenYi].hanzi}</Zh> ·
                {" "}<Zh className="text-ink">值符{QIMEN_STAR_INFO[r.chart.plate.zhiFuStar].hanzi}</Zh> → {r.chart.plate.zhiFuPalace} ·
                {" "}<Zh className="text-ink">值使{QIMEN_DOOR_INFO[r.chart.plate.zhiShiDoor].hanzi}</Zh> → {r.chart.plate.zhiShiPalace}
              </dd>
              <dt>Formations</dt>
              <dd>{r.analysis.formations.length ? r.analysis.formations.map((f) => <span key={f} className="mr-2"><Bilingual hanzi={FORMATION_LABEL[f].hanzi} english={FORMATION_LABEL[f].english} /></span>) : "None in the matter palace"}</dd>
              <dt>TST</dt><dd>{activeProfile.schoolConfig.use_true_solar_time && chartLongitude !== null ? `on · ${formatOffsetBadge(r.chart.tstOffsetMinutes)}` : "off"}</dd>
            </dl>
  ) : null;
  const upToDate = saved !== null && saved.notes === notes && saved.reviewDate === reviewDate;
  const actions = r?.analysis ? (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Review on" hanzi="复盘日" htmlFor="q-review">
          <input id="q-review" type="date" className={inputClass} value={reviewDate} onChange={(e) => setReviewDate(e.target.value)} />
        </Field>
        <Button onClick={() => void save()} disabled={upToDate}>{upToDate ? "Saved to journal" : saved ? "Update journal entry" : "Save to journal"}</Button>
        <CopyForAI screen="qimen" intent={intent} question={question} payload={{ qimen: { chart: r.chart, analysis: r.analysis, direction: r.direction } }} />
      </div>
      {upToDate && <p className="text-xs text-ink-soft">Saved. Log how it turned out in the <Link href="/journal/" className="underline">journal</Link>.</p>}
    </div>
  ) : null;
  return (
    <div className={`mx-auto ${practitioner ? "max-w-7xl" : "max-w-3xl"}`}>
      <PageHeader hanzi="奇门" english="Qimen Dunjia" subtitle={<>
        <span>Explore your birth chart, cast a chart for a moment, or see the year&rsquo;s chart.</span>
        <ChartSettings page="qimen" profile={activeProfile}
          solarApplied={!yearly && activeProfile.schoolConfig.use_true_solar_time && chartLongitude !== null}
          solarOffsetMinutes={r?.chart.tstOffsetMinutes}
          solarUnavailableReason={yearly ? "A yearly chart does not use the clock" : activeProfile.schoolConfig.use_true_solar_time && chartLongitude === null ? useBirth ? "birth longitude is unknown" : "current location has no longitude" : undefined}
          onSettingsChange={() => resetSaved()} />
      </>} />

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Chart source">
        <Button variant={useBirth ? "primary" : "secondary"} onClick={() => { setChartSource("birth"); resetSaved(); }} disabled={!birthAvailable}>命盘 · Birth chart</Button>
        <Button variant={chartSource === "moment" ? "primary" : "secondary"} onClick={() => { setChartSource("moment"); resetSaved(); }}>时盘 · Moment chart</Button>
        <Button variant={yearly ? "primary" : "secondary"} onClick={() => { setChartSource("year"); resetSaved(); }}>年盘 · Yearly chart</Button>
        {!birthAvailable && <p className="self-center text-xs text-ink-soft">Add a birth time in your profile to cast a birth chart.</p>}
      </div>

      {yearly && currentEpochMs !== null && <QimenYearView profile={activeProfile} nowMs={currentEpochMs} zone={location.tz} practitioner={practitioner} />}

      {!yearly && <div ref={formRef} className="scroll-mt-20 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5">
        {useBirth ? <div className="text-sm text-ink-soft">Hour chart cast at {activeProfile.name}&rsquo;s birth time · {activeProfile.birthDate} {activeProfile.birthTime} · {activeProfile.birthTz}</div> : <div className="space-y-6">
          <div className="grid gap-x-6 gap-y-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end md:gap-y-1.5">
            <Field label="What is it about?" hanzi="所问" htmlFor="q-intent">
              <select id="q-intent" className={inputClass} value={intent} onChange={(e) => { setIntent(e.target.value as Intent); resetSaved(); }}>
                {INTENTS.map((i) => <option key={i} value={i}>{INTENT_INFO[i].label} · {INTENT_INFO[i].hanzi}</option>)}
              </select>
            </Field>
            <Field label="Moment" hanzi="起局时间" htmlFor="q-when">
              <input id="q-when" type="datetime-local" className={inputClass} value={when} onChange={(e) => { setWhen(e.target.value); resetSaved(); }} />
            </Field>
            <Button variant="secondary" onClick={() => { setWhen(toLocalInput(Date.now(), location.tz)); resetSaved(); }}>Now</Button>
            <p className="text-xs text-ink-soft md:col-start-2">{location.tz}{locationIsSet ? ` · ${location.label}` : ""}</p>
          </div>
          <Field label="Your question (optional)" hanzi="问事" htmlFor="q-question">
            <input id="q-question" className={inputClass} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="e.g. Should I accept the offer from…" />
          </Field>
        </div>}
      </div>}

      {practitioner && !useBirth && !yearly && <HourSearch key={JSON.stringify([activeProfile.schoolConfig, location.tz, location.lng])} config={activeProfile.schoolConfig} onPick={loadHour} />}

      {r && ju && practitioner && (
        <div className="mt-8 space-y-8">
          {!useBirth && epochMs !== null && (
            <ContextBar label="Chart being read" unit="double hour" onPrevious={() => stepHour(-1)} onNext={() => stepHour(1)}
              actions={<BarAction onClick={() => formRef.current?.scrollIntoView({ block: "start" })}>Change</BarAction>}>
              <Zh className="font-medium">{INTENT_INFO[intent].hanzi}</Zh><span className="sr-only"> {INTENT_INFO[intent].label}</span> · <span className="tabular-nums">{momentLabel(epochMs, chartZone)}</span> · <Zh>{r.chart.pillars.hour.hanzi}</Zh>
            </ContextBar>
          )}
          <div className="grid gap-6 min-[1400px]:grid-cols-[minmax(0,1fr)_24rem] min-[1400px]:items-start">
            <div ref={plateRef} className="min-w-0 scroll-mt-28 space-y-3">
              {phone && <Segmented<"main" | "full"> name="Plate" value={fullPlate ? "full" : "main"} onChange={(v) => setFullPlate(v === "full")} options={[{ value: "main", label: "Main symbols" }, { value: "full", label: "Full plate" }]} />}
              {phone && !fullPlate ? <>
                <p className="text-sm">
                  <Zh>{[r.chart.pillars.year, r.chart.pillars.month, r.chart.pillars.day, r.chart.pillars.hour].map((p) => p.hanzi).join(" ")}</Zh><br />
                  <Zh>{ju.dun === "yang" ? "阳遁" : "阴遁"}{"一二三四五六七八九"[ju.ju - 1]}局 · {ju.termName} · 值符{QIMEN_STAR_INFO[r.chart.plate.zhiFuStar].hanzi} · 值使{QIMEN_DOOR_INFO[r.chart.plate.zhiShiDoor].hanzi}</Zh>
                </p>
                <AdvisorQimenPlate plate={r.chart.plate} selfPalace={birthPosition?.palace ?? r.analysis?.selfPalace} matterPalace={r.analysis?.matterPalace} secondaryPalaces={r.analysis?.secondaryPalaces} highlighted={lit} onPick={openPalace} />
              </> : <QimenMingPan chart={r.chart} source={source} title={useBirth ? "奇门命盘 · Birth chart" : "奇门时盘 · Moment chart"} currentEpochMs={currentEpochMs} analysis={r.analysis}
                highlighted={lit} picked={stacked ? palace : shownPalace} onPick={openPalace} />}
              <p className="text-xs text-ink-soft">
                Select a palace for its details. {r.analysis && <><Zh>用神</Zh> the matter · <Zh>次用神</Zh> secondary symbols · <Zh>日干</Zh> you. </>}
                {useBirth && <>Age ranges start at the birth-year branch and move clockwise in ten-year steps; <span className="text-[var(--cinnabar)]">★</span> marks the current range (nominal age). </>}
                <Link href="/learn/qimen/#reading" className="underline underline-offset-2">How to read a plate</Link> · <Link href="/learn/qimen-extras/#overview" className="underline underline-offset-2">What the extra marks mean</Link>
              </p>
            </div>
            <div className="space-y-8">
              {!stacked && <PalacePanel chart={r.chart} palace={shownPalace} source={source} evidence={evidence.filter((x) => x.palaces.includes(shownPalace))} />}
              {r.analysis && (
                <section aria-labelledby="evidence-h">
                  <h2 id="evidence-h" className="flex items-baseline gap-2"><Zh serif className="text-xl">参断</Zh><span className="text-sm text-ink-soft">Evidence</span></h2>
                  <p className="mb-3 mt-1 text-xs text-ink-soft">+ helps, − hinders, · noted. Select a factor to {stacked ? "see where it sits" : "mark its palaces"}.</p>
                  <EvidenceTable groups={QIMEN_GROUP} rows={evidence} selected={rowId} onSelect={pickRow} renderDetail={stacked ? (x) => <MiniPlate plate={r.chart.plate} lit={x.palaces} onPick={setPalace} /> : undefined} />
                </section>
              )}
            </div>
          </div>
          {r.analysis && <>
            <section aria-labelledby="app-reading">
              <h2 id="app-reading" className="mb-3 flex items-baseline gap-2"><Zh serif className="text-xl">参考断语</Zh><span className="text-sm text-ink-soft">The app&rsquo;s reading, from the counted factors</span></h2>
              {verdict}
            </section>
            <section aria-labelledby="own-reading" className="space-y-3">
              <h2 id="own-reading"><label htmlFor="q-reading" className="flex items-baseline gap-2"><Zh serif className="text-xl">自断</Zh><span className="text-sm text-ink-soft">Your reading, saved as the entry&rsquo;s notes</span></label></h2>
              <textarea id="q-reading" rows={4} className={inputClass} value={reading} onChange={(e) => setReading(e.target.value)} placeholder="What you weigh differently, and what you expect to happen" />
            </section>
            {actions}
            <details className="border-t border-hairline pt-4"><summary className="cursor-pointer text-sm font-medium">How this chart was cast</summary><div className="mt-3">{cast}</div></details>
          </>}
          {stacked && palace && (
            <BottomSheet label={`Palace ${palace}`} itemName="palace" onPrevious={() => stepPalace(-1)} onNext={() => stepPalace(1)} onClose={closePalace}>
              <PalacePanel bare chart={r.chart} palace={palace} source={source} evidence={evidence.filter((x) => x.palaces.includes(palace))} />
            </BottomSheet>
          )}
        </div>
      )}

      {r && ju && !practitioner && (
        <div className="mt-8 space-y-8">
          {r.analysis && <>
            <QimenAnswerCard analysis={r.analysis} hourStem={r.chart.pillars.hour.stem} direction={r.direction} question={question} />
            {actions}
          </>}
          {useBirth ? <>
            {plateBlock}
            <BirthChartInterpretation chart={r.chart} currentEpochMs={currentEpochMs} />
            {birthPosition && <BirthChartAnalysis chart={r.chart} position={birthPosition} />}
          </> : (
            <details className="border-t border-hairline pt-6">
              <summary className="cursor-pointer text-sm font-medium">See the plate and how it was read</summary>
              <div className="mt-5 space-y-6">{plateBlock}{verdict}{cast}</div>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
