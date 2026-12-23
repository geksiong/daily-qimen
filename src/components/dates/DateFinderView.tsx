"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createEntry, getSetting } from "@/db/repo";
import { dateAction, MEDICAL_NOTE } from "@/content/dateActions";
import { findDates, type DayRule, type FindDatesInput, type FindDatesResult, type ScoredDay } from "@/engine/dateFinder";
import { PALACE_INFO } from "@/engine/glossary";
import { INTENTS, INTENT_INFO, type Intent } from "@/engine/intents";
import { computeNatal } from "@/engine/natal";
import { instantToWall } from "@/engine/solarTime";
import { ENGINE_VERSION } from "@/engine/version";
import { DIRECTION_NAME, formatRange, shiChenHanzi } from "@/lib/format";
import type { DateFinderMessage, DateFinderRequest } from "@/workers/dateFinder.worker";
import { CopyForAI } from "../CopyForAI";
import { useData } from "../DataProvider";
import { usePreferences } from "../PreferencesProvider";
import { Button, Field, Segmented, inputClass } from "../ui/form";
import { PageHeader } from "../ui/PageHeader";
import { Technical } from "../ui/Technical";
import { Term } from "../ui/Term";
import { Zh } from "../ui/Zh";
import { DateWorking } from "./DateWorking";

/** Plain-English reasons; the rules and points are in DateWorking. */
const REASON: Record<DayRule, string> = {
  officer_match: "suits this kind of task",
  favourable_or_gui_ren: "supports your chart",
  huang_dao: "a lucky day in the almanac",
  hei_dao: "a less lucky day in the almanac",
  sui_po: "opposes the year, so keep plans modest",
};
const EXCLUSION: Record<string, string> = { clash_natal: "clashes your chart", po_day: "Destruction day", si_jue: "Four Extinctions", si_li: "Four Separations" };

let requestId = 0;

/** Now, and today's civil date in a zone (called from event handlers only). */
function nowIn(zone: string) {
  const now = Date.now();
  const w = instantToWall(now, zone);
  return { now, today: { year: w.year, month: w.month, day: w.day } };
}

/** Runs the finder in a Web Worker; falls back to the main thread if workers are unavailable. */
function runFinder(input: Omit<FindDatesInput, "onProgress">, onProgress: (d: number, t: number) => void): { promise: Promise<FindDatesResult>; cancel(): void } {
  let worker: Worker | null = null;
  try {
    worker = new Worker(new URL("../../workers/dateFinder.worker.ts", import.meta.url), { type: "module" });
  } catch {
    worker = null;
  }
  if (!worker) {
    return { promise: new Promise((res) => setTimeout(() => res(findDates({ ...input, onProgress })), 0)), cancel: () => {} };
  }
  const id = ++requestId;
  const w = worker;
  const promise = new Promise<FindDatesResult>((resolve, reject) => {
    w.onmessage = (e: MessageEvent<DateFinderMessage>) => {
      const m = e.data;
      if (m.id !== id) return;
      if (m.kind === "progress") onProgress(m.done, m.total);
      else if (m.kind === "result") { resolve(m.result); w.terminate(); }
      else { reject(new Error(m.message)); w.terminate(); }
    };
    w.onerror = (e) => { reject(new Error(e.message || "Worker failed")); w.terminate(); };
    w.postMessage({ id, input } satisfies DateFinderRequest);
  });
  return { promise, cancel: () => w.terminate() };
}

