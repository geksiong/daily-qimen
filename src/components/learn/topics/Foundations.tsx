import { BRANCHES, BRANCH_INFO, ELEMENTS, ELEMENT_INFO, STEMS, STEM_INFO } from "@/engine/glossary";
import { XUN_YI, kongWangOfXun } from "@/engine/lookupTables";
import { hiddenStemsOf, pillarFromIndex } from "@/engine/tymeAdapter";
import { Zh } from "../../ui/Zh";
import { ZodiacSeal } from "../../ui/ZodiacSeal";
import { FiveElementsDiagram } from "../FiveElementsDiagram";
import { ElementTag, HanziPinyin, LearnSection, Note, RefTable } from "../primitives";

const SEASON: Record<string, string> = { wood: "Spring, East", fire: "Summer, South", earth: "Between seasons, Center", metal: "Autumn, West", water: "Winter, North" };
const QUALITY: Record<string, string> = {
  wood: "Growth, planning, flexibility", fire: "Expression, visibility, warmth", earth: "Stability, trust, holding",
  metal: "Structure, decisiveness, cutting", water: "Flow, intelligence, adaptability",
};
const HOURS = ["23–01", "01–03", "03–05", "05–07", "07–09", "09–11", "11–13", "13–15", "15–17", "17–19", "19–21", "21–23"];
const MONTH = ["Dec (大雪)", "Jan (小寒)", "Feb (立春)", "Mar (惊蛰)", "Apr (清明)", "May (立夏)", "Jun (芒种)", "Jul (小暑)", "Aug (立秋)", "Sep (白露)", "Oct (寒露)", "Nov (立冬)"];

