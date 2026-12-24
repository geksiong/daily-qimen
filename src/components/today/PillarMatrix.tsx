import { SLOT_LABEL } from "@/content/interactionCopy";
import { tenGodOf, type Slot } from "@/engine/baziEngine";
import { BRANCH_INFO, STEM_INFO, TEN_GOD_INFO } from "@/engine/glossary";
import { luckIndexAt } from "@/engine/annualForecast";
import type { Natal } from "@/engine/natal";
import type { TodayModel } from "@/engine/today";
import { hiddenStemsOf, type Pillar } from "@/engine/tymeAdapter";
import { Zh } from "../ui/Zh";

const NATAL: Slot[] = ["hour", "day", "month", "year"];
interface Column { key: string; hanzi: string; english: string; pillar: Pillar | null }

/** Natal pillars beside the luck, year, month, day and hour in effect, aligned so stems and branches read across. */
export function PillarMatrix({ model: m, natal, epochMs, highlighted, picked, onPick }: {
  model: TodayModel; natal: Natal; epochMs: number; highlighted: ReadonlySet<string>; picked: string | null; onPick(key: string): void;
}) {
  const luck = luckIndexAt(natal.luck, epochMs);
  const p = m.chart.pillars;
  const groups: { title: string; hanzi: string; columns: Column[] }[] = [
    { title: "Natal", hanzi: "命局", columns: NATAL.map((s) => ({ key: `natal.${s}`, hanzi: SLOT_LABEL[s][0].slice(0, 1), english: SLOT_LABEL[s][1], pillar: natal.pillars[s] })) },
    { title: "In effect", hanzi: "岁运", columns: [
      { key: "transit.luck", hanzi: "大运", english: "Luck", pillar: luck >= 0 ? natal.luck.pillars[luck]!.pillar : null },
      { key: "transit.year", hanzi: "流年", english: "Year", pillar: p.year },
      { key: "transit.month", hanzi: "流月", english: "Month", pillar: p.month },
      { key: "transit.day", hanzi: "流日", english: "Day", pillar: m.almanac.dayPillar },
      { key: "transit.hour", hanzi: "流时", english: "Hour", pillar: p.hour },
    ] },
  ];
  const dm = natal.pillars.day.stem;
  return (
    <div className="grid gap-4 md:grid-cols-[4fr_5fr]">
      {groups.map((g) => (
        <div key={g.title} role="group" aria-label={`${g.title} pillars`}>
          <p className="mb-1.5 text-xs text-ink-soft"><Zh className="text-ink">{g.hanzi}</Zh> {g.title}</p>
          <div className={`grid gap-1 sm:gap-1.5 ${g.columns.length === 5 ? "grid-cols-5" : "grid-cols-4"}`}>
            {g.columns.map((c) => c.pillar ? (
              <button key={c.key} type="button" onClick={() => onPick(c.key)} aria-pressed={picked === c.key}
                aria-label={`${g.title} ${c.english.toLowerCase()} pillar ${c.pillar.hanzi}: ${STEM_INFO[c.pillar.stem].english}, ${BRANCH_INFO[c.pillar.branch].animal}. Show its evidence`}
                className={`rounded-[var(--radius-card)] border flex flex-col items-center justify-start bg-paper-raised px-0.5 py-2 text-center hover:border-ink-faint ${picked === c.key || highlighted.has(c.key) ? "border-ink ring-1 ring-ink" : "border-hairline"}`}>
                <span className="block text-xs text-ink-soft"><Zh>{c.hanzi}</Zh></span>
                <Zh className="mt-1 block text-xs text-ink-soft">{c.key === "natal.day" ? "日主" : TEN_GOD_INFO[tenGodOf(dm, c.pillar.stem)].hanzi}</Zh>
                <Zh serif className={`el-${STEM_INFO[c.pillar.stem].element} block text-2xl font-semibold leading-tight sm:text-3xl`}>{STEM_INFO[c.pillar.stem].hanzi}</Zh>
                <Zh serif className={`el-${BRANCH_INFO[c.pillar.branch].element} block text-2xl font-semibold leading-tight sm:text-3xl`}>{BRANCH_INFO[c.pillar.branch].hanzi}</Zh>
                <span className="mt-1 block text-xs leading-snug">
                  {hiddenStemsOf(c.pillar.branch).map((h) => <Zh key={h.stem} className="block whitespace-nowrap"><span className={`el-${STEM_INFO[h.stem].element}`}>{STEM_INFO[h.stem].hanzi}</span><span className="text-ink-soft">{TEN_GOD_INFO[tenGodOf(dm, h.stem)].hanzi}</span></Zh>)}
                </span>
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
