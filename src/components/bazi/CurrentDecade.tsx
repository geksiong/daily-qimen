import { BRANCH_INFO, ELEMENT_INFO, STEM_INFO, type Element } from "@/engine/glossary";
import type { LuckPillar } from "@/engine/tymeAdapter";
import { Zh } from "../ui/Zh";

/** The luck pillar in effect, in plain English (Advisor mode). */
export function CurrentDecade({ luck, favourable }: { luck: LuckPillar; favourable: readonly Element[] }) {
  const elements = [...new Set([STEM_INFO[luck.pillar.stem].element, BRANCH_INFO[luck.pillar.branch].element])];
  const good = elements.filter((e) => favourable.includes(e)).length;
  return (
    <section aria-labelledby="decade" className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-6 text-sm">
      <h2 id="decade" className="flex items-baseline gap-2"><Zh serif className="text-xl">{luck.pillar.hanzi}</Zh><span className="text-ink-soft">Your current decade, {luck.startYear}–{luck.endYear}</span></h2>
      <p className="mt-3">
        It brings {elements.map((e, i) => (
          <span key={e}>{i > 0 && " and "}<span className={`el-${e}`}>{ELEMENT_INFO[e].english}</span> ({favourable.includes(e) ? "helps you" : "take care"})</span>
        ))}.{" "}
        {good === elements.length ? "The background of these years is on your side."
          : good === 0 ? "These years ask for more patience and planning."
          : "Expect a mix of support and pressure."}
      </p>
    </section>
  );
}
