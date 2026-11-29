import { ELEMENTS, ELEMENT_INFO, type Element } from "@/engine/glossary";

// Classical arrangement: Fire at the top, then clockwise Earth, Metal, Water, Wood.
const ANGLE: Record<Element, number> = { fire: -90, earth: -18, metal: 54, water: 126, wood: 198 };
const R = 110;
const C = 160;
const pos = (e: Element) => {
  const a = (ANGLE[e] * Math.PI) / 180;
  return [C + R * Math.cos(a), C + R * Math.sin(a)] as const;
};

/** Shorten a segment so arrows stop at the node circles. */
function seg(from: Element, to: Element, pad = 30) {
  const [x1, y1] = pos(from);
  const [x2, y2] = pos(to);
  const d = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / d, uy = (y2 - y1) / d;
  return { x1: x1 + ux * pad, y1: y1 + uy * pad, x2: x2 - ux * pad, y2: y2 - uy * pad };
}

/** 五行: producing cycle (生) around the outside, controlling cycle (克) as the inner star. */
export function FiveElementsDiagram() {
  return (
    <figure className="mx-auto w-full max-w-[340px]">
      <svg viewBox="0 0 320 320" role="img"
        aria-label="Five Elements. Producing cycle: Wood feeds Fire, Fire makes Earth, Earth bears Metal, Metal carries Water, Water nourishes Wood. Controlling cycle: Wood parts Earth, Earth dams Water, Water quenches Fire, Fire melts Metal, Metal cuts Wood.">
        <defs>
          <marker id="arrow-gen" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--ok-fg)" />
          </marker>
          <marker id="arrow-ctl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--bad-fg)" />
          </marker>
        </defs>
        {ELEMENTS.map((e) => {
          const s = seg(e, ELEMENT_INFO[e].produces);
          return <line key={`g-${e}`} {...s} stroke="var(--ok-fg)" strokeWidth="2" markerEnd="url(#arrow-gen)" />;
        })}
        {ELEMENTS.map((e) => {
          const s = seg(e, ELEMENT_INFO[e].controls, 32);
          return <line key={`c-${e}`} {...s} stroke="var(--bad-fg)" strokeWidth="1.25" strokeDasharray="4 3" markerEnd="url(#arrow-ctl)" />;
        })}
        {ELEMENTS.map((e) => {
          const [x, y] = pos(e);
          return (
            <g key={e} className={`el-${e}`}>
              <circle cx={x} cy={y} r="26" fill="var(--el-bg)" stroke="currentColor" strokeWidth="1.5" />
              <text x={x} y={y + 2} textAnchor="middle" fontSize="20" fill="currentColor" lang="zh-Hans" className="font-zh-serif">{ELEMENT_INFO[e].hanzi}</text>
              <text x={x} y={y + 14} textAnchor="middle" fontSize="8" fill="currentColor">{ELEMENT_INFO[e].english}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 flex justify-center gap-5 text-xs text-ink-soft">
        <span><span className="text-[var(--ok-fg)]">⟶</span> produces <span lang="zh-Hans">生</span></span>
        <span><span className="text-[var(--bad-fg)]">⇢</span> controls <span lang="zh-Hans">克</span></span>
      </figcaption>
    </figure>
  );
}
