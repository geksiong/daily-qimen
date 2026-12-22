"use client";

import { PALACE_INFO, QIMEN_DEITY_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, SAN_JI_MEN, STEM_INFO, type PalaceNumber } from "@/engine/glossary";
import type { QimenPlate } from "@/engine/qimenEngine";
import { Zh } from "../ui/Zh";

const LAYOUT: PalaceNumber[] = [4, 9, 2, 3, 5, 7, 8, 1, 6]; // Luo Shu, south at the top

/**
 * 九宫格: the Qimen plate drawn like a calligraphy practice sheet (UI_UX §0.1).
 * Highlights the Self and Matter palaces; `dimOthers` fades the rest (Advisor progressive disclosure).
 */
export function QimenGrid3x3({ plate, selfPalace, matterPalace, dimOthers = false, compact = false }: {
  plate: QimenPlate; selfPalace?: PalaceNumber; matterPalace?: PalaceNumber; dimOthers?: boolean; compact?: boolean;
}) {
  return (
    <div role="grid" aria-label="Qimen plate" className="grid grid-cols-3 overflow-hidden rounded-[var(--radius-card)] border border-hairline bg-paper-raised">
      {LAYOUT.map((p) => {
        const c = plate.palaces[p];
        const info = PALACE_INFO[p];
        const isSelf = p === selfPalace;
        const isMatter = p === matterPalace;
        const faded = dimOthers && !isSelf && !isMatter;
        const door = c.door ? QIMEN_DOOR_INFO[c.door] : null;
        const label = [
          `${info.english} palace ${p}, ${info.direction}`,
          c.deity && `deity ${QIMEN_DEITY_INFO[c.deity].english}`,
          c.stars.length && `star ${c.stars.map((s) => QIMEN_STAR_INFO[s].english).join(" and ")}`,
          door && door.english,
          `heaven ${c.heavenStems.map((s) => STEM_INFO[s].hanzi).join("")}, earth ${STEM_INFO[c.earthStem].hanzi}`,
          c.kongWang && `void from ${plate.voidBasis} pillar`, c.yiMa && `Travelling Horse from ${plate.horseBasis} pillar`, isSelf && "your palace", isMatter && "matter palace",
        ].filter(Boolean).join(", ");
        return (
          <div
            key={p}
            role="gridcell"
            aria-label={label}
            className={`relative border-hairline p-2 transition-opacity [&:nth-child(-n+6)]:border-b [&:not(:nth-child(3n))]:border-r ${
              compact ? "min-h-24" : "min-h-32 sm:p-3"
            } ${faded ? "opacity-35" : ""} ${isMatter ? "bg-[var(--ok-bg)]" : ""}`}
          >
            {/* faint 米字 guide lines */}
            <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full text-hairline" preserveAspectRatio="none" viewBox="0 0 100 100">
              <path d="M0 0L100 100M100 0L0 100M50 0V100M0 50H100" stroke="currentColor" strokeWidth="0.4" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" fill="none" />
            </svg>
            <div aria-hidden className="relative flex h-full flex-col justify-between gap-1 text-xs">
              <div className="flex items-start justify-between">
                <Zh className="text-ink-soft">{c.deity ? QIMEN_DEITY_INFO[c.deity].hanzi : ""}</Zh>
                <span className="flex gap-1">
                  {c.kongWang && <Zh title={`Void from the ${plate.voidBasis} pillar`} className="rounded-sm border border-ink-faint px-0.5 text-[0.65rem] text-ink-soft">空</Zh>}
                  {c.yiMa && <Zh title={`Travelling Horse from the ${plate.horseBasis} pillar`} className="rounded-sm border border-ink-faint px-0.5 text-[0.65rem] text-ink-soft">马</Zh>}
                </span>
              </div>
              <div className="flex items-end justify-between gap-1">
                <Zh className="text-ink">{c.stars.map((s) => QIMEN_STAR_INFO[s].hanzi.slice(1)).join("·")}</Zh>
                <Zh serif className="text-base font-semibold">{c.heavenStems.map((s) => STEM_INFO[s].hanzi).join("")}</Zh>
              </div>
              <div className="flex items-end justify-between gap-1">
                <Zh serif className={`text-base ${door && SAN_JI_MEN.includes(door.id) ? "font-semibold text-[var(--ok-fg)]" : "text-ink"}`}>
                  {door ? door.hanzi.slice(0, 1) : p === 5 ? "" : "—"}
                </Zh>
                <Zh serif className="text-base text-ink-soft">{STEM_INFO[c.earthStem].hanzi}</Zh>
              </div>
              <div className="flex items-center justify-between text-[0.6rem] text-ink-faint">
                <span><Zh>{info.hanzi}</Zh>{p}</span>
                <span>{isSelf ? "you" : isMatter ? "matter" : info.direction !== "C" ? info.direction : ""}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
