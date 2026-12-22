import { PALACE_INFO, type PalaceNumber } from "@/engine/glossary";
import type { SchoolConfig } from "@/engine/schoolConfig";
import type { DayAlmanac } from "@/engine/tongShuEngine";
import { DIRECTION_NAME } from "@/lib/format";
import { Zh } from "../ui/Zh";

const COUNTED: Record<SchoolConfig["five_yellow_basis"], readonly (keyof DayAlmanac["fiveYellow"])[]> = {
  annual: ["annual"], annual_monthly: ["annual", "monthly"], daily: ["daily"],
};
const YELLOW = [["annual", "年五黄", "Annual Five Yellow"], ["monthly", "月五黄", "Monthly Five Yellow"], ["daily", "日五黄", "Daily Five Yellow"]] as const;

/** San Sha and every computed Five Yellow, marking which ones the direction advice excludes (DOMAIN §6). */
export function SectorsToAvoid({ almanac, basis }: { almanac: DayAlmanac; basis: SchoolConfig["five_yellow_basis"] }) {
  const rows: { hanzi: string; english: string; palace: PalaceNumber | null; excluded: boolean }[] = [
    ...almanac.sanSha.map((palace) => ({ hanzi: "三煞", english: "Three Killings", palace, excluded: true })),
    ...YELLOW.map(([key, hanzi, english]) => ({ hanzi, english, palace: almanac.fiveYellow[key], excluded: COUNTED[basis].includes(key) })),
  ];
  return (
    <section aria-labelledby="sectors" className="mt-5 border-t border-hairline pt-4 text-xs">
      <h3 id="sectors" className="mb-2 text-sm">Afflicted sectors <Zh className="text-ink-soft">煞方</Zh></h3>
      <ul className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
        {rows.map((r) => (
          <li key={`${r.hanzi}-${r.palace}`} className="flex flex-wrap items-baseline gap-x-2">
            <span><Zh className="font-medium">{r.hanzi}</Zh> <span className="text-ink-soft">{r.english}</span></span>
            {r.palace === null
              ? <span className="text-ink-soft">center, no direction affected</span>
              : <span>{DIRECTION_NAME[PALACE_INFO[r.palace].direction]} <Zh>{PALACE_INFO[r.palace].hanzi}</Zh>{r.palace} <span className="text-ink-soft">· {r.excluded ? "excluded from directions" : "for reference only"}</span></span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
