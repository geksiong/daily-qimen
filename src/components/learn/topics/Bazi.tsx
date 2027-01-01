import {
  DIRECTIONAL, PUNISH_GROUPS, SELF_PUNISH, SIX_CLASHES, SIX_COMBOS, SIX_HARMS, STEM_CLASHES, STEM_COMBOS, STRENGTH, THREE_HARMONY, tenGodOf,
} from "@/engine/baziEngine";
import { BRANCH_INFO, ELEMENT_INFO, STEMS, STEM_INFO, TEN_GODS, TEN_GOD_INFO, type Branch, type Element, type Stem } from "@/engine/glossary";
import { Zh } from "../../ui/Zh";
import { ElementTag, HanziPinyin, LearnSection, Note, RefTable } from "../primitives";

const GROUP_LABEL = { companion: "Companion 比劫", output: "Output 食伤", wealth: "Wealth 财", officer: "Officer 官杀", resource: "Resource 印" } as const;
const RELATION = {
  companion: "Same element as you", output: "What you produce", wealth: "What you control", officer: "What controls you", resource: "What produces you",
} as const;
const b = (x: Branch) => BRANCH_INFO[x].hanzi;
const s = (x: Stem) => STEM_INFO[x].hanzi;
const el = (e: Element) => <ElementTag el={e}>{ELEMENT_INFO[e].english}</ElementTag>;

