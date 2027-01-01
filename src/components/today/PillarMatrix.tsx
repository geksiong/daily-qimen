import { SLOT_LABEL } from "@/content/interactionCopy";
import { LIFE_STAGE_INFO } from "@/content/lifeStageCopy";
import { lifeStageOf } from "@/engine/lifeStages";
import { tenGodOf, type Slot } from "@/engine/baziEngine";
import { BRANCH_INFO, STEM_INFO, TEN_GOD_INFO } from "@/engine/glossary";
import type { Natal } from "@/engine/natal";
import { hiddenStemsOf, type Pillar } from "@/engine/tymeAdapter";
import { Zh } from "../ui/Zh";

const NATAL: Slot[] = ["hour", "day", "month", "year"];
export interface PillarColumn { key: string; hanzi: string; english: string; pillar: Pillar | null }

const natalColumns = (natal: Natal): PillarColumn[] => NATAL.map((s) => ({ key: `natal.${s}`, hanzi: SLOT_LABEL[s][0].slice(0, 1), english: SLOT_LABEL[s][1], pillar: natal.pillars[s] }));
/** Every column in the order drawn. */
export const pillarColumns = (natal: Natal, inEffect: readonly PillarColumn[]): PillarColumn[] => [...natalColumns(natal), ...inEffect];

/** Natal pillars beside those in effect (luck, year and shorter), aligned so stems and branches read across. */
export function PillarMatrix({ natal, inEffect, highlighted, picked, onPick }: {
  natal: Natal; inEffect: readonly PillarColumn[]; highlighted: ReadonlySet<string>; picked: string | null; onPick(key: string): void;
}) {
  const groups: { title: string; hanzi: string; columns: readonly PillarColumn[] }[] = [
    { title: "Natal", hanzi: "命局", columns: natalColumns(natal) },
    { title: "In effect", hanzi: "岁运", columns: inEffect },
  ];
  const dm = natal.pillars.day.stem;
  return (
    <div className={`grid gap-4 ${inEffect.length === 5 ? "md:grid-cols-[4fr_5fr]" : "sm:grid-cols-[4fr_3fr]"}`}>
      {groups.map((g) => (
        <div key={g.title} role="group" aria-label={`${g.title} pillars`}>
          <p className="mb-1.5 text-xs text-ink-soft"><Zh className="text-ink">{g.hanzi}</Zh> {g.title}</p>
          <div className={`grid gap-1 sm:gap-1.5 ${{ 5: "grid-cols-5", 4: "grid-cols-4" }[g.columns.length] ?? "grid-cols-3"}`}>
            {g.columns.map((c) => c.pillar ? (
              <button key={c.key} type="button" data-pillar={c.key} onClick={() => onPick(c.key)} aria-pressed={picked === c.key}
                aria-label={`${g.title} ${c.english.toLowerCase()} pillar ${c.pillar.hanzi}: ${STEM_INFO[c.pillar.stem].english}, ${BRANCH_INFO[c.pillar.branch].animal}. Show its evidence`}
                className={`rounded-[var(--radius-card)] border flex flex-col items-center justify-start bg-paper-raised px-0.5 py-2 text-center hover:border-ink-faint ${picked === c.key || highlighted.has(c.key) ? "border-ink ring-1 ring-ink" : "border-hairline"}`}>
                <span className="block text-xs text-ink-soft"><Zh>{c.hanzi}</Zh></span>
                <Zh className="mt-1 block text-xs text-ink-soft">{c.key === "natal.day" ? "日主" : TEN_GOD_INFO[tenGodOf(dm, c.pillar.stem)].hanzi}</Zh>
                <Zh serif className={`el-${STEM_INFO[c.pillar.stem].element} block text-2xl font-semibold leading-tight sm:text-3xl`}>{STEM_INFO[c.pillar.stem].hanzi}</Zh>
                <Zh serif className={`el-${BRANCH_INFO[c.pillar.branch].element} block text-2xl font-semibold leading-tight sm:text-3xl`}>{BRANCH_INFO[c.pillar.branch].hanzi}</Zh>
                <span className="mt-1 block text-xs leading-snug">
                  {hiddenStemsOf(c.pillar.branch).map((h) => <Zh key={h.stem} className="block whitespace-nowrap"><span className={`el-${STEM_INFO[h.stem].element}`}>{STEM_INFO[h.stem].hanzi}</span><span className="text-ink-soft">{TEN_GOD_INFO[tenGodOf(dm, h.stem)].hanzi}</span></Zh>)}
                </span>
                <Zh className="mt-auto block pt-1.5 text-xs text-ink-soft">{LIFE_STAGE_INFO[lifeStageOf(dm, c.pillar.branch)].hanzi}</Zh>
              </button>
            ) : (
              <div key={c.key} className="rounded-[var(--radius-card)] border border-dashed border-hairline px-0.5 py-2 text-center text-xs text-ink-soft"><Zh>{c.hanzi}</Zh><span className="mt-4 block">{c.key === "transit.luck" ? "None yet" : "Unknown"}</span></div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
