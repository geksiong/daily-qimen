import { DEBATED_COPY, easeNote, EFFECT_MARK, PILLAR_AREA, TEN_GOD_THEME } from "@/content/annualForecastCopy";
import { SLOT_LABEL } from "@/content/interactionCopy";
import { BRANCH_INFO, ELEMENT_INFO, TEN_GOD_INFO } from "@/engine/glossary";
import type { PillarContact, PillarReading } from "@/engine/yearPillars";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";

/** The relationship's Chinese name, then what it means for this pillar's area. */
export function contactText(c: PillarContact): [string, string] {
  switch (c.type) {
    case "clash": {
      const el = ELEMENT_INFO[c.element].english;
      if (c.result === "storage") return ["冲", "The year clashes with this pillar. Both are Earth storage branches, so any movement is likely to be light. Make small adjustments as you go."];
      if (c.result === "removes") {
        return ["冲", c.favourable
          ? `A strong clash that pushes out ${el}, which is favourable for you. Expect movement here, and plan for less support than usual.`
          : `A strong clash that pushes out ${el}, which is unfavourable for you. Expect movement here that can clear the way, so use it to change what has not been working.`];
      }
      return ["冲", c.favourable
        ? `A clash too weak to remove the ${el} here, which is favourable for you. There may be some movement, without much gain or harm. Keep what works and carry on.`
        : `A clash too weak to remove the ${el} here, which is unfavourable for you. It gets stirred up instead, so go gently.`];
    }
    case "six_combo": return ["六合", "The year pairs with this pillar. It can bring closeness and cooperation, but it can also tie things up. Work with others here, and agree on dates and next steps."];
    case "three_harmony":
    case "directional": {
      const el = ELEMENT_INFO[c.element].english;
      return [c.type === "directional" ? "三会" : "三合", c.counted
        ? `Joins the year in a full group of ${el}, which is ${c.favourable ? "favourable for you. Put effort in here, where support is stronger" : "unfavourable for you. Keep commitments here few and clear"}.`
        : `Belongs to a full group of ${el} with the year. The outlook does not count this group separately.`];
    }
    case "half_harmony": return ["半合", `Partly joins with the year towards ${ELEMENT_INFO[c.element].english}. The group is incomplete, so the pull is mild. Any progress here depends mostly on your own effort.`];
    case "same": return ["同支", "The year repeats this pillar's animal, so its themes stand out more. Give this area some deliberate attention."];
  }
}

/** The year branch against each natal pillar: life area, Ten God, and whether the contact helps. */
export function YearPillars({ readings }: { readings: PillarReading[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {readings.map((r) => (
        <li key={r.slot} className="space-y-3 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5 text-sm">
          <div>
            <h3 className="flex flex-wrap items-baseline gap-x-2">
              <Zh serif className={`text-xl el-${BRANCH_INFO[r.branch].element}`}>{BRANCH_INFO[r.branch].hanzi}</Zh>
              <span>{SLOT_LABEL[r.slot][1]} pillar, {BRANCH_INFO[r.branch].animal}</span>
            </h3>
            <p className="text-xs text-ink-soft">{PILLAR_AREA[r.slot]}</p>
          </div>
          {r.contacts.length === 0
            ? <p className="text-ink-soft">No clash or combination with the year.</p>
            : (
              <ul className="space-y-1.5">
                {r.contacts.map((c) => {
                  const e = EFFECT_MARK[c.effect];
                  const [hanzi, text] = contactText(c);
                  return (
                    <li key={c.type} className="flex gap-2">
                      <span aria-hidden className={`w-3 shrink-0 text-center ${e.tone}`}>{e.mark}</span>
                      <span><span className="sr-only">{e.label}</span><Zh className="mr-1.5 text-ink-soft">{hanzi}</Zh>{text}
                        {c.type === "clash" && c.easedBy.length > 0 && <span className="mt-1 block text-xs text-ink-soft"><Zh>贪合忘冲</Zh> {easeNote(c.easedBy, "year")}</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          {r.contacts.length > 0 && (
            <p className="text-ink-soft">
              Theme: <Bilingual hanzi={TEN_GOD_INFO[r.tenGod].hanzi} english={TEN_GOD_INFO[r.tenGod].english} />. {TEN_GOD_THEME[r.tenGod].theme}
            </p>
          )}
          {r.debated.map((d) => {
            const c = DEBATED_COPY[d.type === "harm" ? "harm" : d.kind];
            return (
              <p key={d.type} className="border-t border-hairline pt-3 text-xs text-ink-soft">
                <Bilingual hanzi={c.hanzi} english={c.english} /> (schools differ): {c.meaning}
              </p>
            );
          })}
        </li>
      ))}
    </ul>
  );
}
