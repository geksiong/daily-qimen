"use client";

import { useState } from "react";
import { BRANCH_INFO, PALACE_INFO, QIMEN_DEITY_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEM_INFO } from "@/engine/glossary";
import type { Dun } from "@/engine/lookupTables";
import { pillarFromIndex } from "@/engine/tymeAdapter";
import { PALACE_LAYOUT } from "@/lib/palaceDetail";
import { qimenSteps } from "@/lib/qimenSteps";
import { Button, Field, inputClass, Segmented } from "../ui/form";
import { Zh } from "../ui/Zh";

const HOURS = Array.from({ length: 60 }, (_, i) => pillarFromIndex(i));

/** Builds a chart one layer at a time. Starts on the worked example, Yang Dun Ju 1 at a 乙丑 hour. */
export function QimenSteps() {
  const [dun, setDun] = useState<Dun>("yang");
  const [ju, setJu] = useState(1);
  const [hour, setHour] = useState(1);
  const [at, setAt] = useState(0);
  const { plate, steps } = qimenSteps(dun, ju, hour);
  const step = steps[at]!;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-4 sm:grid-cols-3 sm:items-end">
        <Field label="Dun" hanzi="遁"><Segmented<Dun> name="Dun" value={dun} onChange={setDun} options={[{ value: "yang", label: "Yang 阳" }, { value: "yin", label: "Yin 阴" }]} /></Field>
        <Field label="Ju" hanzi="局" htmlFor="qs-ju">
          <select id="qs-ju" className={inputClass} value={ju} onChange={(e) => setJu(Number(e.target.value))}>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n}>{n}</option>)}</select>
        </Field>
        <Field label="Hour pillar" hanzi="时柱" htmlFor="qs-hour">
          <select id="qs-hour" className={inputClass} value={hour} onChange={(e) => setHour(Number(e.target.value))}>
            {HOURS.map((p, i) => <option key={i} value={i}>{p.hanzi} {STEM_INFO[p.stem].pinyin} {BRANCH_INFO[p.branch].pinyin}</option>)}
          </select>
        </Field>
      </div>

      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div role="table" aria-label={`Chart after step ${at + 1}, south at the top`} className="grid grid-cols-3 overflow-hidden rounded-[var(--radius-card)] border border-hairline bg-paper-raised">
          {PALACE_LAYOUT.map((p) => {
            const c = plate.palaces[p], on = step.focus.includes(p);
            const lead = at === 1 && p === plate.leadPalace;
            return (
              <div key={p} role="cell" className={`flex h-32 min-w-0 flex-col border-hairline p-2 text-sm [&:nth-child(-n+6)]:border-b [&:not(:nth-child(3n))]:border-r ${on ? "ring-2 ring-inset ring-ink" : ""}`}>
                <div className="flex justify-between text-xs text-ink-soft"><span><Zh>{PALACE_INFO[p].hanzi}</Zh>{p}</span>
                  <span>{at >= 5 && <Zh>{c.kongWang && "空"}{c.yiMa && "马"}</Zh>}</span></div>
                <div className="flex-1 leading-snug">
                  {at >= 4 && c.deity && <Zh className="block text-ink-soft">{QIMEN_DEITY_INFO[c.deity].hanzi}</Zh>}
                  {at >= 2 && c.stars.length > 0 && <Zh className="block">{c.stars.map((s) => QIMEN_STAR_INFO[s].hanzi).join(" ")}</Zh>}
                  {at >= 3 && c.door && <Zh serif className="block text-lg">{QIMEN_DOOR_INFO[c.door].hanzi}</Zh>}
                  {lead && <Zh className="block text-ink-soft">{QIMEN_STAR_INFO[plate.zhiFuStar].hanzi}<br />{QIMEN_DOOR_INFO[plate.zhiShiDoor].hanzi}</Zh>}
                </div>
                <div className="flex justify-between text-xs"><span>{at >= 2 && c.heavenStems.length > 0 && <Zh>天 {c.heavenStems.map((s) => STEM_INFO[s].hanzi).join("")}</Zh>}</span><Zh>地 {STEM_INFO[c.earthStem].hanzi}</Zh></div>
              </div>
            );
          })}
        </div>

        <div className="space-y-4">
          <div aria-live="polite" className="space-y-2 md:min-h-60">
            <h3 className="flex flex-wrap items-baseline gap-x-2"><span className="text-sm text-ink-soft">Step {at + 1} of {steps.length}</span><Zh serif className="text-xl">{step.hanzi}</Zh><span className="font-medium">{step.title}</span></h3>
            {step.text.map((t) => <p key={t}>{t}</p>)}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" className="min-h-11" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</Button>
            <Button className="min-h-11" disabled={at === steps.length - 1} onClick={() => setAt(at + 1)}>Next step</Button>
            {at > 0 && <Button variant="ghost" className="min-h-11" onClick={() => setAt(0)}>Start again</Button>}
          </div>
        </div>
      </div>
    </div>
  );
}
