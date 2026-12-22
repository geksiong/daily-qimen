"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createEntry } from "@/db/repo";
import { optimalDirection } from "@/engine/direction";
import { PALACE_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEM_INFO } from "@/engine/glossary";
import { INTENTS, INTENT_INFO, type Intent } from "@/engine/intents";
import { analyseIntent, castQimen, dayStemPalace, type ZhuKe } from "@/engine/qimenEngine";
import { formatOffsetBadge, instantToWall, wallToInstant } from "@/engine/solarTime";
import { dayAlmanac } from "@/engine/tongShuEngine";
import { ENGINE_VERSION } from "@/engine/version";
import { DIRECTION_NAME, FORMATION_LABEL } from "@/lib/format";
import { useData } from "../DataProvider";
import { usePreferences } from "../PreferencesProvider";
import { ChartSettings } from "../settings/ChartSettings";
import { Button, Field, inputClass } from "../ui/form";
import { PageHeader } from "../ui/PageHeader";
import { Technical } from "../ui/Technical";
import { Term } from "../ui/Term";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";
import { CopyForAI } from "../CopyForAI";
import { AdvisorQimenPlate } from "./AdvisorQimenPlate";
import { BirthChartAnalysis } from "./BirthChartAnalysis";
import { BirthChartInterpretation } from "./BirthChartInterpretation";
import { QimenMingPan } from "./QimenMingPan";

const ZHU_KE: Record<ZhuKe, string> = {
  host_advantage: "Host advantage: the waiting side (主) controls the acting side. Let others move first.",
  guest_advantage: "Guest advantage: the acting side (客) controls the waiting side. Take the initiative.",
  host_supports_guest: "The host feeds the guest: conditions favour whoever acts, at some cost to the side that waits.",
  guest_supports_host: "The guest feeds the host: approaches made to you are likely to bring benefit.",
  balanced: "Host and guest are evenly matched (same element).",
};

