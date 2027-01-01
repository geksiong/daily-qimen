import { DEBATED_COPY, easeNote, EFFECT_MARK, TEN_GOD_THEME } from "@/content/annualForecastCopy";
import { CONTACT_HANZI } from "@/content/interactionCopy";
import { ELEMENT_INFO, TEN_GOD_INFO } from "@/engine/glossary";
import type { PillarContact, PillarReading } from "@/engine/yearPillars";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";

/** The relationship's Chinese name, then what it means for this pillar's area. */
export function contactText(c: PillarContact): [string, string] {
  switch (c.type) {
    case "clash": {
      const el = ELEMENT_INFO[c.element].english;
      if (c.result === "storage") return [CONTACT_HANZI.clash, "The year clashes with this pillar. Both are Earth storage branches, so any movement is likely to be light. Make small adjustments as you go."];
      if (c.result === "removes") {
        return [CONTACT_HANZI.clash, c.favourable
          ? `A strong clash that pushes out ${el}, which is favourable for you. Expect movement here, and plan for less support than usual.`
          : `A strong clash that pushes out ${el}, which is unfavourable for you. Expect movement here that can clear the way, so use it to change what has not been working.`];
      }
      return [CONTACT_HANZI.clash, c.favourable
        ? `A clash too weak to remove the ${el} here, which is favourable for you. There may be some movement, without much gain or harm. Keep what works and carry on.`
        : `A clash too weak to remove the ${el} here, which is unfavourable for you. It gets stirred up instead, so go gently.`];
    }
    case "six_combo": return [CONTACT_HANZI.six_combo, "The year pairs with this pillar. It can bring closeness and cooperation, but it can also tie things up. Work with others here, and agree on dates and next steps."];
    case "three_harmony":
    case "directional": {
      const el = ELEMENT_INFO[c.element].english;
      return [CONTACT_HANZI[c.type], c.counted
        ? `Joins the year in a full group of ${el}, which is ${c.favourable ? "favourable for you. Put effort in here, where support is stronger" : "unfavourable for you. Keep commitments here few and clear"}.`
        : `Belongs to a full group of ${el} with the year. The outlook does not count this group separately.`];
    }
    case "half_harmony": return [CONTACT_HANZI.half_harmony, `Partly joins with the year towards ${ELEMENT_INFO[c.element].english}. The group is incomplete, so the pull is mild. Any progress here depends mostly on your own effort.`];
    case "same": return [CONTACT_HANZI.same, "The year repeats this pillar's animal, so its themes stand out more. Give this area some deliberate attention."];
  }
}

/** How the year meets one natal animal, in technical terms: contacts, their Ten God theme, then what schools dispute. */
export function PillarContacts({ reading: r }: { reading: PillarReading }) {
  return (
    <div className="space-y-3">
      {r.contacts.length === 0
        ? <p className="text-ink-soft">No clash or combination with the year.</p>
        : (
          <>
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
            <p className="text-ink-soft">
              Theme: <Bilingual hanzi={TEN_GOD_INFO[r.tenGod].hanzi} english={TEN_GOD_INFO[r.tenGod].english} />. {TEN_GOD_THEME[r.tenGod].theme}
            </p>
          </>
        )}
      {r.debated.map((d) => {
        const c = DEBATED_COPY[d.type === "harm" ? "harm" : d.kind];
        return <p key={d.type} className="text-xs text-ink-soft"><Bilingual hanzi={c.hanzi} english={c.english} /> (schools differ): {c.meaning}</p>;
      })}
    </div>
  );
}
