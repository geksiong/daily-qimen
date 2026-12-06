import { QIMEN_LIFE_TOPICS } from "@/content/qimenLifeTopics";
import { PALACE_INFO, PALACE_RING, QIMEN_DOOR_INFO } from "@/engine/glossary";
import { qimenAgeRanges } from "@/engine/qimenAgeRanges";
import type { QimenChart } from "@/engine/qimenEngine";
import { instantToWall } from "@/engine/solarTime";
import { Zh } from "../ui/Zh";

/** App-specific birth-chart mappings, kept separate from the cast Qimen plate. */
export function BirthChartInterpretation({ chart, currentEpochMs }: { chart: QimenChart; currentEpochMs?: number | null }) {
  const ageRanges = qimenAgeRanges(chart.pillars.year.branch);
  const currentAge = currentEpochMs == null ? null
    : instantToWall(currentEpochMs, chart.zone).year - instantToWall(chart.epochMs, chart.zone).year + 1;

  return (
    <section aria-labelledby="birth-interpretation-title" className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-4 sm:p-5">
      <h3 id="birth-interpretation-title" className="font-semibold">Birth-chart interpretation <Zh className="text-ink-soft">命盘解读</Zh></h3>
      <p className="mt-1 text-xs text-ink-soft">These are app-specific reading aids, separate from the cast plate. Life topics are mapped from each door. Ten-year ranges start at the birth-year branch and move clockwise; ages use nominal years.</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {PALACE_RING.map((palace) => {
          const door = chart.plate.palaces[palace].door;
          const topics = door ? QIMEN_LIFE_TOPICS[door] : [];
          const range = ageRanges[palace];
          const current = range && currentAge !== null && currentAge >= range.start && currentAge <= range.end;
          return (
            <div key={palace} className={`rounded-md border p-2 text-xs ${current ? "border-[var(--cinnabar)]" : "border-hairline"}`}>
              <div className="flex items-baseline justify-between gap-2 font-medium">
                <span>{PALACE_INFO[palace].direction} {palace} · {door ? QIMEN_DOOR_INFO[door].english : "No door"}</span>
                <span className="shrink-0 tabular-nums">{current && <span className="text-[var(--cinnabar)]" aria-label="Current age range">★ </span>}{range?.start}–{range?.end}</span>
              </div>
              <p className="mt-1 text-ink-soft">{topics.length ? topics.map((topic) => topic.english).join(" · ") : "No mapped life topics"}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
