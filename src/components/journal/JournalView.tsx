"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  accuracyStats, deleteEntry, dueForReview, listEntries, setOutcome, updateEntryNotes, MIN_SAMPLE,
  type AccuracyGroup, type JournalEntry, type Outcome,
} from "@/db/repo";
import { BANNER_STATES } from "@/engine/conflictResolver";
import { INTENT_INFO, isIntent } from "@/engine/intents";
import { instantToWall } from "@/engine/solarTime";
import { bannerCopy } from "@/content/bannerCopy";
import { useData } from "../DataProvider";
import { Seal } from "../ui/Seal";
import { Button, inputClass } from "../ui/form";
import { PageHeader } from "../ui/PageHeader";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";

const OUTCOMES: { value: Outcome; hanzi: string; english: string }[] = [
  { value: "accurate", hanzi: "准", english: "Accurate" },
  { value: "partial", hanzi: "半", english: "Partial" },
  { value: "inaccurate", hanzi: "误", english: "Inaccurate" },
];
const KIND: Record<JournalEntry["kind"], string> = { qimen: "Qimen chart", tongshu_date: "Chosen date", today_banner: "Daily reading" };

function download(bytes: Uint8Array, name: string) {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/x-sqlite3" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const stamp = () => new Date().toISOString().slice(0, 10).replaceAll("-", "");

function groupLabel(dim: "intent" | "banner" | "kind", key: string) {
  if (dim === "intent") return isIntent(key) ? INTENT_INFO[key].label : key;
  if (dim === "kind") return KIND[key as JournalEntry["kind"]] ?? key;
  return (BANNER_STATES as readonly string[]).includes(key) ? bannerCopy(key as (typeof BANNER_STATES)[number]).label : key;
}

function Stat({ g, label }: { g: AccuracyGroup; label: string }) {
  return (
    <li className="flex items-baseline justify-between gap-3 py-1.5 text-sm">
      <span>{label}</span>
      <span className="tabular-nums text-ink-soft">{g.score === null ? `${g.n} of ${MIN_SAMPLE} needed` : `${Math.round(g.score * 100)}% · n=${g.n}`}</span>
    </li>
  );
}

function Summary({ e }: { e: JournalEntry }) {
  const s = e.chartSnapshot as Record<string, unknown> | null;
  if (e.kind === "qimen" && s) {
    const a = s.analysis as { signal?: string; matterPalace?: number } | undefined;
    if (typeof s.headline === "string") return <><span className="block text-base font-medium">{s.headline}</span><span className="text-ink-soft">Qimen {a?.signal === "green" ? "favourable" : "unfavourable"}</span></>;
    const ju = s.ju as { dun?: string; ju?: number; termName?: string } | undefined;
    return <span>{ju ? <><Zh>{ju.dun === "yang" ? "阳遁" : "阴遁"}{ju.ju}局 · {ju.termName}</Zh> · </> : null}Qimen {a?.signal === "green" ? "favourable" : "unfavourable"} (matter palace {a?.matterPalace})</span>;
  }
  if (e.kind === "tongshu_date" && s) {
    const d = s as { dayPillar?: { hanzi?: string }; total?: number };
    const detail = <><Zh>{d.dayPillar?.hanzi}</Zh> · score {d.total}</>;
    if (typeof s.headline === "string") return <><span className="block text-base font-medium">{s.headline}</span><span className="text-ink-soft">{detail}</span></>;
    return <span>{detail}</span>;
  }
  if (e.kind === "today_banner" && e.bannerState) {
    // Advisor's headline as it was shown. Practitioner and older entries have only the category, which the accuracy list groups by.
    const category = groupLabel("banner", e.bannerState);
    return typeof s?.headline === "string"
      ? <><span className="block text-base font-medium">{s.headline}</span><span className="text-ink-soft">{category}</span></>
      : <span>{category}</span>;
  }
  return null;
}

function EntryCard({ e }: { e: JournalEntry }) {
  const { write } = useData();
  const [notes, setNotes] = useState(e.notes ?? "");
  const [outcomeNotes, setOutcomeNotes] = useState(e.outcomeNotes ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const when = instantToWall(Date.parse(e.eventAtUtc), e.location.tz);
  const p = (n: number) => String(n).padStart(2, "0");

  return (
    <li className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5">
      <div className="flex flex-wrap items-start gap-4">
        {e.outcome ? (
          <Seal text={OUTCOMES.find((o) => o.value === e.outcome)!.hanzi} label={OUTCOMES.find((o) => o.value === e.outcome)!.english} variant={e.outcome === "accurate" ? "solid" : "outline"} />
        ) : <span className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-seal)] border border-dashed border-hairline text-xs text-ink-faint">?</span>}
        <div className="min-w-0 flex-1">
          <p className="text-sm text-ink-soft">
            {KIND[e.kind]} · {INTENT_INFO[e.intent].label} · {when.year}-{p(when.month)}-{p(when.day)} {p(when.hour)}:{p(when.minute)} ({e.location.city ?? e.location.tz})
          </p>
          {e.question && <p className="mt-1 font-medium">{e.question}</p>}
          <p className="mt-1 text-sm"><Summary e={e} /></p>
          {e.reviewDate && !e.outcome && <p className="mt-1 text-xs text-ink-faint">Review on {e.reviewDate}</p>}
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="text-xs text-ink-soft">Notes
          <textarea rows={2} className={`${inputClass} mt-1`} value={notes} onChange={(ev) => setNotes(ev.target.value)}
            onBlur={() => notes !== (e.notes ?? "") && void write((db) => updateEntryNotes(db, e.id, notes || null, e.reviewDate))} />
        </label>
        <div className="space-y-2">
          <p className="text-xs text-ink-soft">How did it turn out? <Zh>应验</Zh></p>
          <div className="flex flex-wrap gap-2">
            {OUTCOMES.map((o) => (
              <button key={o.value} type="button" aria-pressed={e.outcome === o.value}
                onClick={() => void write((db) => setOutcome(db, e.id, e.outcome === o.value ? null : o.value, outcomeNotes || null))}
                className={`rounded-[var(--radius-card)] border px-3 py-1 text-sm ${e.outcome === o.value ? "border-ink bg-ink text-paper" : "border-hairline text-ink-soft hover:text-ink"}`}>
                <Bilingual hanzi={o.hanzi} english={o.english} />
              </button>
            ))}
          </div>
          <input className={inputClass} placeholder="What actually happened (optional)" value={outcomeNotes} onChange={(ev) => setOutcomeNotes(ev.target.value)}
            onBlur={() => e.outcome && outcomeNotes !== (e.outcomeNotes ?? "") && void write((db) => setOutcome(db, e.id, e.outcome, outcomeNotes || null))} />
        </div>
      </div>
      <div className="mt-3 text-right text-xs">
        {confirmDelete ? (
          <span className="inline-flex items-center gap-2">Delete this entry?
            <Button variant="secondary" onClick={() => void write((db) => deleteEntry(db, e.id))}>Delete</Button>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>Cancel</Button>
          </span>
        ) : <button type="button" className="text-ink-faint hover:text-ink" onClick={() => setConfirmDelete(true)}>Delete</button>}
        <span className="ml-3 text-ink-faint">engine {e.engineVersion}</span>
      </div>
    </li>
  );
}

function Backup() {
  const { client } = useData();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(null);
  if (!client) return null;
  return (
    <section aria-labelledby="backup" className="space-y-3 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5">
      <h2 id="backup" className="flex items-baseline gap-2"><Zh serif className="text-lg">备份</Zh><span className="text-sm text-ink-soft">Backup and restore</span></h2>
      <p className="text-sm text-ink-soft">Your profiles, journal and settings live only in this browser. Download a backup file to keep them safe or move them to another device.</p>
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => download(client.exportBytes(), `daily-qimen-backup-${stamp()}.sqlite`)}>Download backup</Button>
        <Button variant="secondary" onClick={() => file.current?.click()}>Restore from file…</Button>
        <input ref={file} type="file" accept=".sqlite,.db,application/x-sqlite3,application/octet-stream" className="hidden"
          onChange={async (ev) => {
            const f = ev.target.files?.[0];
            ev.target.value = "";
            if (!f) return;
            const r = await client.importBytes(new Uint8Array(await f.arrayBuffer()));
            if (r.ok) {
              download(r.previous, `daily-qimen-before-restore-${stamp()}.sqlite`);
              setMsg("Restored. Your previous data was downloaded as a safety copy.");
            } else setMsg(`Not restored: ${r.reason}`);
          }} />
      </div>
      {!client.persistent && <p className="text-sm text-[var(--bad-fg)]">This browser window cannot store data permanently (for example, a private window). Download a backup before closing it.</p>}
      {msg && <p role="status" className="text-sm text-ink-soft">{msg}</p>}
    </section>
  );
}

