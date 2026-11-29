import { BRANCH_INFO, STEM_INFO } from "@/engine/glossary";
import type { Pillar } from "@/engine/tymeAdapter";
import { Zh } from "./ui/Zh";

interface PillarCardProps {
  /** e.g. "年" */
  hanziLabel: string;
  englishLabel: string;
  pillar: Pillar | null;
  emphasis?: boolean;
}

/** Stem over branch in large serif hanzi, tinted by element (UI §0.5). */
export function PillarCard({ hanziLabel, englishLabel, pillar, emphasis = false }: PillarCardProps) {
  const stem = pillar ? STEM_INFO[pillar.stem] : null;
  const branch = pillar ? BRANCH_INFO[pillar.branch] : null;

  return (
    <figure
      className={`flex flex-col items-center rounded-[var(--radius-card)] border bg-paper-raised px-3 py-4 ${
        emphasis ? "border-ink-faint" : "border-hairline"
      } ${pillar ? "" : "border-dashed"}`}
    >
      <figcaption className="mb-3 flex items-baseline gap-1 text-xs text-ink-soft">
        <Zh>{hanziLabel}</Zh>
        <span>{englishLabel}</span>
      </figcaption>
      {stem && branch ? (
        <>
          <Zh serif className={`el-${stem.element} text-4xl font-semibold leading-tight sm:text-5xl`} aria-label={`${stem.english}`}>
            {stem.hanzi}
          </Zh>
          <Zh serif className={`el-${branch.element} text-4xl font-semibold leading-tight sm:text-5xl`} aria-label={branch.animal}>
            {branch.hanzi}
          </Zh>
          <p className="mt-3 text-center text-[0.7rem] leading-snug text-ink-soft">
            {stem.english}
            <br />
            {branch.animal}
          </p>
        </>
      ) : (
        <p className="py-8 text-center text-xs text-ink-faint">Unknown</p>
      )}
    </figure>
  );
}