const toLocalInput = (epochMs: number, zone: string) => {
  const w = instantToWall(epochMs, zone);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${w.year}-${p(w.month)}-${p(w.day)}T${p(w.hour)}:${p(w.minute)}`;
};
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
  const [chartSource, setChartSource] = useState<"birth" | "moment">("moment");
  const [question, setQuestion] = useState("");
  const [when, setWhen] = useState<string>("");
  const [savedId, setSavedId] = useState<string | null>(null);
  const [reviewDate, setReviewDate] = useState("");
  const [currentEpochMs, setCurrentEpochMs] = useState<number | null>(null);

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
  const useBirth = chartSource === "birth" && birthAvailable;
  const chartZone = useBirth ? activeProfile!.birthTz : location.tz;
  const chartLongitude = useBirth ? activeProfile!.birthLng : location.lng;
  const epochMs = useBirth
    ? fromLocalInput(`${activeProfile!.birthDate}T${activeProfile!.birthTime}`, chartZone)
    : when ? fromLocalInput(when, location.tz) : null;
  const result = useMemo(() => {
    if (!activeProfile || epochMs === null) return null;
    const chart = castQimen({ epochMs, zone: chartZone, longitude: chartLongitude, config: activeProfile.schoolConfig });
    if (useBirth) return { chart, analysis: null, direction: null };
    const analysis = analyseIntent(chart.plate, intent, chart.pillars.day.index);
    const w = instantToWall(epochMs, chartZone);
    const almanac = dayAlmanac({ year: w.year, month: w.month, day: w.day }, chartZone, activeProfile.schoolConfig);
    return { chart, analysis, direction: optimalDirection(chart.plate, analysis, almanac.excludedPalaces) };
  }, [activeProfile, epochMs, chartZone, chartLongitude, intent, useBirth]);

  if (status !== "ready") return null;
  if (!activeProfile) return <p className="text-sm text-ink-soft">Create a profile first: <Link href="/welcome/" className="underline">get started</Link>.</p>;

  const save = async () => {
    if (!result?.analysis || epochMs === null) return;
    const e = await write((db) => createEntry(db, {
      profileId: activeProfile.id, kind: "qimen", intent, question: question.trim() || null,
      eventAtUtc: new Date(epochMs).toISOString(),
      location: useBirth
        ? { city: activeProfile.birthCity ?? undefined, lat: activeProfile.birthLat ?? undefined, lng: activeProfile.birthLng ?? undefined, tz: chartZone }
        : { city: location.label ?? undefined, lat: location.lat ?? undefined, lng: location.lng ?? undefined, tz: chartZone },
      chartInputs: { epochMs, zone: chartZone, longitude: chartLongitude, config: activeProfile.schoolConfig, intent, source: useBirth ? "birth" : "moment" },
      chartSnapshot: { ju: result.chart.ju, pillars: result.chart.pillars, plate: result.chart.plate, analysis: result.analysis, direction: result.direction },
      bannerState: null, engineVersion: ENGINE_VERSION, notes: null, reviewDate: reviewDate || null,
    }));
    setSavedId(e.id);
  };

  const r = result;
  const ju = r?.chart.ju;
  const birthPosition = useBirth && r ? dayStemPalace(r.chart.plate, r.chart.pillars.day.index) : null;
  // Advisor reads the answer before the plate; Practitioner reads the plate first.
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
        <dt className="text-ink-soft">Host / guest <Zh>主客</Zh></dt>
        <dd>{ZHU_KE[r.analysis.zhuKe]}</dd>
        <dt className="text-ink-soft">Direction <Zh>方位</Zh></dt>
        <dd>{r.direction ? <>Face {DIRECTION_NAME[PALACE_INFO[r.direction.facing].direction]} <Zh>{PALACE_INFO[r.direction.facing].directionHanzi}</Zh></> : "None favourable"}</dd>
      </dl>
    </div>
  ) : null;
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader hanzi="奇门" english="Qimen Dunjia" subtitle={<>
        <span>Explore your birth chart or cast a chart for a moment.</span>
        <ChartSettings page="qimen" profile={activeProfile}
          solarApplied={activeProfile.schoolConfig.use_true_solar_time && chartLongitude !== null}
          solarOffsetMinutes={r?.chart.tstOffsetMinutes}
          solarUnavailableReason={activeProfile.schoolConfig.use_true_solar_time && chartLongitude === null ? useBirth ? "birth longitude is unknown" : "current location has no longitude" : undefined}
          onSettingsChange={() => setSavedId(null)} />
      </>} />

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Chart source">
        <Button variant={useBirth ? "primary" : "secondary"} onClick={() => { setChartSource("birth"); setSavedId(null); }} disabled={!birthAvailable}>命盘 · Birth chart</Button>
        <Button variant={!useBirth ? "primary" : "secondary"} onClick={() => { setChartSource("moment"); setSavedId(null); }}>时盘 · Moment chart</Button>
        {!birthAvailable && <p className="self-center text-xs text-ink-soft">Add a birth time in your profile to cast a birth chart.</p>}
      </div>

      <div className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5">
        {useBirth ? <div className="text-sm text-ink-soft">Hour chart cast at {activeProfile.name}&rsquo;s birth time · {activeProfile.birthDate} {activeProfile.birthTime} · {activeProfile.birthTz}</div> : <div className="space-y-6">
          <div className="grid gap-x-6 gap-y-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end md:gap-y-1.5">
            <Field label="What is it about?" hanzi="所问" htmlFor="q-intent">
              <select id="q-intent" className={inputClass} value={intent} onChange={(e) => { setIntent(e.target.value as Intent); setSavedId(null); }}>
                {INTENTS.map((i) => <option key={i} value={i}>{INTENT_INFO[i].label} · {INTENT_INFO[i].hanzi}</option>)}
              </select>
            </Field>
            <Field label="Moment" hanzi="起局时间" htmlFor="q-when">
              <input id="q-when" type="datetime-local" className={inputClass} value={when} onChange={(e) => { setWhen(e.target.value); setSavedId(null); }} />
            </Field>
            <Button variant="secondary" onClick={() => { setWhen(toLocalInput(Date.now(), location.tz)); setSavedId(null); }}>Now</Button>
            <p className="text-xs text-ink-soft md:col-start-2">{location.tz}{locationIsSet ? ` · ${location.label}` : ""}</p>
          </div>
          <Field label="Your question (optional)" hanzi="问事" htmlFor="q-question">
            <input id="q-question" className={inputClass} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="e.g. Should I accept the offer from…" />
          </Field>
        </div>}
      </div>

      {r && ju && (
        <div className="mt-8 space-y-8">
          {mode === "advisor" && verdict}
          <div className="space-y-3">
            {mode === "practitioner"
              ? <QimenMingPan chart={r.chart} source={useBirth ? "birth" : "moment"} title={useBirth ? "奇门命盘 · Birth chart" : "奇门时盘 · Moment chart"} currentEpochMs={currentEpochMs} />
              : <AdvisorQimenPlate plate={r.chart.plate} selfPalace={useBirth ? birthPosition?.palace : r.analysis?.selfPalace} matterPalace={useBirth ? undefined : r.analysis?.matterPalace} />}
            <p className="text-xs text-ink-faint">
              {mode === "practitioner"
                ? <>Each palace shows its trigram, heaven stem, deity, door, star and earth stem. <Zh>空亡</Zh> void · <Zh>驿马</Zh> Travelling Horse. </>
                : <>English names lead each palace; Chinese door, deity, star and stem symbols remain visible. <Zh>空</Zh> void · <Zh>马</Zh> Travelling Horse. </>}
              {useBirth && mode === "practitioner" && <>Each door has its own life topic; the others follow particular stars, stems and markers. Age ranges start at the birth-year branch and move clockwise in ten-year steps; <span className="text-[var(--cinnabar)]">★</span> marks the current range (nominal age). </>}
              <Link href="/learn/qimen/#reading" className="underline underline-offset-2">How to read a plate</Link>
              {mode === "practitioner" && <> · <Link href="/learn/qimen-extras/#overview" className="underline underline-offset-2">What the extra marks mean</Link></>}
            </p>
          </div>

          {useBirth && mode === "advisor" && <BirthChartInterpretation chart={r.chart} currentEpochMs={currentEpochMs} />}

          {birthPosition && <BirthChartAnalysis chart={r.chart} position={birthPosition} />}

          {!useBirth && r.analysis && <div className="space-y-6 text-sm">
            {mode === "practitioner" && verdict}

            <Technical summary="How this chart was cast">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-hairline pt-4 text-xs text-ink-soft">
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
            </Technical>

            <div className="space-y-3 border-t border-hairline pt-4">
              <div className="flex flex-wrap items-end gap-3">
                <Field label="Review on" hanzi="复盘日" htmlFor="q-review">
                  <input id="q-review" type="date" className={inputClass} value={reviewDate} onChange={(e) => setReviewDate(e.target.value)} />
                </Field>
                <Button onClick={() => void save()} disabled={!!savedId}>{savedId ? "Saved to journal" : "Save to journal"}</Button>
                <CopyForAI
                  screen="qimen"
                  intent={intent}
                  question={question}
                  payload={{ qimen: { chart: r.chart, analysis: r.analysis, direction: r.direction } }}
                />
              </div>
              {savedId && <p className="text-xs text-ink-soft">Saved. Log how it turned out in the <Link href="/journal/" className="underline">journal</Link>.</p>}
            </div>
          </div>}
        </div>
      )}
    </div>
  );
}