export function JournalView() {
  const { status, activeProfile, client, version, location } = useData();
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    const w = instantToWall(Date.now(), location.tz);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client clock
    setToday(`${w.year}-${String(w.month).padStart(2, "0")}-${String(w.day).padStart(2, "0")}`);
  }, [location.tz]);

  const data = useMemo(() => {
    if (!client || !activeProfile) return null;
    return client.read((db) => ({
      entries: listEntries(db, activeProfile.id),
      due: today ? dueForReview(db, activeProfile.id, today) : [],
      stats: accuracyStats(db, activeProfile.id),
    }));
  }, [client, activeProfile, today, version]); // eslint-disable-line react-hooks/exhaustive-deps -- version signals DB changes

  if (status !== "ready") return null;
  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <PageHeader hanzi="日志" english="Journal" subtitle={activeProfile ? `Charts and dates saved for ${activeProfile.name}, and how they turned out.` : undefined} />
      {!activeProfile || !data ? (
        <p className="text-sm text-ink-soft">Create a profile first: <Link href="/welcome/" className="underline">get started</Link>.</p>
      ) : (
        <>
          {data.due.length > 0 && (
            <p className="st-amber rounded-[var(--radius-card)] px-4 py-3 text-sm">{data.due.length} entr{data.due.length > 1 ? "ies are" : "y is"} due for review. Mark how {data.due.length > 1 ? "they" : "it"} turned out below.</p>
          )}
          <section aria-labelledby="acc" className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5">
            <h2 id="acc" className="flex items-baseline gap-2"><Zh serif className="text-lg">准确度</Zh><span className="text-sm text-ink-soft">Accuracy</span></h2>
            <p className="mt-1 text-xs text-ink-faint">Accurate counts 1, partial ½. Percentages appear after {MIN_SAMPLE} logged outcomes.</p>
            <ul className="mt-3 divide-y divide-hairline">
              <Stat g={data.stats.overall} label="Overall" />
              {data.stats.byIntent.map((g) => <Stat key={`i-${g.key}`} g={g} label={groupLabel("intent", g.key)} />)}
              {data.stats.byBannerState.map((g) => <Stat key={`b-${g.key}`} g={g} label={groupLabel("banner", g.key)} />)}
              {data.stats.byKind.map((g) => <Stat key={`k-${g.key}`} g={g} label={groupLabel("kind", g.key)} />)}
            </ul>
          </section>
          <section aria-labelledby="entries">
            <h2 id="entries" className="mb-3 text-sm text-ink-soft">{data.entries.length} entr{data.entries.length === 1 ? "y" : "ies"}</h2>
            {data.entries.length === 0 ? (
              <p className="rounded-[var(--radius-card)] border border-dashed border-hairline p-8 text-sm text-ink-soft">
                Nothing saved yet. Cast a chart in <Link href="/qimen/" className="underline">Qimen</Link> or find a date in <Link href="/date-finder/" className="underline">Dates</Link>, then tap Save.
              </p>
            ) : (
              <ul className="space-y-3">{data.entries.map((e) => <EntryCard key={e.id} e={e} />)}</ul>
            )}
          </section>
        </>
      )}
      <Backup />
    </div>
  );
}