export function Bazi() {
  return (
    <>
      <LearnSection id="pillars" title="Four pillars, eight characters" hanzi="四柱八字" pinyin="Sìzhù Bāzì">
        <p>
          A birth moment is written as four pillars (year, month, day and hour), each a stem over a branch. Eight characters in all, hence
          &ldquo;BaZi&rdquo;. Traditionally they are written right to left: hour, day, month, year. The year pillar speaks to roots and
          family background, the month to upbringing and career environment, the day to you and your partner, and the hour to later life
          and children.
        </p>
        <p>If the birth time is unknown, you can still read three pillars. The app shows the hour as blank and marks luck-pillar timing as approximate.</p>
      </LearnSection>

      <LearnSection id="day-master" title="The Day Master" hanzi="日主" pinyin="Rìzhǔ">
        <p>
          The stem of the day pillar represents you. Everything else in the chart is read by how it relates to this one stem: whether it
          supports you, drains you, controls you or is controlled by you.
        </p>
      </LearnSection>

      <LearnSection id="ten-gods" title="The Ten Gods" hanzi="十神" pinyin="Shí Shén">
        <p>
          The Ten Gods name each relationship to the Day Master: five element relationships, each split by whether the polarity is the same or
          different. The last column shows them worked out for a 甲 (Yang Wood) Day Master.
        </p>
        <RefTable head={["Ten God", "English", "Group", "Relation to you", "Polarity", "For a 甲 Day Master", "Themes"]}>
          {TEN_GODS.map((t) => {
            const info = TEN_GOD_INFO[t];
            const examples = STEMS.filter((x) => tenGodOf("jia", x) === t);
            return (
              <tr key={t}>
                <td><HanziPinyin hanzi={info.hanzi} pinyin={info.pinyin} /></td>
                <td>{info.english}</td>
                <td className="text-ink-soft"><Zh>{GROUP_LABEL[info.group]}</Zh></td>
                <td className="text-ink-soft">{RELATION[info.group]}</td>
                <td className="text-ink-soft">{["bi_jian", "shi_shen", "pian_cai", "qi_sha", "pian_yin"].includes(t) ? "Same" : "Different"}</td>
                <td>{examples.map((x) => <span key={x} className={`el-${STEM_INFO[x].element}`}><Zh serif className="text-lg">{s(x)}</Zh></span>)}</td>
                <td className="text-ink-soft">{info.meaning}</td>
              </tr>
            );
          })}
        </RefTable>
      </LearnSection>

      <LearnSection id="hidden-stems" title="Hidden stems" hanzi="藏干" pinyin="Cánggān">
        <p>
          Each branch contains up to three stems: a main qi, plus middle and residual qi. A Ten God may be absent from the visible stems yet present
          inside a branch. Practitioners pay special attention when a hidden stem is also &ldquo;exposed&rdquo; (透出) as a visible stem. The full
          table is in <a href="../foundations/#branches" className="underline">Foundations</a>.
        </p>
      </LearnSection>

      <LearnSection id="strength" title="Strength and favourable elements" hanzi="旺衰与用神" pinyin="Wàngshuāi yǔ Yòngshén">
        <p>
          A chart is judged by balance. If the Day Master is <strong>strong</strong> (well supported by its own element and by the element that
          produces it), it benefits from being drained or disciplined: Output, Wealth and Officer elements are favourable. If it is <strong>weak</strong>,
          it benefits from support: Resource and Companion elements. In between, the chart is <strong>balanced</strong>, and the app favours its
          lightest element and the element that produces it. The chosen favourable element is called the <em>Yong Shen</em> (用神).
        </p>
        <p>The app offers four methods, set per profile in Settings:</p>
        <ul className="ml-5 list-disc space-y-1 max-w-prose">
          <li><strong>Strength balance (扶抑):</strong> weigh every stem and hidden stem, counting the month branch double because season matters most, then support the weak side.</li>
          <li><strong>Climate adjustment (调候):</strong> a winter chart is &ldquo;cold&rdquo; and needs Fire; a summer chart is &ldquo;hot&rdquo; and needs Water.</li>
          <li><strong>Structure (格局):</strong> name the chart by the Ten God of the month branch, then follow that structure&rsquo;s classical remedy.</li>
          <li><strong>Manual:</strong> enter the favourable elements your teacher or your own study gives you.</li>
        </ul>
        <Note kind="simplified">
          <p>
            Strength uses fixed weights (stems 1, hidden stems 1 · ½ · 0.3, month ×{STRENGTH.monthMultiplier}). It calls a chart strong above
            {" "}{STRENGTH.strongAbove * 100}% support, weak below {STRENGTH.weakBelow * 100}%, and balanced in between. Climate adjustment uses only the season, not the
            full 穷通宝鉴 table. Follow-the-strong and other special structures (从格) are flagged but not handled. Treat the result as a starting
            point for your own judgement.
          </p>
        </Note>
      </LearnSection>

      <LearnSection id="interactions" title="Combinations, clashes and punishments" hanzi="合冲刑害" pinyin="Hé Chōng Xíng Hài">
        <p>
          Pillars interact with each other, and with the luck pillar, the year and the day you are living through. Combinations bind and
          cooperate. Clashes shake things loose and bring movement or conflict. Harms and punishments bring quieter friction. The app draws these
          as arcs on your BaZi page: green for combinations, red for clashes and punishments, dashed when only part of a group is present.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <RefTable compact caption="Stem combinations 天干五合 (combined element)" head={["Pair", "Becomes"]}>
            {STEM_COMBOS.map(([x, y, e]) => <tr key={x}><td><Zh serif>{s(x)}{s(y)}</Zh></td><td>{el(e)}</td></tr>)}
          </RefTable>
          <RefTable compact caption="Stem clashes 天干相冲" head={["Pair"]}>
            {STEM_CLASHES.map(([x, y]) => <tr key={x}><td><Zh serif>{s(x)} ↔ {s(y)}</Zh></td></tr>)}
          </RefTable>
          <RefTable compact caption="Six combinations 六合" head={["Pair", "Becomes"]}>
            {SIX_COMBOS.map(([x, y, e]) => <tr key={x}><td><Zh serif>{b(x)}{b(y)}</Zh></td><td>{el(e)}</td></tr>)}
          </RefTable>
          <RefTable compact caption="Six clashes 六冲 (opposite branches)" head={["Pair"]}>
            {SIX_CLASHES.map(([x, y]) => <tr key={x}><td><Zh serif>{b(x)} ↔ {b(y)}</Zh> <span className="text-ink-soft">{BRANCH_INFO[x].animal} ↔ {BRANCH_INFO[y].animal}</span></td></tr>)}
          </RefTable>
          <RefTable compact caption="Three harmony 三合 (two of three = half)" head={["Group", "Element"]}>
            {THREE_HARMONY.map(([x, y, z, e]) => <tr key={x}><td><Zh serif>{b(x)}{b(y)}{b(z)}</Zh></td><td>{el(e)}</td></tr>)}
          </RefTable>
          <RefTable compact caption="Directional 三会 (a full season)" head={["Group", "Element"]}>
            {DIRECTIONAL.map(([x, y, z, e]) => <tr key={x}><td><Zh serif>{b(x)}{b(y)}{b(z)}</Zh></td><td>{el(e)}</td></tr>)}
          </RefTable>
          <RefTable compact caption="Six harms 六害" head={["Pair"]}>
            {SIX_HARMS.map(([x, y]) => <tr key={x}><td><Zh serif>{b(x)} – {b(y)}</Zh></td></tr>)}
          </RefTable>
          <RefTable compact caption="Punishments 刑" head={["Group", "Kind"]}>
            {PUNISH_GROUPS.map((g) => <tr key={g.kind}><td><Zh serif>{g.members.map(b).join("")}</Zh></td><td className="text-ink-soft capitalize">{g.kind}</td></tr>)}
            <tr><td><Zh serif>{SELF_PUNISH.map((x) => b(x) + b(x)).join(" ")}</Zh></td><td className="text-ink-soft">Self</td></tr>
          </RefTable>
        </div>
        <Note>
          Whether a combination actually <em>transforms</em> into its new element depends on conditions such as season support and adjacency.
          The app shows combinations by default and only lets them change the strength calculation if you turn on &ldquo;Evaluate
          transformations&rdquo; in Settings.
        </Note>
      </LearnSection>

      <LearnSection id="luck" title="Luck pillars and annual flow" hanzi="大运与流年" pinyin="Dàyùn yǔ Liúnián">
        <p>
          From the month pillar, the chart unfolds in ten-year luck pillars (大运). For a Yang year stem they run forward for the male calculation
          and backward for the female; for a Yin year stem the reverse. The first one begins some years after birth, counted from the days to
          the nearest <em>jie</em> term (three days to a year). Each year also brings its own pillar (流年), changing at Li Chun (立春, around 4 February) rather than 1 January, and the app lists how both
          interact with your natal chart.
        </p>
      </LearnSection>

      <LearnSection id="annual-forecast" title="How the annual forecast works" hanzi="流年运势" pinyin="Liúnián Yùnshì">
        <p>
          The forecast compares the year pillar with your chart, then does the same for each of the twelve solar months (流月). The Ten God of the
          stem describes what shows on the surface, and that of the branch&rsquo;s main hidden stem what works underneath.
        </p>
        <p>The outlook follows principles from two classical texts, in this order:</p>
        <ol className="list-decimal space-y-2 pl-6">
          <li><strong>Stem</strong> (天干): the year is weighed by its stem first. A stem with no root in any branch (虚浮), or tied up by a combination (合绊), has little effect.</li>
          <li><strong>Branch</strong> (地支): considered second. If it completes a full three-harmony or directional group, it acts as that group&rsquo;s element.</li>
          <li><strong>Clash</strong> (冲): a strong clash removes what it hits, which helps if that was unfavourable and hurts if it was favourable. A weak clash only provokes it. Clashes between Earth branches (辰戌丑未) are lighter.</li>
          <li><strong>Day Master and year</strong> (日犯岁君, 岁伤日干, 天克地冲): direct conflict matters mostly when the Day Master is weak and nothing eases it.</li>
          <li><strong>Luck pillar</strong> (大运): a favourable decade lifts the year and an unfavourable one weighs on it. It is judged by its branch and stem together. If the stems of the decade and the year conflict (岁运相战), that hurts when the favourable one is overpowered and nothing eases it, and helps when a favourable year overpowers an unfavourable decade.</li>
        </ol>
        <p>
          When stem and branch agree, the outlook starts as supportive or challenging. When they differ, or the stem has little effect, it starts as mixed with a lean.
          The later steps can each move it up or down. When a clashed branch, or the year itself, also pairs with another branch, some schools say the clash is forgotten (贪合忘冲); the app notes this but does not count it. Months use the first four steps. They leave out the fifth and the two rules about the year stem, because those already count towards the year.
        </p>
        <p>
          &ldquo;Your four animals&rdquo; compares the year&rsquo;s animal with all four of yours. The pillar shows the area of life: year for family background and social circle, month for career, parents
          and siblings, day for partner and home, hour for children, juniors, projects and assets. Clashes and full groups use steps 2 and 3. A pairing (六合) with the year is only noted, because
          one that does not transform ties things up (羁绊). Punishments (刑) and harms (害) are shown as &ldquo;schools differ&rdquo;: 《三命通会》 describes them, while 《滴天髓阐微》 rejects them.
        </p>
        <p>
          &ldquo;The year by area of life&rdquo; sorts the same findings into money, work, relationships, and support and learning. Wealth (财) goes to money, Officer (官杀) and
          Output (食伤) to work, and Resource (印) to support. Peers (比劫) count as support when favourable, and as competition for money when not. Clashes to the month pillar go to work,
          and to the day pillar to relationships. Stars can only make an area &ldquo;active&rdquo;, never good or bad.
        </p>
        <p>
          Tai Sui (太岁, Tàisuì) compares the year&rsquo;s animal with your birth-year animal: the same (值), a clash (冲), punishment (刑),
          harm (害) or destruction (破). It is shown separately. A clash can still count under step 3, by the element it affects.
        </p>
        <p>
          The stars of the year (流年神煞, Liúnián Shénshà) are placed on animals, and your chart has four. Most published forecasts read only the birth-year animal; reading the stars on the month, day and hour animals too, each for its own area of life, is modern practice. Each animal gets one star from a cycle of twelve,
          and some get others, such as Red Phoenix (红鸾) or Travelling Horse (驿马). Most are placed by the year&rsquo;s animal; a few, such as Literary Star (文昌), by its stem. They add colour and do not change the outlook.
        </p>
        <p>
          Your own stars (命中神煞, Mìngzhōng Shénshà) come from your chart instead. Nobleman (贵人) is set by your Day Master, Void (空亡) by your day pillar,
          and Travelling Horse (驿马) and Peach Blossom (桃花) by both your year and day branches. A luck pillar, year or month brings one when its branch matches.
          They do not change the outlook either.
        </p>
        <Note kind="simplified">
          The principles come from 《滴天髓阐微》 and 《三命通会》, but the texts give no scale, so how far each step moves the outlook is this app&rsquo;s choice. Schools differ, and the chart&rsquo;s structure (格局) is not judged separately. The outlook also depends on your favourable elements, which this app finds with a simplified method. The suggestions of what to do are modern, in the app&rsquo;s own words, and do not come from the classical texts.
        </Note>
      </LearnSection>
    </>
  );
}
