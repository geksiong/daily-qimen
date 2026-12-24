"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createEntry, getSetting } from "@/db/repo";
import { findDates, type FindDatesInput, type FindDatesResult, type ScoredDay } from "@/engine/dateFinder";
import { INTENTS, INTENT_INFO, type Intent } from "@/engine/intents";
import { computeNatal } from "@/engine/natal";
import { instantToWall } from "@/engine/solarTime";
import { ENGINE_VERSION } from "@/engine/version";
import type { DateFinderMessage, DateFinderRequest } from "@/workers/dateFinder.worker";
import { CopyForAI } from "../CopyForAI";
import { useData } from "../DataProvider";
import { usePreferences } from "../PreferencesProvider";
import { Button, Field, Segmented, inputClass } from "../ui/form";
import { PageHeader } from "../ui/PageHeader";
import { AdvisorDates } from "./AdvisorDates";
import { dateKey } from "./dates";
import { PractitionerDates } from "./PractitionerDates";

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
  const [intent, setIntent] = useState<Intent>("general");
  /** Topic of the results on screen; the picker may have moved on since. */
  const [searched, setSearched] = useState<Intent>("general");
  const [days, setDays] = useState<"30" | "60" | "90">("30");
  const [hours, setHours] = useState<"day" | "any">("day");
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
      daytimeOnly: hours === "day",
      natal: { dayBranch: natal.pillars.day.branch, yearBranch: natal.pillars.year.branch, favourable: natal.analysis.yongShen.favourable, guiRen: natal.guiRen },
      place: { zone, longitude: location.lng, config: activeProfile.schoolConfig, dayStart },
    }, (d, t) => setProgress([d, t]));
    cancelRef.current = cancel;
    promise.then(setResult, (e: Error) => setError(e.message)).finally(() => setProgress(null));
  };

  const save = async (d: ScoredDay, { headline, notes }: { headline?: string; notes?: string | null }) => {
    const first = d.windows[0]!;
    await write((db) => createEntry(db, {
      profileId: activeProfile.id, kind: "tongshu_date", intent: searched, question: null,
      eventAtUtc: new Date(first.startEpochMs).toISOString(),
      location: { city: location.label ?? undefined, lat: location.lat ?? undefined, lng: location.lng ?? undefined, tz: zone },
      chartInputs: { date: d.date, intent: searched, zone, longitude: location.lng, config: activeProfile.schoolConfig, dayStart },
      chartSnapshot: headline ? { ...d, headline } : d, bannerState: null, engineVersion: ENGINE_VERSION, notes: notes ?? null,
      reviewDate: `${d.date.year}-${String(d.date.month).padStart(2, "0")}-${String(d.date.day).padStart(2, "0")}`,
    }));
    setSaved((s) => new Set(s).add(dateKey(d.date)));
  };

  return (
    <div className={`mx-auto space-y-8 ${practitioner ? "max-w-7xl" : "max-w-3xl"}`}>
      <PageHeader hanzi="择日" english="Date Finder" subtitle={`Best days and two-hour windows for ${activeProfile.name}, worked out for ${location.label ?? zone}.`} />

      <div className="grid gap-5 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5 md:grid-cols-2">
        <div className="md:col-span-2"><Field label="What is it for?" hanzi="所求" htmlFor="df-intent">
          <select id="df-intent" className={inputClass} value={intent} onChange={(e) => setIntent(e.target.value as Intent)}>
            {INTENTS.map((i) => <option key={i} value={i}>{INTENT_INFO[i].label} · {INTENT_INFO[i].hanzi}</option>)}
          </select>
        </Field></div>
        <Field label="Search the next">
          <Segmented<"30" | "60" | "90"> name="Range" value={days} onChange={setDays} options={[{ value: "30", label: "30 days" }, { value: "60", label: "60" }, { value: "90", label: "90" }]} />
        </Field>
        <Field label="Times to offer">
          <Segmented<"day" | "any"> name="Times" value={hours} onChange={setHours} options={[{ value: "day", label: "Daytime, 7am–9pm" }, { value: "any", label: "Any hour" }]} />
        </Field>
        <Button className="justify-self-start" onClick={run} disabled={progress !== null}>{progress ? "Searching…" : "Find dates"}</Button>
      </div>

      {progress && (
        <div role="progressbar" aria-valuemin={0} aria-valuemax={progress[1]} aria-valuenow={progress[0]} aria-label="Searching" className="h-1 w-full overflow-hidden rounded-full bg-hairline">
          <div className="h-1 bg-ink transition-all" style={{ width: `${(progress[0] / progress[1]) * 100}%` }} />
        </div>
      )}
      {error && <p role="alert" className="text-sm text-[var(--bad-fg)]">{error}</p>}

      {result && (
        <div className="space-y-10">
          {practitioner
            ? <PractitionerDates result={result} intent={searched} zone={zone} saved={saved} onSave={(d, extra) => void save(d, extra)} />
            : <AdvisorDates result={result} intent={searched} zone={zone} saved={saved} onSave={(d, extra) => void save(d, extra)} />}
          <CopyForAI screen="date_finder" intent={searched} payload={{ date_finder: { top: result.top, excluded_count: result.excluded.length } }} />
        </div>
      )}
    </div>
  );
}
