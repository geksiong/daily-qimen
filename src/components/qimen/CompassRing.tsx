"use client";

import { PALACE_INFO, PALACE_RING, QIMEN_DOOR_INFO, type PalaceNumber } from "@/engine/glossary";
import type { QimenPlate } from "@/engine/qimenEngine";
import { DIRECTION_NAME } from "@/lib/format";

const ANGLE: Record<number, number> = { 1: 0, 8: 45, 3: 90, 4: 135, 9: 180, 2: 225, 7: 270, 6: 315 }; // clockwise from north

const polar = (r: number, deg: number, c = 150) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [c + r * Math.cos(a), c + r * Math.sin(a)] as const;
};
function sector(r1: number, r2: number, deg: number) {
  const [a, b] = [deg - 22.5, deg + 22.5];
  const p = [polar(r2, a), polar(r2, b), polar(r1, b), polar(r1, a)];
  return `M${p[0]![0]},${p[0]![1]} A${r2},${r2} 0 0 1 ${p[1]![0]},${p[1]![1]} L${p[2]![0]},${p[2]![1]} A${r1},${r1} 0 0 0 ${p[3]![0]},${p[3]![1]} Z`;
}

/** 罗盘: 8-direction ring with the facing direction and excluded sectors (UI_UX §0.5, §3 Tier 3). */
export function CompassRing({ plate, facing, excluded, excludedLabels }: {
  plate: QimenPlate;
  facing: PalaceNumber | null;
  excluded: readonly PalaceNumber[];
  /** e.g. { 7: "煞", 9: "五黄" } */
  excludedLabels: Partial<Record<PalaceNumber, string>>;
}) {
  const facingText = facing ? `Face ${DIRECTION_NAME[PALACE_INFO[facing].direction]}` : "No favourable direction this hour";
  return (
    <figure className="mx-auto w-full max-w-[320px]">
      <svg viewBox="0 0 300 300" role="img" aria-label={`${facingText}. Avoid ${excluded.map((p) => DIRECTION_NAME[PALACE_INFO[p].direction]).join(", ") || "nothing"}.`}>
        <circle cx="150" cy="150" r="140" fill="none" stroke="var(--hairline)" />
        <circle cx="150" cy="150" r="96" fill="none" stroke="var(--hairline)" />
        <circle cx="150" cy="150" r="58" fill="none" stroke="var(--hairline)" />
        {PALACE_RING.map((p) => {
          const deg = ANGLE[p]!;
          const isFacing = p === facing;
          const isExcluded = excluded.includes(p);
          const [lx, ly] = polar(119, deg);
          const [tx, ty] = polar(77, deg);
          return (
            <g key={p}>
              <path
                d={sector(96, 140, deg)}
                fill={isFacing ? "var(--ok-bg)" : isExcluded ? "var(--bad-bg)" : "transparent"}
                stroke="var(--hairline)"
              />
              <text x={lx} y={ly - 5} textAnchor="middle" fontSize="13" fontWeight={isFacing ? 700 : 500}
                fill={isFacing ? "var(--ok-fg)" : isExcluded ? "var(--bad-fg)" : "var(--ink)"}>
                {PALACE_INFO[p].direction}
              </text>
              <text x={lx} y={ly + 12} textAnchor="middle" fontSize="11" lang="zh-Hans" fill="var(--ink-soft)" style={{ fontFamily: "var(--font-zh)" }}>
                {isExcluded && excludedLabels[p] ? excludedLabels[p] : PALACE_INFO[p].directionHanzi}
              </text>
              <text x={tx} y={ty + 6} textAnchor="middle" fontSize="18" fill="var(--ink-faint)">{PALACE_INFO[p].trigramGlyph}</text>
            </g>
          );
        })}
        {facing && (() => {
          const [x, y] = polar(52, ANGLE[facing]!);
          return <line x1="150" y1="150" x2={x} y2={y} stroke="var(--ok-fg)" strokeWidth="2.5" strokeLinecap="round" />;
        })()}
        <circle cx="150" cy="150" r="4" fill="var(--ink)" />
      </svg>
      <figcaption className="mt-2 text-center text-sm">
        <span className="font-medium">{facingText}</span>
        {facing && plate.palaces[facing].door ? (
          <span className="text-ink-soft"> · {QIMEN_DOOR_INFO[plate.palaces[facing].door!].english}</span>
        ) : null}
      </figcaption>
    </figure>
  );
}
