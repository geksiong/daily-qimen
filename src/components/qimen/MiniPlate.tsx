import { PALACE_INFO, QIMEN_DOOR_INFO, type PalaceNumber } from "@/engine/glossary";
import type { QimenPlate } from "@/engine/qimenEngine";
import { PALACE_LAYOUT } from "@/lib/palaceDetail";
import { Zh } from "../ui/Zh";

/** Where a factor sits, shown inside its own evidence row so the main plate need not be in view. */
export function MiniPlate({ plate, lit, onPick }: { plate: QimenPlate; lit: readonly PalaceNumber[]; onPick(p: PalaceNumber): void }) {
  if (!lit.length) return <p className="px-7 pb-3 text-xs text-ink-soft">This factor is not tied to one palace.</p>;
  return (
    <div className="flex items-center gap-4 px-7 pb-3">
      <div aria-hidden className="grid shrink-0 grid-cols-3 border-l border-t border-hairline">
        {PALACE_LAYOUT.map((p) => {
          const door = plate.palaces[p].door;
          return <Zh key={p} serif className={`grid size-8 place-items-center border-b border-r border-hairline text-base ${lit.includes(p) ? "bg-ink text-paper" : "text-ink-soft"}`}>{door ? QIMEN_DOOR_INFO[door].hanzi.slice(0, 1) : "·"}</Zh>;
        })}
      </div>
      <div className="flex flex-col items-start">
        {lit.map((p) => <button key={p} type="button" onClick={() => onPick(p)} className="min-h-11 text-left text-sm underline underline-offset-2">Open <Zh>{PALACE_INFO[p].hanzi}</Zh>{p} {PALACE_INFO[p].direction === "C" ? "Centre" : PALACE_INFO[p].direction}</button>)}
      </div>
    </div>
  );
}
