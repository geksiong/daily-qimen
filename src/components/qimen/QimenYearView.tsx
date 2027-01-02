"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import type { Profile } from "@/db/repo";
import { baziYearAt, pillarEnglish } from "@/engine/annualForecast";
import { BRANCH_INFO, PALACE_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEM_INFO, type PalaceNumber } from "@/engine/glossary";
import { computeNatal } from "@/engine/natal";
import { dayStemPalace } from "@/engine/qimenEngine";
import { castQimenYear, yearDoorDirections } from "@/engine/qimenYear";
import { DIRECTION_NAME, FORMATION_LABEL } from "@/lib/format";
import { PALACE_LAYOUT } from "@/lib/palaceDetail";
import { qimenYearAnswer } from "@/lib/qimenYearAnswer";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { CopyForAI } from "../CopyForAI";
import { Bilingual } from "../ui/Bilingual";
import { BottomSheet, keepInView } from "../ui/BottomSheet";
import { Button, Segmented } from "../ui/form";
import { Term } from "../ui/Term";
import { Zh } from "../ui/Zh";
import { AdvisorQimenPlate } from "./AdvisorQimenPlate";
import { PalacePanel } from "./PalacePanel";
import { QimenMingPan } from "./QimenMingPan";
import { PersonCard, PlainList } from "./QimenPlainParts";

const FIRST_YEAR = 1924, LAST_YEAR = 2103; // three full sixty-year cycles, as on Zodiac
const NUMERALS = "一二三四五六七八九";
const YUAN = { upper: "上元", middle: "中元", lower: "下元" } as const;

const Heading = ({ id, hanzi, children }: { id: string; hanzi: string; children: ReactNode }) => (
  <h2 id={id} className="flex items-baseline gap-2"><Zh serif className="text-xl">{hanzi}</Zh><span className="text-sm text-ink-soft">{children}</span></h2>
);
const place = (p: PalaceNumber) => <>{DIRECTION_NAME[PALACE_INFO[p].direction]} · <Zh>{PALACE_INFO[p].hanzi}</Zh>{p}</>;

