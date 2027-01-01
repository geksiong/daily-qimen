"use client";

import Link from "next/link";
import { useState } from "react";
import { INTERACTION_TEXT, POSITIVE_INTERACTIONS, SLOT_LABEL } from "@/content/interactionCopy";
import type { Interaction, Slot } from "@/engine/baziEngine";
import { LIFE_STAGE_INFO } from "@/content/lifeStageCopy";
import { lifeStageOf } from "@/engine/lifeStages";
import { BRANCH_INFO, ELEMENT_INFO, STEM_INFO, TEN_GOD_INFO } from "@/engine/glossary";
import type { Natal } from "@/engine/natal";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";

const ORDER: Slot[] = ["hour", "day", "month", "year"]; // traditional right-to-left reading, rendered left-to-right

function Arcs({ interactions, active, part }: { interactions: Interaction[]; active: number | null; part: "stem" | "branch" }) {
  // Columns at 12.5/37.5/62.5/87.5% of a 400-wide viewBox. Stem arcs sit above the pillars, branch arcs below.
  const x = (key: string) => 50 + ORDER.indexOf(key.split(".")[1] as Slot) * 100;
  if (!interactions.some((it) => it.members.filter((m) => m.part === part).length >= 2)) return <div className="h-3" />;
  return (
        <svg aria-hidden viewBox="0 0 400 48" className="block h-12 w-full" preserveAspectRatio="none">
          {interactions.map((it, i) => {
            const members = it.members.filter((m) => m.part === part);
            if (members.length < 2) return null;
            const xs = members.map((m) => x(m.key)).sort((a, b) => a - b);
            const lo = xs[0]!, hi = xs[xs.length - 1]!;
            const h = 12 + (hi - lo) / 10;
            const y0 = part === "stem" ? 46 : 2;
            const y1 = part === "stem" ? 46 - h : 2 + h;
            const on = active === null || active === i;
            return (
              <path key={i} d={`M${lo},${y0} C${lo},${y1} ${hi},${y1} ${hi},${y0}`} fill="none"
                stroke={POSITIVE_INTERACTIONS.has(it.type) ? "var(--ok-fg)" : "var(--bad-fg)"}
                strokeWidth={active === i ? 2.5 : 1.5} strokeDasharray={it.partial ? "4 3" : undefined} opacity={on ? 1 : 0.15}
                vectorEffect="non-scaling-stroke" />
            );
          })}
        </svg>
  );
}

/** The four pillars with Ten Gods, hidden stems and the relationships drawn between them, in both languages (Advisor's basis). */
export function NatalFigure({ natal }: { natal: Natal }) {
  const [active, setActive] = useState<number | null>(null);
  const a = natal.analysis, { interactions } = a;
  return (
    <div>
      <Arcs interactions={interactions} active={active} part="stem" />
      <div className="grid grid-cols-4 gap-2 sm:gap-4">
        {ORDER.map((s) => {
          const p = natal.pillars[s];
          const pa = a.pillars[s];
          return (
            <figure key={s} className={`rounded-[var(--radius-card)] border bg-paper-raised px-2 py-4 text-center ${s === "day" ? "border-ink-faint" : "border-hairline"} ${p ? "" : "border-dashed"}`}>
              <figcaption className="text-xs text-ink-soft"><Zh>{SLOT_LABEL[s][0]}</Zh> {SLOT_LABEL[s][1]}</figcaption>
              {p && pa ? (
                <>
                  <p className="mt-2 min-h-4 text-xs text-ink-soft">
                    <Zh>{pa.stemTenGod ? TEN_GOD_INFO[pa.stemTenGod].hanzi : "日主"}</Zh>
                    <span className="block">{pa.stemTenGod ? TEN_GOD_INFO[pa.stemTenGod].english : "Day Master"}</span>
                  </p>
                  <Zh serif className={`el-${STEM_INFO[p.stem].element} block text-4xl font-semibold leading-tight sm:text-5xl`}>{STEM_INFO[p.stem].hanzi}</Zh>
                  <Zh serif className={`el-${BRANCH_INFO[p.branch].element} block text-4xl font-semibold leading-tight sm:text-5xl`}>{BRANCH_INFO[p.branch].hanzi}</Zh>
                  <p className="mt-2 text-xs text-ink-soft">{STEM_INFO[p.stem].english} · {BRANCH_INFO[p.branch].animal}</p>
                  <p className="mt-2 flex flex-wrap justify-center gap-x-2 gap-y-0.5 text-xs">
                    {pa.hidden.map((h) => (
                      <span key={h.stem} className={`el-${STEM_INFO[h.stem].element}`}><Zh>{STEM_INFO[h.stem].hanzi}</Zh><Zh className="text-ink-soft">{TEN_GOD_INFO[h.tenGod].hanzi}</Zh><span className="block text-ink-soft">{TEN_GOD_INFO[h.tenGod].english}</span></span>
                    ))}
                  </p>
                  <p className="mt-2 border-t border-hairline pt-2 text-xs text-ink-soft"><Bilingual hanzi={LIFE_STAGE_INFO[lifeStageOf(a.dayMaster, p.branch)].hanzi} english={LIFE_STAGE_INFO[lifeStageOf(a.dayMaster, p.branch)].english} /></p>
                </>
              ) : <p className="py-10 text-xs text-ink-faint">Unknown</p>}
            </figure>
          );
        })}
      </div>
      <Arcs interactions={interactions} active={active} part="branch" />
      <p className="mt-3 text-xs text-ink-soft">The last line of each pillar is your Day Master&rsquo;s life stage there. <Link href="/learn/bazi/#life-stages" className="underline underline-offset-2">What that means</Link></p>
      <ul className="mt-4 flex flex-wrap gap-2 text-sm" onMouseLeave={() => setActive(null)}>
        {interactions.map((it, i) => {
          const t = INTERACTION_TEXT[it.type];
          const who = [...new Set(it.members.map((m) => SLOT_LABEL[m.key.split(".")[1] as Slot][1].toLowerCase()))].join(" + ");
          return (
            <li key={i}>
              <button type="button" onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(active === i ? null : i)} aria-pressed={active === i}
                className={`rounded-full px-3 py-1 ${POSITIVE_INTERACTIONS.has(it.type) ? "st-green" : "st-red"}`}>
                <Bilingual hanzi={t.hanzi} english={t.english} />{it.partial ? " (partial)" : ""}{it.element ? ` → ${ELEMENT_INFO[it.element].english}` : ""} · {who}
              </button>
            </li>
          );
        })}
        {interactions.length === 0 && <li className="text-ink-soft">No clashes, combinations or punishments between your pillars.</li>}
      </ul>
      {active !== null && interactions[active] && <p className="mt-3 text-sm text-ink-soft" aria-live="polite">{INTERACTION_TEXT[interactions[active]!.type].meaning}</p>}
    </div>
  );
}
