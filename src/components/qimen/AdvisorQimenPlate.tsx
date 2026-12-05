import { QIMEN_LIFE_TOPICS } from "@/content/qimenLifeTopics";
import { PALACE_INFO, QIMEN_DEITY_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEM_INFO, type PalaceNumber } from "@/engine/glossary";
import { qimenAgeRanges } from "@/engine/qimenAgeRanges";
import { instantToWall } from "@/engine/solarTime";
import type { QimenChart, QimenPlate } from "@/engine/qimenEngine";
import { Zh } from "../ui/Zh";

const LAYOUT: PalaceNumber[] = [4, 9, 2, 3, 5, 7, 8, 1, 6];

/** English-first plate retaining the Chinese symbols and stems from the original grid. */
export function AdvisorQimenPlate({ plate, selfPalace, matterPalace, birthChart, currentEpochMs }: {
  plate: QimenPlate;
  selfPalace?: PalaceNumber;
  matterPalace?: PalaceNumber;
  birthChart?: QimenChart;
  currentEpochMs?: number | null;
}) {
  const ageRanges = birthChart ? qimenAgeRanges(birthChart.pillars.year.branch) : null;
  const currentAge = birthChart && currentEpochMs != null
    ? instantToWall(currentEpochMs, birthChart.zone).year - instantToWall(birthChart.epochMs, birthChart.zone).year + 1
    : null;
  return (
    <div role="grid" aria-label="Qimen plate, south at the top" className="grid grid-cols-3 overflow-hidden rounded-[var(--radius-card)] border border-hairline bg-paper-raised">
      {LAYOUT.map((p) => {
        const cell = plate.palaces[p];
        const info = PALACE_INFO[p];
        const door = cell.door ? QIMEN_DOOR_INFO[cell.door] : null;
        const deity = cell.deity ? QIMEN_DEITY_INFO[cell.deity] : null;
        const stars = cell.stars.map((s) => QIMEN_STAR_INFO[s]);
        const heaven = cell.heavenStems.map((s) => STEM_INFO[s].hanzi).join("·");
        const earth = STEM_INFO[cell.earthStem].hanzi;
        const isMatter = p === matterPalace;
        const isSelf = p === selfPalace;
        const topics = birthChart && cell.door ? QIMEN_LIFE_TOPICS[cell.door] : null;
        const ageRange = ageRanges?.[p];
        const isCurrentAgeRange = ageRange && currentAge !== null && currentAge >= ageRange.start && currentAge <= ageRange.end;
        const dim = matterPalace !== undefined && !isMatter && !isSelf;
        return (
          <div key={p} role="gridcell"
            aria-label={`${info.english} palace ${p}, ${info.direction}${ageRange ? `; ages ${ageRange.start} to ${ageRange.end}${isCurrentAgeRange ? ", current age range" : ""}` : ""}${topics ? `; life topics ${topics.map((topic) => topic.english).join(", ")}` : ""}; ${door?.english ?? "no door"}; ${deity?.english ?? "no deity"}; ${stars.map((s) => s.english).join(" and ") || "no star"}; heaven ${heaven || "none"}; earth ${earth}${cell.kongWang ? `; void from ${plate.voidBasis} pillar` : ""}${cell.yiMa ? `; horse star from ${plate.horseBasis} pillar` : ""}${isMatter ? "; matter palace" : ""}${isSelf ? "; your palace" : ""}`}
            className={`min-h-36 min-w-0 border-hairline p-2 transition-opacity sm:min-h-40 sm:p-3 [&:nth-child(-n+6)]:border-b [&:not(:nth-child(3n))]:border-r ${isMatter ? "bg-[var(--ok-bg)]" : ""} ${dim ? "opacity-60" : ""}`}>
            <div className="flex items-start justify-between gap-1 text-[.68rem] font-semibold text-ink-soft sm:text-xs">
              <span>{info.direction === "C" ? "Center" : info.direction} <Zh className="font-normal">{info.hanzi}</Zh></span>
              <span>{p}</span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-1 text-sm font-semibold leading-tight text-ink sm:text-base">
              <span>{door?.english ?? "No door"}</span>
              <Zh serif className="text-xl font-semibold sm:text-2xl">{door?.hanzi.slice(0, 1) ?? "—"}</Zh>
            </div>
            <div className="mt-2 space-y-1 text-[.65rem] leading-snug text-ink-soft sm:text-xs">
              {deity && <div>Deity · {deity.english} <Zh className="text-ink">{deity.hanzi}</Zh></div>}
              {stars.length > 0 && <div>Star · {stars.map((s) => s.english).join(" · ")} <Zh className="text-ink">{stars.map((s) => s.hanzi).join("·")}</Zh></div>}
            </div>
            <div className="mt-2 flex flex-wrap justify-between gap-x-2 border-t border-hairline pt-1 text-[.65rem] text-ink-soft sm:text-xs">
              <span>Heaven <Zh className="font-semibold text-ink">{heaven || "—"}</Zh></span>
              <span>Earth <Zh className="font-semibold text-ink">{earth}</Zh></span>
            </div>
            {(cell.kongWang || cell.yiMa || isMatter || isSelf) && <div className="mt-1 flex flex-wrap gap-x-2 text-[.6rem] font-medium text-ink-soft sm:text-[.7rem]">
              {isMatter && <span className="text-[var(--ok-fg)]">Matter</span>}
              {isSelf && <span>You</span>}
              {cell.kongWang && <span title={`Void from the ${plate.voidBasis} pillar`}>Void <Zh>空</Zh></span>}
              {cell.yiMa && <span title={`Horse Star from the ${plate.horseBasis} pillar`}>Horse <Zh>马</Zh></span>}
            </div>}
            {(topics || ageRange) && <div className="mt-1 flex flex-wrap items-end justify-between gap-x-1 gap-y-0.5 text-[.65rem] sm:text-xs">
              {topics && <span className="text-ink-soft" title={topics.map((topic) => topic.english).join(" · ")}><Zh>{topics.map((topic) => topic.hanzi).join(" · ")}</Zh></span>}
              {ageRange && <span className="ml-auto font-semibold tabular-nums text-ink" title={`Ages ${ageRange.start}–${ageRange.end}${isCurrentAgeRange ? " · current age range" : ""}`}>{isCurrentAgeRange && <span className="mr-0.5 text-[var(--cinnabar)]" aria-hidden="true">★</span>}{ageRange.start}–{ageRange.end}</span>}
            </div>}
          </div>
        );
      })}
    </div>
  );
}