/** The year's own chart (年家奇门, UI_UX §3.6a). It is the same for everyone and gives no verdict. */
export function QimenYearView({ profile, nowMs, zone, practitioner }: { profile: Profile; nowMs: number; zone: string; practitioner: boolean }) {
  const thisYear = baziYearAt(nowMs);
  const [picked, setPicked] = useState<number | null>(null);
  const [palace, setPalace] = useState<PalaceNumber | null>(null);
  const [fullPlate, setFullPlate] = useState(false);
  const stacked = !useMediaQuery("(min-width: 1400px)"), phone = !useMediaQuery("(min-width: 768px)");
  const plateRef = useRef<HTMLDivElement>(null);
  const closePalace = useCallback(() => setPalace(null), []);

  const year = picked ?? thisYear;
  const chart = useMemo(() => castQimenYear(year, profile.schoolConfig), [year, profile.schoolConfig]);
  const natal = useMemo(() => {
    try {
      return computeNatal({ date: profile.birthDate, time: profile.birthTime, zone: profile.birthTz, longitude: profile.birthLng, luckDirectionBasis: profile.luckDirectionBasis }, profile.schoolConfig).pillars;
    } catch { return null; }
  }, [profile]);

  const { plate, ju, pillars } = chart;
  const directions = yearDoorDirections(plate);
  const own = natal && [
    { hanzi: "日干", english: "Birth day stem", ...dayStemPalace(plate, natal.day.index) },
    { hanzi: "年命", english: "Birth year stem", ...dayStemPalace(plate, natal.year.index) },
  ];
  const patterns = [
    plate.starFuYin && { hanzi: "星伏吟", english: "Stars in Stagnation" },
    plate.starFanYin && { hanzi: "星反吟", english: "Stars in Reversal" },
    plate.doorFuYin && { hanzi: "门伏吟", english: "Doors in Stagnation" },
    plate.doorFanYin && { hanzi: "门反吟", english: "Doors in Reversal" },
  ].filter((x): x is { hanzi: string; english: string } => Boolean(x));
  const date = (ms: number) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: zone }).format(ms);

  const shown = palace ?? own?.[0]!.palace ?? plate.zhiFuPalace;
  const openPalace = (p: PalaceNumber) => {
    setPalace(stacked && p === palace ? null : p);
    if (stacked) keepInView(plateRef.current?.querySelector(`[data-palace="${p}"]`));
  };
  const stepPalace = (by: number) => openPalace(PALACE_LAYOUT[(PALACE_LAYOUT.indexOf(shown) + by + 9) % 9]!);
  const arrow = (target: number, label: string, icon: ReactNode) => (
    <Button variant="secondary" aria-label={`${label}, ${target}`} disabled={target < FIRST_YEAR || target > LAST_YEAR} onClick={() => setPicked(target)}>{icon}</Button>
  );

  const lit = new Set(stacked ? (palace ? [palace] : []) : [shown]);
  const full = practitioner && (!phone || fullPlate);

  const reading = (
    <div className="space-y-8 text-sm">
      <section aria-labelledby="year-doors" className="space-y-3">
        <Heading id="year-doors" hanzi="吉门方位">Directions with a lucky door</Heading>
        <ul className="divide-y divide-hairline border-y border-hairline">
          {directions.map((d) => (
            <li key={d.door} className="py-2.5">
              <p className="font-medium">{place(d.palace)} · <Term id={d.door} /></p>
              <p className="mt-0.5 text-ink-soft">
                {QIMEN_DOOR_INFO[d.door].meaning}
                {d.wonders.length > 0 && <> With <Zh>{d.wonders.map((s) => STEM_INFO[s].hanzi).join(" ")}</Zh>, one of the Three Wonders <Zh>三奇</Zh>, which the old texts count as helpful.</>}
                {d.faults.length > 0 && <> Weakened by {d.faults.map((f, i) => <span key={f}>{i > 0 && ", "}{FORMATION_LABEL[f].english.toLowerCase()} <Zh>{FORMATION_LABEL[f].hanzi}</Zh></span>)}.</>}
              </p>
            </li>
          ))}
        </ul>
        {patterns.length > 0 && <p>Across the whole chart: {patterns.map((x) => <span key={x.hanzi} className="mr-3 inline-block"><Bilingual hanzi={x.hanzi} english={x.english} /></span>)}</p>}
        <p className="text-xs text-ink-soft">These describe the year as a background. For a particular day or hour, use Today or a moment chart.</p>
      </section>
      {own && (
        <section aria-labelledby="year-own" className="space-y-3">
          <Heading id="year-own" hanzi="本人落宫">Where you fall this year</Heading>
          <dl className="divide-y divide-hairline border-y border-hairline">
            {own.map((o) => {
              const cell = plate.palaces[o.palace];
              return (
                <div key={o.hanzi} className="grid grid-cols-[7.5rem_1fr] gap-x-3 py-2.5">
                  <dt><Zh className="font-medium">{o.hanzi}</Zh><span className="block text-xs text-ink-soft">{o.english}</span></dt>
                  <dd>
                    <Zh>{STEM_INFO[o.stem].hanzi}</Zh>{o.stem !== o.plateStem && <> (as <Zh>{STEM_INFO[o.plateStem].hanzi}</Zh>)</>} in {place(o.palace)}
                    <span className="mt-0.5 block text-ink-soft">
                      {cell.door ? <Term id={cell.door} /> : "No door"}{cell.stars.map((s) => <span key={s}> · <Term id={s} /></span>)}{cell.deity && <> · <Term id={cell.deity} /></>}
                    </span>
                  </dd>
                </div>
              );
            })}
          </dl>
          <p className="text-xs text-ink-soft">Practitioners differ on which stem stands for a person in a yearly chart, so both are listed. The plate marks {full ? "both" : "the day stem"}.</p>
        </section>
      )}
    </div>
  );

  const plateBlock = (
    <div className={practitioner ? "grid gap-6 min-[1400px]:grid-cols-[minmax(0,1fr)_24rem] min-[1400px]:items-start" : "space-y-8"}>
      <div ref={plateRef} className="min-w-0 scroll-mt-28 space-y-3">
        {practitioner && phone && <Segmented<"main" | "full"> name="Plate" value={fullPlate ? "full" : "main"} onChange={(v) => setFullPlate(v === "full")} options={[{ value: "main", label: "Main symbols" }, { value: "full", label: "Full plate" }]} />}
        {full
          ? <QimenMingPan chart={chart} source="year" zone={zone} title="奇门年盘 · Yearly chart" people={own?.map(({ palace: at, hanzi, english }) => ({ palace: at, hanzi, english: english.toLowerCase() }))} highlighted={lit} picked={stacked ? palace : shown} onPick={openPalace} />
          : <AdvisorQimenPlate plate={plate} selfPalace={own?.[0]!.palace} {...(practitioner && { highlighted: lit, onPick: openPalace })} />}
        <p className="text-xs text-ink-soft">{practitioner && "Select a palace for its details. "}<Zh>空</Zh> void · <Zh>马</Zh> Travelling Horse. <Link href="/learn/qimen/#reading" className="underline underline-offset-2">How to read a plate</Link></p>
      </div>
      {practitioner && !stacked && <PalacePanel chart={chart} palace={shown} source="year" />}
    </div>
  );

  const cast = (
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs text-ink-soft">
        <dt>Year pillar</dt><dd><Zh className="text-ink">{pillars.year.hanzi}</Zh>, from Li Chun <Zh>立春</Zh></dd>
        <dt>Ju</dt><dd><Zh className="text-ink">阴遁{NUMERALS[ju.ju - 1]}局</Zh> · <Zh>{YUAN[ju.yuan]}</Zh>, the same for every year from {ju.from} to {ju.to}</dd>
        <dt>Lead</dt>
        <dd>
          <Zh className="text-ink">{plate.xunShou.hanzi}</Zh> hides <Zh className="text-ink">{STEM_INFO[plate.xunShou.hiddenYi].hanzi}</Zh> ·{" "}
          <Zh className="text-ink">值符{QIMEN_STAR_INFO[plate.zhiFuStar].hanzi}</Zh> → {plate.zhiFuPalace} ·{" "}
          <Zh className="text-ink">值使{QIMEN_DOOR_INFO[plate.zhiShiDoor].hanzi}</Zh> → {plate.zhiShiPalace}
        </dd>
        <dt>Void, Horse</dt><dd><Zh className="text-ink">{plate.kongWang.map((b) => BRANCH_INFO[b].hanzi).join(" ")}</Zh> · <Zh className="text-ink">{BRANCH_INFO[plate.horse].hanzi}</Zh>, from the year pillar</dd>
        <dt>Settings</dt><dd>Layout, centre borrowing and deities follow your Qimen settings. The Ju method, Void and Horse settings and True Solar Time do not apply.</dd>
      </dl>
  );

  const answer = qimenYearAnswer(plate, own?.[0]!.palace ?? null);
  const plain = (
    <div className="space-y-8">
      {answer.you && <PersonCard label={`For you in ${year}`} you={answer.you} />}
      <PlainList id="year-directions" title={`Helpful directions in ${year}`} intro="When you can choose where to go or which way to face, lean towards these."
        rows={answer.directions.map((d) => ({ name: d.direction, text: d.goodFor, note: d.notes.join(" ") }))} />
      {answer.overall && <p className="text-sm">{answer.overall}</p>}
      <p className="text-sm text-ink-soft">
        Suggestions are in this app&rsquo;s own words, and describe the year as a whole. For a particular day, use <Link href="/" className="underline underline-offset-2">Today</Link>. For
        building work, check the directions to leave alone in your <Link href={`/bazi/forecast/?year=${year}`} className="underline underline-offset-2">annual forecast</Link>.
      </p>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <nav aria-label="Chart year" className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {arrow(year - 1, "Previous year", <ChevronLeft className="h-4 w-4" aria-hidden />)}
          <span className="min-w-14 text-center text-lg tabular-nums" aria-live="polite">{year}</span>
          {arrow(year + 1, "Next year", <ChevronRight className="h-4 w-4" aria-hidden />)}
          <span className="text-sm text-ink-soft">{pillarEnglish(pillars.year)} <Zh>{pillars.year.hanzi}</Zh>, {date(chart.startEpochMs)} to {date(chart.endEpochMs)}</span>
          {year !== thisYear && <Button variant="ghost" className="underline underline-offset-2" onClick={() => setPicked(null)}>Back to {thisYear}</Button>}
        </nav>
        <p className="text-sm text-ink-soft">One chart for the whole year, the same for everyone. <Link href="/learn/qimen/#yearly" className="underline underline-offset-2">How a yearly chart works</Link></p>
      </div>

      {practitioner ? <>{plateBlock}{reading}</> : plain}
      <CopyForAI screen="qimen" intent="general" question={`Please interpret the yearly Qimen chart for ${year}.`}
        payload={{ qimen_year: { ...chart, door_directions: directions, ...(own && { birth_day_stem_palace: own[0]!.palace, birth_year_stem_palace: own[1]!.palace }) } }} />
      <details className="border-t border-hairline pt-4">
        <summary className="cursor-pointer text-sm font-medium">{practitioner ? "How this chart was cast" : "See the plate and how it was read"}</summary>
        <div className="mt-4 space-y-8">{!practitioner && <>{plateBlock}{reading}</>}{cast}</div>
      </details>
      {practitioner && stacked && palace && (
        <BottomSheet label={`Palace ${palace}`} itemName="palace" onPrevious={() => stepPalace(-1)} onNext={() => stepPalace(1)} onClose={closePalace}>
          <PalacePanel bare chart={chart} palace={palace} source="year" />
        </BottomSheet>
      )}
    </div>
  );
}
