"use client";

import { useState } from "react";
import { getSetting } from "@/db/repo";
import { PALACE_INFO, PALACE_RING, QIMEN_DEITY_INFO, QIMEN_DOORS, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEM_INFO, SAN_JI_MEN, type PalaceNumber, type QimenDoor, type Stem } from "@/engine/glossary";
import { AVOIDABLE, searchHours, type Avoidable, type HourMatch } from "@/engine/hourSearch";
import type { SchoolConfig } from "@/engine/schoolConfig";
import { instantToWall } from "@/engine/solarTime";
import { DIRECTION_NAME, FORMATION_LABEL, formatRange, shiChenHanzi } from "@/lib/format";
import { useData } from "../DataProvider";
import { dateKey, fmtDate } from "../dates/dates";
import { Button, Field, inputClass, Segmented } from "../ui/form";
import { Zh } from "../ui/Zh";

const WONDERS: readonly Stem[] = ["yi", "bing", "ding"];
const AVOID_LABEL: Record<Avoidable, { hanzi: string; english: string }> = {
  kong_wang: FORMATION_LABEL.kong_wang, men_po: FORMATION_LABEL.men_po, ji_xing: FORMATION_LABEL.ji_xing,
  fu_fan_yin: { hanzi: "伏吟 反吟", english: "Stagnation or Reversal" },
};
const PAGE = 20;
const toggle = <T,>(list: readonly T[], x: T): T[] => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

