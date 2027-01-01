"use client";

import { useRef, useState } from "react";
import { MEDICAL_NOTE } from "@/content/dateActions";
import { DAY_RULE_POINTS, SCORES, type DayRule, type DaySupport, type Exclusion, type FindDatesResult, type ScoredDay } from "@/engine/dateFinder";
import { OFFICER_INFO, PALACE_INFO, QIMEN_DOOR_INFO } from "@/engine/glossary";
import { INTENT_INFO, type Intent } from "@/engine/intents";
import { DIRECTION_NAME, formatRange, shiChenHanzi } from "@/lib/format";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { EXCLUSION_HANZI } from "@/content/dateAnswerCopy";
import { PillarGlyph } from "../bazi/ForecastParts";
import { BottomSheet, keepInView } from "../ui/BottomSheet";
import { Button, inputClass, Segmented } from "../ui/form";
import { Zh } from "../ui/Zh";
import { DateWorking } from "./DateWorking";
import { dateKey, fmtDate, type SaveDate } from "./dates";

const SUPPORT: Record<DaySupport, string> = { favourable_stem: "干", favourable_branch: "支", gui_ren: "贵人" };
const EXCLUDED: Record<Exclusion, [string, string]> = {
  clash_natal: [EXCLUSION_HANZI.clash_natal, "clashes the natal day or year branch"], po_day: [EXCLUSION_HANZI.po_day, "Destruction day"], si_jue: [EXCLUSION_HANZI.si_jue, "Four Extinctions"], si_li: [EXCLUSION_HANZI.si_li, "Four Separations"],
};
const time = (d: ScoredDay) => Date.UTC(d.date.year, d.date.month - 1, d.date.day);
const signed = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);