export function Foundations() {
  return (
    <>
      <LearnSection id="yin-yang" title="Yin and Yang" hanzi="阴阳" pinyin="Yīn Yáng">
        <p>
          Every quantity in these systems is either Yang (阳: active, outward, odd) or Yin (阴: receptive, inward, even). Polarity matters most when two
          things share an element: a Yang stem meeting a Yang stem of the same element is a peer (比肩), while a Yin one is a rival (劫财).
          You will see this distinction throughout the Ten Gods (十神).
        </p>
      </LearnSection>

      <LearnSection id="elements" title="The Five Elements" hanzi="五行" pinyin="Wǔxíng">
        <p>
          The Five Elements are better thought of as five phases of change than as substances. Two cycles connect them. In the
          producing cycle (生) each phase feeds the next. In the controlling cycle (克) each phase restrains the one two steps ahead.
          Almost every judgement in BaZi (八字), the almanac (通书) and Qimen (奇门) reduces to asking which of these relationships is at work.
        </p>
        <div className="space-y-6">
          <FiveElementsDiagram />
          <RefTable head={["Element", "Produces", "Controls", "Season, direction", "Qualities"]}>
            {ELEMENTS.map((e) => (
              <tr key={e}>
                <td><ElementTag el={e}><Zh>{ELEMENT_INFO[e].hanzi}</Zh> {ELEMENT_INFO[e].english}</ElementTag></td>
                <td><Zh>{ELEMENT_INFO[ELEMENT_INFO[e].produces].hanzi}</Zh> {ELEMENT_INFO[ELEMENT_INFO[e].produces].english}</td>
                <td><Zh>{ELEMENT_INFO[ELEMENT_INFO[e].controls].hanzi}</Zh> {ELEMENT_INFO[ELEMENT_INFO[e].controls].english}</td>
                <td className="text-ink-soft">{SEASON[e]}</td>
                <td className="text-ink-soft">{QUALITY[e]}</td>
              </tr>
            ))}
          </RefTable>
        </div>
        <p>
          A useful memory aid for production: wood (木) feeds fire (火), fire leaves ash, which is earth (土), earth bears metal (金), metal gathers dew, which is water (水), and water
          nourishes wood. For control: wood&rsquo;s roots break earth, earth dams water, water quenches fire, fire melts metal, metal cuts wood.
        </p>
      </LearnSection>

      <LearnSection id="stems" title="The ten Heavenly Stems" hanzi="天干" pinyin="Tiāngān">
        <p>Each element appears twice among the stems, once Yang and once Yin. Stems describe what is visible and outward in a pillar.</p>
        <RefTable head={["#", "Stem", "Element", "Polarity"]}>
          {STEMS.map((s, i) => (
            <tr key={s}>
              <td className="tabular-nums text-ink-faint">{i + 1}</td>
              <td><HanziPinyin hanzi={STEM_INFO[s].hanzi} pinyin={STEM_INFO[s].pinyin} /></td>
              <td><ElementTag el={STEM_INFO[s].element}>{ELEMENT_INFO[STEM_INFO[s].element].english}</ElementTag></td>
              <td className="text-ink-soft">{STEM_INFO[s].polarity === "yang" ? "Yang" : "Yin"}</td>
            </tr>
          ))}
        </RefTable>
      </LearnSection>

      <LearnSection id="branches" title="The twelve Earthly Branches" hanzi="地支" pinyin="Dìzhī">
        <p>
          The branches carry the zodiac animals (生肖) and mark the two-hour periods (时辰) of the day and the months of the year. Each branch also
          contains one to three hidden stems (藏干): the main one gives the branch its element, and the others add secondary influences.
        </p>
        <RefTable head={["#", "Branch", "Animal", "Element", "Hidden stems (main first)", "Hours", "Month begins"]}>
          {BRANCHES.map((b, i) => (
            <tr key={b}>
              <td className="tabular-nums text-ink-faint">{i + 1}</td>
              <td><HanziPinyin hanzi={BRANCH_INFO[b].hanzi} pinyin={BRANCH_INFO[b].pinyin} /></td>
              <td><span className="flex items-center gap-2"><ZodiacSeal branch={b} size="sm" />{BRANCH_INFO[b].animal}</span></td>
              <td><ElementTag el={BRANCH_INFO[b].element}>{ELEMENT_INFO[BRANCH_INFO[b].element].english}</ElementTag></td>
              <td>
                {hiddenStemsOf(b).map((h) => (
                  <span key={h.stem} className={`el-${STEM_INFO[h.stem].element} mr-2`} title={h.type}>
                    <Zh>{STEM_INFO[h.stem].hanzi}</Zh><sub className="ml-0.5 text-[0.6rem] text-ink-faint">{h.type}</sub>
                  </span>
                ))}
              </td>
              <td className="tabular-nums text-ink-soft">{HOURS[i]}</td>
              <td className="text-ink-soft">{MONTH[i]}</td>
            </tr>
          ))}
        </RefTable>
      </LearnSection>

      <LearnSection id="jiazi" title="The sixty-pillar cycle" hanzi="六十甲子" pinyin="Liùshí Jiǎzǐ">
        <p>
          Pair the stems and branches in step (甲子, 乙丑, 丙寅 …) and the pattern repeats after sixty: the lowest common multiple of 10 and 12.
          This cycle numbers years, months, days and hours alike. Each run of ten starting at a 甲 is a <em>xun</em> (旬). Because ten stems
          only reach ten of the twelve branches, every xun leaves two branches out. Those two are its Void (空亡, Kong Wang).
        </p>
        <RefTable head={["Xun", "The ten pillars", "Void", "Hidden Yi (Qimen)"]} caption="Each row is one xun.">
          {Array.from({ length: 6 }, (_, x) => (
            <tr key={x}>
              <td><Zh serif className="text-base">{pillarFromIndex(x * 10).hanzi}</Zh></td>
              <td><Zh serif className="tracking-wider">{Array.from({ length: 10 }, (_, k) => pillarFromIndex(x * 10 + k).hanzi).join(" ")}</Zh></td>
              <td><Zh>{kongWangOfXun(x).map((b) => BRANCH_INFO[b].hanzi).join("")}</Zh></td>
              <td><Zh>{STEM_INFO[XUN_YI[x]!].hanzi}</Zh></td>
            </tr>
          ))}
        </RefTable>
        <Note>The last column matters only in Qimen, where the 甲 of each xun hides behind one of the six Yi stems (六仪). See <a href="../qimen/#lead" className="underline">the lead</a> (值符 · 值使).</Note>
      </LearnSection>
    </>
  );
}
