import type { ReactNode } from "react";
import { OUTLOOK_COPY } from "@/content/annualForecastCopy";
import type { Outlook } from "@/engine/annualForecast";
import { BRANCH_INFO, STEM_INFO } from "@/engine/glossary";
import type { Pillar } from "@/engine/tymeAdapter";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";

export const CARD = "rounded-[var(--radius-card)] border border-hairline bg-paper-raised";
export type FormatDate = (ms: number, withYear?: boolean) => string;

export function OutlookChip({ outlook }: { outlook: Outlook }) {
  const o = OUTLOOK_COPY[outlook];
  return <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${o.tone}`}><Bilingual hanzi={o.hanzi} english={o.english} /></span>;
}

export function PillarGlyph({ pillar, size }: { pillar: Pillar; size: string }) {
  return (
    <Zh serif className={`${size} font-semibold leading-tight`}>
      <span className={`el-${STEM_INFO[pillar.stem].element}`}>{STEM_INFO[pillar.stem].hanzi}</span>
      <span className={`el-${BRANCH_INFO[pillar.branch].element}`}>{BRANCH_INFO[pillar.branch].hanzi}</span>
    </Zh>
  );
}

export function Heading({ id, hanzi, children }: { id: string; hanzi: string; children: ReactNode }) {
  return <h2 id={id} className="mb-3 flex items-baseline gap-2"><Zh serif className="text-xl">{hanzi}</Zh><span className="text-sm text-ink-soft">{children}</span></h2>;
}