function Choices<T extends string>({ legend, hanzi, options, value, onChange }: {
  legend: string; hanzi: string; options: { value: T; hanzi: string; english: string }[]; value: readonly T[]; onChange(v: T[]): void;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{legend} <Zh className="font-normal text-ink-soft">{hanzi}</Zh></legend>
      <div className="flex flex-wrap gap-x-5">
        {options.map((o) => (
          <label key={o.value} className="flex min-h-11 items-center gap-2 text-sm md:min-h-8">
            <input type="checkbox" checked={value.includes(o.value)} onChange={() => onChange(toggle(value, o.value))} /><span><Zh>{o.hanzi}</Zh> <span className="text-ink-soft">{o.english}</span></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Finds double hours by what one palace holds (UI_UX §3.6). Practitioner only. */
export function HourSearch({ config, onPick }: { config: SchoolConfig; onPick(epochMs: number, palace: PalaceNumber): void }) {
  const { location, client } = useData();
  const [doors, setDoors] = useState<QimenDoor[]>([...SAN_JI_MEN]);
  const [stems, setStems] = useState<Stem[]>([...WONDERS]);
  const [palace, setPalace] = useState<PalaceNumber | null>(null);
  const [avoid, setAvoid] = useState<Avoidable[]>([...AVOIDABLE]);
  const [days, setDays] = useState<"7" | "14" | "30">("7");
  const [hours, setHours] = useState<"day" | "any">("day");
  const [found, setFound] = useState<HourMatch[] | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const zone = location.tz;

  /** Results always belong to the conditions on screen. */
  const change = <T,>(set: (v: T) => void) => (v: T) => { set(v); setFound(null); };
  const run = () => {
    const now = Date.now(), { year, month, day } = instantToWall(now, zone);
    const dayStart = (client ? client.read((db) => getSetting<"zi_2300" | "midnight">(db, "scrubber_day_start")) : null) ?? "zi_2300";
    setLimit(PAGE);
    setFound(searchHours({
      start: { year, month, day }, days: Number(days), daytimeOnly: hours === "day", notBeforeEpochMs: now,
      criteria: { doors, stems, palace, avoid }, place: { zone, longitude: location.lng, config, dayStart },
    }));
  };

  const shown = found?.slice(0, limit) ?? [];
  const byDate = Object.values(Object.groupBy(shown, (h) => dateKey(h.date))) as HourMatch[][];
  return (
    <details className="mt-4 rounded-[var(--radius-card)] border border-hairline p-5">
      <summary className="cursor-pointer text-sm font-medium"><Zh>择时</Zh> Find an hour by its chart</summary>
      <div className="mt-4 space-y-5">
        <p className="max-w-prose text-sm text-ink-soft">Lists the hours when one palace meets every condition below. It ignores your topic and birth chart, so a match is a starting point, not a verdict.</p>
        <Choices legend="Door is one of" hanzi="门" value={doors} onChange={change(setDoors)} options={QIMEN_DOORS.map((d) => ({ value: d, hanzi: QIMEN_DOOR_INFO[d].hanzi, english: QIMEN_DOOR_INFO[d].english.replace(" Door", "") }))} />
        <Choices legend="Heaven stem is one of" hanzi="三奇" value={stems} onChange={change(setStems)} options={WONDERS.map((s) => ({ value: s, hanzi: STEM_INFO[s].hanzi, english: STEM_INFO[s].pinyin }))} />
        <Choices legend="Leave out" hanzi="避" value={avoid} onChange={change(setAvoid)} options={AVOIDABLE.map((a) => ({ value: a, ...AVOID_LABEL[a] }))} />
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Direction" hanzi="方位" htmlFor="hs-palace">
            <select id="hs-palace" className={inputClass} value={palace ?? ""} onChange={(e) => change(setPalace)(e.target.value ? Number(e.target.value) as PalaceNumber : null)}>
              <option value="">Any direction</option>
              {PALACE_RING.map((p) => <option key={p} value={p}>{DIRECTION_NAME[PALACE_INFO[p].direction]} · {PALACE_INFO[p].hanzi}{p}</option>)}
            </select>
          </Field>
          <Field label="Search the next"><Segmented<"7" | "14" | "30"> name="Search range" value={days} onChange={change(setDays)} options={[{ value: "7", label: "7 days" }, { value: "14", label: "14" }, { value: "30", label: "30" }]} /></Field>
          <Field label="Times to offer"><Segmented<"day" | "any"> name="Times to offer" value={hours} onChange={change(setHours)} options={[{ value: "day", label: "7am–9pm" }, { value: "any", label: "Any hour" }]} /></Field>
        </div>
        <p className="text-xs text-ink-soft">With no door or no stem ticked, any will do.</p>
        <Button onClick={run}>Find hours</Button>

        <div aria-live="polite">
          {found && <p className="text-sm">{found.length ? `${found.length} hour${found.length === 1 ? "" : "s"} found. Select a palace to load its chart.` : "No hour matches. Try more days, more doors, or fewer things to leave out."}</p>}
        </div>
        {byDate.map((list) => (
          <section key={dateKey(list[0]!.date)}>
            <h3 className="border-b border-hairline pb-1 text-sm font-medium">{fmtDate(list[0]!.date)} <Zh className="font-normal text-ink-soft">{list[0]!.dayPillar.hanzi}日</Zh></h3>
            <ul className="divide-y divide-hairline">
              {list.map((h) => (
                <li key={h.window.startEpochMs} className="grid gap-x-4 py-1 text-sm sm:grid-cols-[13rem_1fr] sm:items-center">
                  <span className="tabular-nums">{formatRange(h.window.startEpochMs, h.window.endEpochMs, zone)} <Zh className="text-ink-soft">{shiChenHanzi(h.window.branch, h.window.part)} {h.dun === "yang" ? "阳" : "阴"}{h.ju}局</Zh></span>
                  <span className="flex flex-wrap gap-x-5">
                    {h.palaces.map((c) => (
                      <button key={c.palace} type="button" onClick={() => onPick(h.window.midEpochMs, c.palace)} className="min-h-11 text-left underline underline-offset-2 md:min-h-8">
                        {DIRECTION_NAME[PALACE_INFO[c.palace].direction]} <Zh>{[c.door && QIMEN_DOOR_INFO[c.door].hanzi, c.heavenStems.map((s) => STEM_INFO[s].hanzi).join(""), c.stars.map((s) => QIMEN_STAR_INFO[s].hanzi).join(""), c.deity && QIMEN_DEITY_INFO[c.deity].hanzi].filter(Boolean).join(" · ")}</Zh>
                      </button>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {found && found.length > limit && <Button variant="secondary" onClick={() => setLimit(limit + PAGE)}>Show more ({found.length - limit} left)</Button>}
      </div>
    </details>
  );
}
