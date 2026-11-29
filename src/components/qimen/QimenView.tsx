"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createEntry } from "@/db/repo";
import { optimalDirection } from "@/engine/direction";
import { PALACE_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEM_INFO } from "@/engine/glossary";
import { INTENTS, INTENT_INFO, type Intent } from "@/engine/intents";
import { analyseIntent, castQimen, type ZhuKe } from "@/engine/qimenEngine";
import { configChip } from "@/engine/schoolConfig";
import { formatOffsetBadge, instantToWall, wallToInstant } from "@/engine/solarTime";
import { dayAlmanac } from "@/engine/tongShuEngine";
import { ENGINE_VERSION } from "@/engine/version";
import { DIRECTION_NAME, FORMATION_LABEL } from "@/lib/format";
import { useData } from "../DataProvider";
import { usePreferences } from "../PreferencesProvider";
import { Button, Field, inputClass } from "../ui/form";
import { PageHeader } from "../ui/PageHeader";
import { Term } from "../ui/Term";
import { Zh } from "../ui/Zh";
import { CopyForAI } from "../CopyForAI";
import { QimenGrid3x3 } from "./QimenGrid3x3";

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
  const [question, setQuestion] = useState("");
  const [when, setWhen] = useState<string>("");
  const [savedId, setSavedId] = useState<string | null>(null);
  const [reviewDate, setReviewDate] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock is read only on the client
    setWhen(toLocalInput(Date.now(), location.tz));
  }, [location.tz]);

  const epochMs = when ? fromLocalInput(when, location.tz) : null;
  const result = useMemo(() => {
    if (!activeProfile || epochMs === null) return null;
    const chart = castQimen({ epochMs, zone: location.tz, longitude: location.lng, config: activeProfile.schoolConfig });
    const analysis = analyseIntent(chart.plate, intent, chart.pillars.day.index);
    const w = instantToWall(epochMs, location.tz);
    const almanac = dayAlmanac({ year: w.year, month: w.month, day: w.day }, location.tz, activeProfile.schoolConfig);
    return { chart, analysis, almanac, direction: optimalDirection(chart.plate, analysis, almanac.excludedPalaces) };
  }, [activeProfile, epochMs, location.tz, location.lng, intent]);

  if (status !== "ready") return null;
  if (!activeProfile) return <p className="text-sm text-ink-soft">Create a profile first: <Link href="/welcome/" className="underline">get started</Link>.</p>;

  const save = async () => {
    if (!result || epochMs === null) return;
    const e = await write((db) => createEntry(db, {
      profileId: activeProfile.id, kind: "qimen", intent, question: question.trim() || null,
      eventAtUtc: new Date(epochMs).toISOString(),
      location: { city: location.label ?? undefined, lat: location.lat ?? undefined, lng: location.lng ?? undefined, tz: location.tz },
      chartInputs: { epochMs, zone: location.tz, longitude: location.lng, config: activeProfile.schoolConfig, intent },
      chartSnapshot: { ju: result.chart.ju, pillars: result.chart.pillars, plate: result.chart.plate, analysis: result.analysis, direction: result.direction },
      bannerState: null, engineVersion: ENGINE_VERSION, notes: null, reviewDate: reviewDate || null,
    }));
    setSavedId(e.id);
  };

  const r = result;
  const ju = r?.chart.ju;
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader hanzi="奇门" english="Qimen Dunjia" subtitle={<>Cast a chart for any moment. <Zh>{configChip(activeProfile.schoolConfig)}</Zh> · <Link href="/settings/" className="underline underline-offset-2">change</Link></>} />

      <div className="grid gap-6 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <Field label="What is it about?" hanzi="所问" htmlFor="q-intent">
          <select id="q-intent" className={inputClass} value={intent} onChange={(e) => { setIntent(e.target.value as Intent); setSavedId(null); }}>
            {INTENTS.map((i) => <option key={i} value={i}>{INTENT_INFO[i].label} · {INTENT_INFO[i].hanzi}</option>)}
          </select>
        </Field>
        <Field label="Moment" hanzi="起局时间" htmlFor="q-when" help={`${location.tz}${locationIsSet ? ` · ${location.label}` : ""}`}>
          <input id="q-when" type="datetime-local" className={inputClass} value={when} onChange={(e) => { setWhen(e.target.value); setSavedId(null); }} />
        </Field>
        <Button variant="secondary" onClick={() => { setWhen(toLocalInput(Date.now(), location.tz)); setSavedId(null); }}>Now</Button>
        <div className="md:col-span-3">
          <Field label="Your question (optional)" hanzi="问事" htmlFor="q-question">
            <input id="q-question" className={inputClass} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="e.g. Should I accept the offer from…" />
          </Field>
        </div>
      </div>

      {r && ju && (
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className="space-y-3">
            <QimenGrid3x3 plate={r.chart.plate} selfPalace={r.analysis.selfPalace} matterPalace={r.analysis.matterPalace} dimOthers={mode === "advisor"} />
            <p className="text-xs text-ink-faint">
              Each palace: deity (top left), star, heaven stem (right, bold), door, earth stem. <Zh>空</Zh> void · <Zh>马</Zh> horse star.{" "}
              <Link href="/learn/qimen/#reading" className="underline underline-offset-2">How to read a plate</Link>
            </p>
          </div>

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
              <dd>{r.analysis.formations.length ? r.analysis.formations.map((f) => <span key={f} className="mr-2"><Zh>{FORMATION_LABEL[f].hanzi}</Zh> {FORMATION_LABEL[f].english}</span>) : "None in the matter palace"}</dd>
              <dt>TST</dt><dd>{r.chart.tstOffsetMinutes ? formatOffsetBadge(r.chart.tstOffsetMinutes) : "off"}</dd>
            </dl>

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
          </div>
        </div>
      )}
    </div>
  );
}
