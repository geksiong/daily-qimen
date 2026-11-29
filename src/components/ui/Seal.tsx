import { Zh } from "./Zh";

interface SealProps {
  /** 1–4 hanzi. Four characters are set in a 2×2 grid, like a carved seal. */
  text: string;
  /** English meaning, used as the accessible name. */
  label: string;
  variant?: "solid" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = {
  sm: { box: "h-7 w-7", one: "text-base", grid: "text-[0.6rem]" },
  md: { box: "h-11 w-11", one: "text-2xl", grid: "text-[0.95rem]" },
  lg: { box: "h-16 w-16", one: "text-4xl", grid: "text-[1.4rem]" },
} as const;

/** 印章: a square cinnabar seal (UI §0.5). Cinnabar is brand/decoration only, never a status colour. */
export function Seal({ text, label, variant = "solid", size = "md", className = "" }: SealProps) {
  const chars = [...text];
  if (chars.length < 1 || chars.length > 4) throw new Error(`Seal takes 1–4 characters, got "${text}"`);
  const s = SIZES[size];
  const tone =
    variant === "solid"
      ? "bg-cinnabar text-cinnabar-ink"
      : "border-[1.5px] border-cinnabar text-cinnabar";

  // Traditional seal reading order: right column top→bottom, then left column.
  // "天时地利" → right column 天/时, left column 地/利 → rows: [地 天] [利 时].
  const grid = chars.length === 4 ? [chars[2], chars[0], chars[3], chars[1]] : null;

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={`inline-flex shrink-0 items-center justify-center rounded-[var(--radius-seal)] p-[3px] ${s.box} ${tone} ${className}`}
    >
      <Zh serif aria-hidden className="font-semibold leading-none">
        {grid ? (
          <span className={`grid grid-cols-2 gap-x-[1px] gap-y-[2px] ${s.grid}`}>
            {grid.map((c, i) => <span key={i}>{c}</span>)}
          </span>
        ) : chars.length === 1 ? (
          <span className={s.one}>{text}</span>
        ) : (
          <span className={`flex flex-col items-center ${s.grid}`}>{chars.map((c, i) => <span key={i}>{c}</span>)}</span>
        )}
      </Zh>
    </span>
  );
}
