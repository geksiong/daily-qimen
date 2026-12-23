import Link from "next/link";
import { YEAR_SECTOR_COPY } from "@/content/annualForecastCopy";
import { annualSectors } from "@/engine/annualSectors";
import { BRANCH_INFO, PALACE_INFO } from "@/engine/glossary";
import { DIRECTION_NAME } from "@/lib/format";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";

/** Parts of the home traditionally left undisturbed this year. The same for everyone, and separate from the outlook. */
export function YearSectors({ year }: { year: number }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5 text-sm">
      <ul className="grid gap-x-8 gap-y-4 md:grid-cols-2">
        {annualSectors(year).map((s) => {
          const c = YEAR_SECTOR_COPY[s.id];
          return (
            <li key={s.id} className="space-y-0.5">
              <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-medium"><Bilingual hanzi={c.hanzi} english={c.english} /></span>
                {s.palace === null
                  ? <span>Centre of the home <Zh>中</Zh></span>
                  : <span>{DIRECTION_NAME[PALACE_INFO[s.palace].direction]} <Zh>{s.branch ? BRANCH_INFO[s.branch].hanzi : PALACE_INFO[s.palace].directionHanzi}</Zh></span>}
              </p>
              <p className="text-ink-soft">{c.meaning}{s.bearing && <span className="whitespace-nowrap tabular-nums"> ({s.bearing.from}°–{s.bearing.to}°)</span>}</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-4">
        If you have a choice, plan drilling, digging or renovation for another part of the home, or for another year. You can use these areas as normal, and safety repairs should not wait.
      </p>
      <p className="mt-2 text-xs text-ink-soft">
        These come from the calendar, not your chart. They are the same for everyone and do not change the outlook. Stand near the middle of your home to take a compass reading.{" "}
        <Link href="/learn/tong-shu/#directions" className="underline underline-offset-2">How these are found</Link>
      </p>
    </div>
  );
}