export function DateFinderView() {
  const { status, activeProfile, location, client, write } = useData();
  const { mode } = usePreferences();
  const practitioner = mode === "practitioner";
  const [intent, setIntent] = useState<Intent>("career");
  /** Intent of the results on screen; the picker may have moved on since. */
  const [searched, setSearched] = useState<Intent>("career");
  const [days, setDays] = useState<"30" | "60" | "90">("30");
  const [progress, setProgress] = useState<[number, number] | null>(null);
  const [result, setResult] = useState<FindDatesResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const cancelRef = useRef<() => void>(() => {});
  useEffect(() => () => cancelRef.current(), []);

  if (status !== "ready") return null;
  if (!activeProfile) return <p className="text-sm text-ink-soft">Create a profile first: <Link href="/welcome/" className="underline">get started</Link>.</p>;

  const dayStart = (client ? client.read((db) => getSetting<"zi_2300" | "midnight">(db, "scrubber_day_start")) : null) ?? "zi_2300";
  const zone = location.tz;

  const run = () => {
    cancelRef.current();
    setError(null); setResult(null); setSaved(new Set()); setSearched(intent); setProgress([0, Number(days)]);
    const natal = computeNatal({ date: activeProfile.birthDate, time: activeProfile.birthTime, zone: activeProfile.birthTz, longitude: activeProfile.birthLng, luckDirectionBasis: activeProfile.luckDirectionBasis }, activeProfile.schoolConfig);
    const { now, today } = nowIn(zone);
    const { promise, cancel } = runFinder({
      start: today,
      notBeforeEpochMs: now,
      days: Number(days) as 30 | 60 | 90,
      intent,
      natal: { dayBranch: natal.pillars.day.branch, yearBranch: natal.pillars.year.branch, favourable: natal.analysis.yongShen.favourable, guiRen: natal.guiRen },
      place: { zone, longitude: location.lng, config: activeProfile.schoolConfig, dayStart },
    }, (d, t) => setProgress([d, t]));
    cancelRef.current = cancel;
    promise.then(setResult, (e: Error) => setError(e.message)).finally(() => setProgress(null));
  };

  const save = async (d: ScoredDay) => {
    const key = `${d.date.year}-${d.date.month}-${d.date.day}`;
    const first = d.windows[0]!;
    await write((db) => createEntry(db, {
      profileId: activeProfile.id, kind: "tongshu_date", intent, question: null,
      eventAtUtc: new Date(first.startEpochMs).toISOString(),
      location: { city: location.label ?? undefined, lat: location.lat ?? undefined, lng: location.lng ?? undefined, tz: zone },
      chartInputs: { date: d.date, intent, zone, longitude: location.lng, config: activeProfile.schoolConfig, dayStart },
      chartSnapshot: d, bannerState: null, engineVersion: ENGINE_VERSION, notes: null,
      reviewDate: `${d.date.year}-${String(d.date.month).padStart(2, "0")}-${String(d.date.day).padStart(2, "0")}`,
    }));
    setSaved((s) => new Set(s).add(key));
  };

  const fmtDate = (d: ScoredDay["date"]) => new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(Date.UTC(d.year, d.month - 1, d.day));

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader hanzi="择日" english="Date Finder" subtitle={`Best days and two-hour windows for ${activeProfile.name}, worked out for ${location.label ?? zone}.`} />

      <div className="grid gap-5 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5 md:grid-cols-[1fr_auto_auto] md:items-end">
        <Field label="Intent" hanzi="所求" htmlFor="df-intent">
          <select id="df-intent" className={inputClass} value={intent} onChange={(e) => setIntent(e.target.value as Intent)}>
            {INTENTS.map((i) => <option key={i} value={i}>{INTENT_INFO[i].label} · {INTENT_INFO[i].hanzi}</option>)}
          </select>
        </Field>
        <Field label="Search the next">
          <Segmented<"30" | "60" | "90"> name="Range" value={days} onChange={setDays} options={[{ value: "30", label: "30 days" }, { value: "60", label: "60" }, { value: "90", label: "90" }]} />
        </Field>
        <Button onClick={run} disabled={progress !== null}>{progress ? "Searching…" : "Find dates"}</Button>
      </div>

      {progress && (
        <div role="progressbar" aria-valuemin={0} aria-valuemax={progress[1]} aria-valuenow={progress[0]} aria-label="Searching" className="h-1 w-full overflow-hidden rounded-full bg-hairline">
          <div className="h-1 bg-ink transition-all" style={{ width: `${(progress[0] / progress[1]) * 100}%` }} />
        </div>
      )}
      {error && <p role="alert" className="text-sm text-[var(--bad-fg)]">{error}</p>}

      {result && (
        <section aria-labelledby="results" className="space-y-4">
          <h2 id="results" className="text-sm text-ink-soft">
            {result.top.length ? `Top ${result.top.length} of ${result.scanned} days` : "No qualifying dates. Try 90 days or another intent."} · {result.excluded.length} excluded
          </h2>
          {searched === "medical" && result.top.length > 0 && <p className="text-sm">{MEDICAL_NOTE}</p>}
          <ol className="space-y-3">
            {result.top.map((d, rank) => {
              const key = `${d.date.year}-${d.date.month}-${d.date.day}`;
              const action = dateAction(d.officer, searched);
              return (
                <li key={key} className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <span className="text-xs tabular-nums text-ink-faint">#{rank + 1}</span>
                      <span className="whitespace-nowrap text-lg font-medium">{fmtDate(d.date)}</span>
                      {practitioner && <Zh serif className="text-lg">{d.dayPillar.hanzi}</Zh>}
                      <Term id={d.officer} className="whitespace-nowrap text-sm" />
                    </div>
                    {practitioner && <span className="mt-1 shrink-0 rounded-full border border-hairline px-2 py-0.5 text-xs tabular-nums">score {d.total}</span>}
                  </div>
                  {!practitioner && <p className="mt-1 text-sm text-ink-soft first-letter:uppercase">{d.reasons.map((r) => REASON[r]).join(" · ")}</p>}
                  {action && <p className="mt-1 text-sm"><span className="text-ink-soft">How to use it:</span> {action}</p>}
                  <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                    {d.windows.map((w) => (
                      <li key={w.startEpochMs} className={`rounded-[var(--radius-card)] px-3 py-2 text-xs ${w.score >= 20 ? "st-green" : "bg-paper"}`}>
                        <Zh className="font-medium">{shiChenHanzi(w.branch, w.part)}</Zh> <span className="tabular-nums">{formatRange(w.startEpochMs, w.endEpochMs, zone)}</span>
                        <span className="block opacity-80">
                          {practitioner
                            ? `${w.huangDao ? "Yellow Path" : "Black Path"} · Qimen ${w.qimenSignal === "green" ? "good" : "weak"}`
                            : w.score >= 20 ? "Strong time" : "Usable, not a strong time"}
                          {w.direction ? ` · face ${DIRECTION_NAME[PALACE_INFO[w.direction.facing].direction]}` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4"><Technical summary="Why this day?"><DateWorking day={d} zone={zone} /></Technical></div>
                  <button type="button" className="mt-3 text-sm text-ink-soft underline-offset-2 hover:text-ink hover:underline disabled:no-underline disabled:opacity-50"
                    disabled={saved.has(key)} onClick={() => void save(d)}>
                    {saved.has(key) ? "Saved to journal" : "Save to journal"}
                  </button>
                </li>
              );
            })}
          </ol>
          {result.excluded.length > 0 && (
            <details className="text-sm text-ink-soft">
              <summary className="cursor-pointer">Excluded days ({result.excluded.length})</summary>
              <ul className="mt-2 space-y-1">
                {result.excluded.map((e) => (
                  <li key={`${e.date.year}-${e.date.month}-${e.date.day}`}>{fmtDate({ ...e.date })}: {e.reasons.map((r) => EXCLUSION[r]).join(", ")}</li>
                ))}
              </ul>
            </details>
          )}
          <CopyForAI screen="date_finder" intent={intent} payload={{ date_finder: { top: result.top, excluded_count: result.excluded.length } }} />
        </section>
      )}
    </div>
  );
}