/** Practitioner's results (UI_UX §3.10): every candidate by factor, the chosen day in full, one's own reading, then what was ruled out. */
export function PractitionerDates({ result, intent, zone, saved, onSave }: { result: FindDatesResult; intent: Intent; zone: string; saved: ReadonlySet<string>; onSave: SaveDate }) {
  const [all, setAll] = useState(false);
  const [order, setOrder] = useState<"score" | "date">("score");
  const [picked, setPicked] = useState<string | null>(null);
  /** On stacked layouts, whether the chosen day is open in the sheet (UI_UX §0.8). */
  const [open, setOpen] = useState(false);
  const stacked = !useMediaQuery("(min-width: 1400px)");
  const readingRef = useRef<HTMLTextAreaElement>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const days = all ? [...result.top, ...result.others] : result.top;
  const rank = new Map([...result.top, ...result.others].map((d, i) => [dateKey(d.date), i + 1]));
  const rows = order === "date" ? [...days].sort((a, b) => time(a) - time(b)) : days;
  const shown = days.find((d) => dateKey(d.date) === picked) ?? result.top[0];
  const key = shown ? dateKey(shown.date) : "", isSaved = saved.has(key);
  const pick = (k: string) => {
    if (stacked) { setOpen(!(open && k === key)); keepInView(document.querySelector(`[data-date="${k}"]`)); }
    setPicked(k);
  };
  const stepDate = (by: number) => {
    const at = rows.findIndex((d) => dateKey(d.date) === key), k = dateKey(rows[(at + by + rows.length) % rows.length]!.date);
    setPicked(k); keepInView(document.querySelector(`[data-date="${k}"]`));
  };
  const th = "px-2 py-2 text-left font-normal text-ink-soft";
  const cell = (d: ScoredDay, rule: DayRule) => d.reasons.includes(rule) ? <span className={`tabular-nums ${DAY_RULE_POINTS[rule] < 0 ? "text-[var(--bad-fg)]" : "text-[var(--ok-fg)]"}`}>{signed(DAY_RULE_POINTS[rule])}</span> : null;
  const none = <span className="text-ink-faint">—</span>;
  return (
    <>
      {intent === "medical" && <p className="text-sm">{MEDICAL_NOTE}</p>}
      {!shown ? <p className="text-sm">No date qualifies. Try 90 days, any hour, or another topic. The days ruled out are below.</p> : (
        <div className="grid gap-8 min-[1400px]:grid-cols-[minmax(0,1fr)_24rem] min-[1400px]:items-start">
          <section aria-labelledby="compare-h" className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 id="compare-h" className="flex items-baseline gap-2"><Zh serif className="text-xl">候选</Zh><span className="text-sm text-ink-soft">{INTENT_INFO[intent].label}: {rows.length} of {rank.size} candidates compared</span></h2>
              <Segmented<"score" | "date"> name="Order" value={order} onChange={setOrder} options={[{ value: "score", label: "By score" }, { value: "date", label: "By date" }]} />
            </div>
            <div className="relative overflow-x-auto rounded-[var(--radius-card)] border border-hairline" tabIndex={0} role="group" aria-label="Candidate dates, scrolls sideways">
              <table className="w-full min-w-[42rem] text-sm">
                <thead className="border-b border-hairline text-xs"><tr>
                  <th className={th}>Date</th><th className={th}><Zh>日柱</Zh> Pillar</th><th className={th}><Zh>建除</Zh> Officer</th><th className={th}><Zh>喜用 贵人</Zh></th>
                  <th className={th}><Zh>黄黑道</Zh> Path</th><th className={th}><Zh>岁破</Zh></th><th className={th}><Zh>吉时 用神</Zh> Best hour</th><th className={th}>Total</th>
                </tr></thead>
                <tbody className="divide-y divide-hairline">
                  {rows.map((d) => {
                    const k = dateKey(d.date), on = k === key, w = d.windows[0]!;
                    return (
                      <tr key={k} className={on ? "bg-paper-raised" : ""}>
                        <th scope="row" className="p-0 text-left font-normal"><button type="button" data-date={k} aria-pressed={on} onClick={() => pick(k)} className={`w-full whitespace-nowrap px-2 py-2 text-left hover:bg-paper-raised ${on ? "ring-1 ring-inset ring-ink" : ""}`}><span className="inline-block w-7 text-xs tabular-nums text-ink-soft">#{rank.get(k)}</span>{fmtDate(d.date)}</button></th>
                        <td className="px-2 py-2"><PillarGlyph pillar={d.dayPillar} size="text-lg" /></td>
                        <td className="whitespace-nowrap px-2 py-2"><Zh>{OFFICER_INFO[d.officer].hanzi}</Zh> {cell(d, "officer_match")}</td>
                        <td className="whitespace-nowrap px-2 py-2">{d.support.length ? <><Zh>{d.support.map((s) => SUPPORT[s]).join(" ")}</Zh> {cell(d, "favourable_or_gui_ren")}</> : none}</td>
                        <td className="whitespace-nowrap px-2 py-2"><Zh>{d.reasons.includes("huang_dao") ? "黄" : "黑"}</Zh> {cell(d, "huang_dao") ?? cell(d, "hei_dao")}</td>
                        <td className="px-2 py-2">{cell(d, "sui_po") ?? none}</td>
                        <td className="whitespace-nowrap px-2 py-2"><Zh>{shiChenHanzi(w.branch, w.part)}</Zh> <Zh className={w.qimenSignal === "green" ? "text-[var(--ok-fg)]" : "text-ink-soft"}>{w.matterDoor ? QIMEN_DOOR_INFO[w.matterDoor].hanzi : "无门"}</Zh> <span className="tabular-nums text-ink-soft">+{w.score}</span></td>
                        <td className="px-2 py-2 font-medium tabular-nums">{d.total}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-xs text-ink-soft">
              <p>Total is the day plus its best hour: +{SCORES.windowHuangDaoAndQimen} for a <Zh>黄道</Zh> hour with favourable Qimen, +{SCORES.windowGuiRen} for a <Zh>贵人</Zh> hour. The points are this app&rsquo;s choice.</p>
              {result.others.length > 0 && <button type="button" onClick={() => setAll(!all)} className="text-sm text-ink underline underline-offset-2">{all ? "Show the top 10" : `Show all ${rank.size}`}</button>}
            </div>
          </section>

          <section aria-labelledby="day-h" className="space-y-4 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5 text-sm">
            <h2 id="day-h" className="flex flex-wrap items-baseline gap-x-2" aria-live="polite"><PillarGlyph pillar={shown.dayPillar} size="text-2xl" /><span className="font-medium">{fmtDate(shown.date, true)}</span></h2>
            <DayDetail day={shown} zone={zone} />
            <div className="space-y-3 border-t border-hairline pt-4">
              <label htmlFor="own-date" className="flex items-baseline gap-2"><Zh serif className="text-xl">自断</Zh><span className="text-ink-soft">Your reading, saved as the entry&rsquo;s notes</span></label>
              <textarea ref={readingRef} id="own-date" rows={3} className={inputClass} disabled={isSaved} value={notes[key] ?? ""} onChange={(e) => setNotes({ ...notes, [key]: e.target.value })} placeholder="What you weigh differently" />
              <Button disabled={isSaved} onClick={() => onSave(shown, { notes: notes[key]?.trim() || null })}>{isSaved ? "Saved to journal" : "Save to journal"}</Button>
            </div>
          </section>
        </div>
      )}

      {stacked && open && shown && key === picked && (
        <BottomSheet label={`#${rank.get(key)} · ${fmtDate(shown.date, true)}`} itemName="date" onPrevious={() => stepDate(-1)} onNext={() => stepDate(1)} onClose={() => setOpen(false)}>
          <div className="space-y-4 text-sm">
            <DayDetail day={shown} zone={zone} />
            <button type="button" className="min-h-11 underline underline-offset-2" onClick={() => { setOpen(false); readingRef.current?.scrollIntoView({ block: "center" }); readingRef.current?.focus({ preventScroll: true }); }}>
              {isSaved ? "See your saved reading" : "Write your reading or save this date"}
            </button>
          </div>
        </BottomSheet>
      )}

      {result.excluded.length > 0 && (
        <section aria-labelledby="excluded-h">
          <h2 id="excluded-h" className="mb-3 flex items-baseline gap-2"><Zh serif className="text-xl">不取</Zh><span className="text-sm text-ink-soft">Ruled out before scoring, {result.excluded.length} of {result.scanned} days</span></h2>
          <ul className="grid gap-x-8 text-sm md:grid-cols-2">
            {result.excluded.map((e) => (
              <li key={dateKey(e.date)} className="grid grid-cols-[5.5rem_3rem_1fr] items-baseline gap-x-2 border-b border-hairline py-1.5">
                <span>{fmtDate(e.date)}</span><PillarGlyph pillar={e.dayPillar} size="text-base" />
                <span>{e.reasons.map((r, i) => <span key={r}>{i > 0 && ", "}<Zh>{EXCLUDED[r][0]}</Zh> <span className="text-ink-soft">{EXCLUDED[r][1]}</span></span>)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function DayDetail({ day, zone }: { day: ScoredDay; zone: string }) {
  return (
    <>
      <DateWorking day={day} zone={zone} narrow />
      <p className="text-xs text-ink-soft"><Zh>方位</Zh> Facing: {day.windows.map((w) => `${formatRange(w.startEpochMs, w.endEpochMs, zone)} ${w.direction ? DIRECTION_NAME[PALACE_INFO[w.direction.facing].direction]!.toLowerCase() : "none favourable"}`).join(" · ")}</p>
    </>
  );
}
