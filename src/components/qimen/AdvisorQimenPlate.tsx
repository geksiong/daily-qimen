"use client";

import { PALACE_INFO, QIMEN_DEITY_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEM_INFO, type PalaceNumber } from "@/engine/glossary";
import type { QimenPlate } from "@/engine/qimenEngine";
import { usePreferences } from "../PreferencesProvider";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";

const LAYOUT: PalaceNumber[] = [4, 9, 2, 3, 5, 7, 8, 1, 6];

/** Simple nine-palace plate for Advisor, Today and Learn. English first in Advisor mode, hanzi first in Practitioner mode. */
export function AdvisorQimenPlate({ plate, selfPalace, matterPalace, secondaryPalaces = [], highlighted, onPick }: {
  plate: QimenPlate;
  selfPalace?: PalaceNumber;
  matterPalace?: PalaceNumber;
  secondaryPalaces?: readonly PalaceNumber[];
  /** Palaces to outline, e.g. those behind a selected piece of evidence. */
  highlighted?: ReadonlySet<PalaceNumber>;
  /** Makes each palace selectable. */
  onPick?(p: PalaceNumber): void;
}) {
  const { mode } = usePreferences();
  const hanziFirst = mode === "practitioner";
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
        const isSecondary = secondaryPalaces.includes(p);
        const lit = highlighted?.has(p) ?? false;
        const dim = !onPick && matterPalace !== undefined && !isMatter && !isSelf && !isSecondary;
        return (
          <div key={p} role="gridcell"
            aria-label={`${info.english} palace ${p}, ${info.direction}; ${door?.english ?? "no door"}; ${deity?.english ?? "no deity"}; ${stars.map((s) => s.english).join(" and ") || "no star"}; heaven ${heaven || "none"}; earth ${earth}${cell.kongWang ? `; void from ${plate.voidBasis} pillar` : ""}${cell.yiMa ? `; Travelling Horse from ${plate.horseBasis} pillar` : ""}${isMatter ? "; matter palace" : ""}${isSecondary ? "; secondary matter palace" : ""}${isSelf ? "; your palace" : ""}`}
            onClick={onPick && (() => onPick(p))}
            className={`${onPick ? "cursor-pointer" : ""} ${lit ? "ring-2 ring-inset ring-ink" : ""} min-h-36 min-w-0 border-hairline p-2 transition-opacity sm:min-h-40 sm:p-3 [&:nth-child(-n+6)]:border-b [&:not(:nth-child(3n))]:border-r ${isMatter ? "bg-[var(--ok-bg)]" : ""} ${dim ? "opacity-60" : ""}`}>
            <div className="flex items-start justify-between gap-1 text-[.68rem] font-semibold text-ink-soft sm:text-xs">
              <span>{info.direction === "C" ? "Center" : info.direction} <Zh className="font-normal">{info.hanzi}</Zh></span>
              {onPick
                ? <button type="button" aria-pressed={lit} aria-label={`Show evidence for palace ${p}`} onClick={(e) => { e.stopPropagation(); onPick(p); }} className="-m-1 min-w-6 p-1 underline underline-offset-2">{p}</button>
                : <span>{p}</span>}
            </div>
            <div className="mt-2 flex items-center justify-between gap-1 text-sm font-semibold leading-tight text-ink sm:text-base">
              {hanziFirst ? <>
                <Zh serif className="text-xl font-semibold sm:text-2xl">{door?.hanzi ?? "—"}</Zh>
                <span className="text-right text-[.65rem] font-normal text-ink-soft sm:text-xs">{door?.english ?? "No door"}</span>
              </> : <>
                <span>{door?.english ?? "No door"}</span>
                <Zh serif className="text-xl font-semibold sm:text-2xl">{door?.hanzi.slice(0, 1) ?? "—"}</Zh>
              </>}
            </div>
            <div className="mt-2 space-y-1 text-[.65rem] leading-snug text-ink-soft sm:text-xs">
              {deity && <div>{!hanziFirst && "Deity · "}<Bilingual hanzi={deity.hanzi} english={deity.english} /></div>}
              {stars.length > 0 && <div>{!hanziFirst && "Star · "}<Bilingual hanzi={stars.map((s) => s.hanzi).join("·")} english={stars.map((s) => s.english).join(" · ")} /></div>}
            </div>
            <div className="mt-2 flex flex-wrap justify-between gap-x-2 border-t border-hairline pt-1 text-[.65rem] text-ink-soft sm:text-xs">
              <span>{hanziFirst ? <Zh>天</Zh> : "Heaven"} <Zh className="font-semibold text-ink">{heaven || "—"}</Zh></span>
              <span>{hanziFirst ? <Zh>地</Zh> : "Earth"} <Zh className="font-semibold text-ink">{earth}</Zh></span>
            </div>
            {(cell.kongWang || cell.yiMa || isMatter || isSelf || isSecondary) && <div className="mt-1 flex flex-wrap gap-x-2 text-[.6rem] font-medium text-ink-soft sm:text-[.7rem]">
              {isMatter && <span className="text-[var(--ok-fg)]">{hanziFirst && <Zh>用神</Zh>} Matter</span>}
              {isSecondary && <span>{hanziFirst && <Zh>次用神</Zh>} Secondary</span>}
              {isSelf && <span>{hanziFirst && <Zh>日干</Zh>} You</span>}
              {cell.kongWang && <span title={`Void from the ${plate.voidBasis} pillar`}>Void <Zh>空</Zh> · {plate.voidBasis}</span>}
              {cell.yiMa && <span title={`Travelling Horse from the ${plate.horseBasis} pillar`}>Horse <Zh>马</Zh> · {plate.horseBasis}</span>}
            </div>}
          </div>
        );
      })}
    </div>
  );
}
