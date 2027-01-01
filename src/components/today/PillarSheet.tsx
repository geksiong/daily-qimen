import type { ReactNode } from "react";
import { SLOT_LABEL } from "@/content/interactionCopy";
import type { Slot } from "@/engine/baziEngine";
import { LIFE_STAGE_INFO } from "@/content/lifeStageCopy";
import { lifeStageOf } from "@/engine/lifeStages";
import { BRANCH_INFO, STEM_INFO } from "@/engine/glossary";
import type { Natal } from "@/engine/natal";
import type { EvidenceRow } from "@/lib/todayEvidence";
import { BottomSheet } from "../ui/BottomSheet";
import { Zh } from "../ui/Zh";
import { EvidenceList } from "./EvidenceTable";
import { pillarColumns, type PillarColumn } from "./PillarMatrix";

const nameOf = (c: PillarColumn) => (c.key.startsWith("natal.") ? `${SLOT_LABEL[c.key.slice(6) as Slot][1]} pillar` : `${c.english} pillar in effect`);

/** Which pillars a factor rests on, shown inside its own evidence row so the main chart need not be in view. */
export function MiniPillars({ natal, inEffect, lit, onOpen }: { natal: Natal; inEffect: readonly PillarColumn[]; lit: readonly string[]; onOpen(key: string): void }) {
  const columns = pillarColumns(natal, inEffect).filter((c) => c.pillar);
  const marked = columns.filter((c) => lit.includes(c.key));
  if (!marked.length) return null;
  return (
    <div className="px-2 pb-3 sm:px-7">
      <div aria-hidden className="flex gap-0.5">
        {columns.map((c, i) => (
          <div key={c.key} className={`flex min-w-0 max-w-8 flex-1 flex-col items-center rounded-sm border py-1 leading-tight ${i > 0 && c.key.startsWith("transit.") && columns[i - 1]!.key.startsWith("natal.") ? "ml-2" : ""} ${lit.includes(c.key) ? "border-ink bg-ink text-paper" : "border-hairline text-ink-soft"}`}>
            <Zh className="text-[0.7rem]">{c.hanzi.slice(-1)}</Zh>
            <Zh serif className="text-base">{STEM_INFO[c.pillar!.stem].hanzi}</Zh>
            <Zh serif className="text-base">{BRANCH_INFO[c.pillar!.branch].hanzi}</Zh>
          </div>
        ))}
      </div>
      <div className="mt-1 flex flex-wrap gap-x-4">
        {marked.map((c) => <button key={c.key} type="button" onClick={() => onOpen(c.key)} className="min-h-11 text-left text-sm underline underline-offset-2">Open <Zh>{c.pillar!.hanzi}</Zh> {c.english.toLowerCase()}</button>)}
      </div>
    </div>
  );
}

/** One pillar's evidence, over the page (UI_UX §0.8). Renders nothing when that pillar is not on the chart being read. */
export function PillarSheet({ natal, inEffect, rows, open, onOpen, notes }: {
  natal: Natal; inEffect: readonly PillarColumn[]; rows: readonly EvidenceRow[]; open: string | null; onOpen(key: string | null): void;
  /** A line to read before a pillar's evidence, by pillar key. */
  notes?: Partial<Record<string, ReactNode>>;
}) {
  const columns = pillarColumns(natal, inEffect).filter((c) => c.pillar);
  const at = columns.findIndex((c) => c.key === open), c = columns[at];
  if (!c) return null;
  const step = (by: number) => onOpen(columns[(at + by + columns.length) % columns.length]!.key);
  const own = rows.filter((r) => r.pillars.includes(c.key));
  const stage = LIFE_STAGE_INFO[lifeStageOf(natal.pillars.day.stem, c.pillar!.branch)];
  const stem = STEM_INFO[c.pillar!.stem], branch = BRANCH_INFO[c.pillar!.branch];
  return (
    <BottomSheet label={nameOf(c)} itemName="pillar" onPrevious={() => step(-1)} onNext={() => step(1)} onClose={() => onOpen(null)}>
      <div aria-live="polite">
        <p className="mb-2 flex flex-wrap items-baseline gap-x-2 text-sm">
          <Zh serif className="text-xl"><span className={`el-${stem.element}`}>{stem.hanzi}</span><span className={`el-${branch.element}`}>{branch.hanzi}</span></Zh>
          <span className="text-ink-soft">{stem.english}, {branch.animal}</span>
          <span className="text-ink-soft">Day Master at <Zh>{stage.hanzi}</Zh> {stage.english}</span>
        </p>
        {notes?.[c.key] && <p className="mb-3 text-xs text-ink-soft">{notes[c.key]}</p>}
        {own.length ? <EvidenceList rows={own} /> : <p className="text-sm text-ink-soft">Nothing recorded for this pillar.</p>}
      </div>
    </BottomSheet>
  );
}
