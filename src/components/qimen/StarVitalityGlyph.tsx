import type { StarVitality } from "@/engine/qimenStarVitality";

const POINTS: Record<StarVitality["dots"], [number, number][]> = {
  1: [[12, 8]],
  2: [[4, 8], [20, 8]],
  3: [[3, 4], [12, 12], [21, 4]],
  4: [[2, 10], [8, 4], [16, 10], [22, 4]],
  5: [[2, 12], [6, 5], [12, 3], [18, 5], [22, 12]],
};

export function StarVitalityGlyph({ dots }: { dots: StarVitality["dots"] }) {
  const points = POINTS[dots];
  const line = dots === 1 ? "4,8 20,8" : points.map(([x, y]) => `${x},${y}`).join(" ");
  return (
    <svg className="mingpan-star-vitality" viewBox="0 0 24 16" aria-hidden="true" focusable="false">
      <polyline points={line} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      {points.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="currentColor" />)}
    </svg>
  );
}
