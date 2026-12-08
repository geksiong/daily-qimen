/** Six hexagram lines, given from the bottom up, with an optional dot beside the moving line (1 = bottom). */
export function HexagramGlyph({ lines, movingLine }: { lines: readonly boolean[]; movingLine?: number }) {
  const centerY = (line: number) => 32 - line * 5;
  return (
    <svg className="mingpan-hex-glyph" viewBox="0 0 34 29" aria-hidden="true" focusable="false">
      {lines.map((yang, i) => {
        const y = centerY(i + 1) - 1.6;
        return yang
          ? <rect key={i} x="9" y={y} width="24" height="3.2" fill="currentColor" />
          : <g key={i} fill="currentColor"><rect x="9" y={y} width="10" height="3.2" /><rect x="23" y={y} width="10" height="3.2" /></g>;
      })}
      {movingLine !== undefined && <circle className="mingpan-hex-moving" cx="4" cy={centerY(movingLine)} r="1.9" />}
    </svg>
  );
}
