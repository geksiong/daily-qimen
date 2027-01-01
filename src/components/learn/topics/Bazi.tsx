import {
  DIRECTIONAL, PUNISH_GROUPS, SELF_PUNISH, SIX_CLASHES, SIX_COMBOS, SIX_HARMS, STEM_CLASHES, STEM_COMBOS, STRENGTH, THREE_HARMONY, tenGodOf,
} from "@/engine/baziEngine";
import { BRANCHES, BRANCH_INFO, ELEMENT_INFO, STEMS, STEM_INFO, TEN_GODS, TEN_GOD_INFO, type Branch, type Element, type Stem } from "@/engine/glossary";
import { YEAR_CYCLE_STARS } from "@/engine/annualStars";
import { TAI_SUI_RELATIONS, taiSuiRelations } from "@/engine/annualForecast";
import { STAR_COPY, STAR_TONE, TAI_SUI_COPY } from "@/content/annualForecastCopy";
import { LIFE_STAGE_INFO } from "@/content/lifeStageCopy";
import { RELATIVE_INFO } from "@/content/relativesCopy";
import { SLOT_LABEL } from "@/content/interactionCopy";
import { LIFE_STAGES, lifeStageOf } from "@/engine/lifeStages";
import { RELATIVES, RELATIVE_PALACE, relativeGods } from "@/engine/relatives";
import { starRule } from "@/lib/starRule";
import { CYCLE_PINYIN, OTHER_STAR_PINYIN, TRIOS, TRIO_STARS, trioStarBranches, type OtherYearStar } from "@/lib/twelveStars";
import { Zh } from "../../ui/Zh";
import { ElementTag, HanziPinyin, LearnSection, Note, RefTable } from "../primitives";

const GROUP_LABEL = { companion: "Companion 比劫", output: "Output 食伤", wealth: "Wealth 财", officer: "Officer 官杀", resource: "Resource 印" } as const;
const RELATION = {
  companion: "Same element as you", output: "What you produce", wealth: "What you control", officer: "What controls you", resource: "What produces you",
} as const;
const b = (x: Branch) => BRANCH_INFO[x].hanzi;
const s = (x: Stem) => STEM_INFO[x].hanzi;
const OTHER_STARS = Object.keys(OTHER_STAR_PINYIN) as OtherYearStar[];
/** The year whose placements the star tables use as their example: 丁未. */
const EXAMPLE_YEAR = { year: 2027, stem: "ding", branch: "wei" } as const;
const relativeStars = (r: (typeof RELATIVES)[number], basis: "M" | "F") => { const { gods, standIn } = relativeGods(r, basis); return <><Zh>{gods.map((g) => TEN_GOD_INFO[g].hanzi).join("、")}</Zh>{standIn && <span className="text-ink-soft"> or <Zh>{TEN_GOD_INFO[standIn].hanzi}</Zh></span>}</>; };
const TRIO_PLACES = TRIOS.map(trioStarBranches);
const el = (e: Element) => <ElementTag el={e}>{ELEMENT_INFO[e].english}</ElementTag>;

export function Bazi() {
  return (
    <>
      <LearnSection id="pillars" title="Four pillars, eight characters" hanzi="四柱八字" pinyin="Sìzhù Bāzì">
        <p>
          A birth moment is written as four pillars: year (年柱), month (月柱), day (日柱) and hour (时柱). Each is a stem (天干) over a branch (地支). Eight characters in all, hence
          &ldquo;BaZi&rdquo; (八字). Traditionally they are written right to left: hour, day, month, year. The year pillar speaks to roots and
          family background, the month to upbringing and career environment, the day to you and your partner, and the hour to later life
          and children.
        </p>
        <p>If the birth time is unknown, you can still read three pillars. The app shows the hour as blank and marks luck-pillar (大运) timing as approximate.</p>
      </LearnSection>

      <LearnSection id="day-master" title="The Day Master" hanzi="日主" pinyin="Rìzhǔ">
        <p>
          The stem of the day pillar represents you. Everything else in the chart is read by how it relates to this one stem: whether it
          supports you, drains you, controls you or is controlled by you.
        </p>
      </LearnSection>

      <LearnSection id="ten-gods" title="The Ten Gods" hanzi="十神" pinyin="Shí Shén">
        <p>
          The Ten Gods name each relationship to the Day Master: five element relationships, each split by whether the polarity (阴阳) is the same or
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

      <LearnSection id="relatives" title="Family in the chart" hanzi="六亲" pinyin="Liùqīn">
        <p>
          The &ldquo;six relations&rdquo; are father, mother, siblings, partner and children, counted in slightly different ways. A chart shows each in two places: a <strong>star</strong> (星), which is a Ten God (十神), and
          a <strong>palace</strong> (宫), which is a pillar. The rules below come from 《渊海子平》. They follow the elements: the Resource star (印) produces you, so it is your mother; the star that controls hers is her husband, so Indirect Wealth (偏财) is your father.
        </p>
        <RefTable head={["Relative", "Star, male chart 男命", "Star, female chart 女命", "Palace"]}>
          {RELATIVES.map((r) => (
            <tr key={r}>
              <td><Zh>{RELATIVE_INFO[r].hanzi}</Zh> {RELATIVE_INFO[r].english}</td>
              <td>{relativeStars(r, "M")}</td>
              <td>{relativeStars(r, "F")}</td>
              <td><Zh>{SLOT_LABEL[RELATIVE_PALACE[r]][0]}</Zh> {SLOT_LABEL[RELATIVE_PALACE[r]][1]}</td>
            </tr>
          ))}
        </RefTable>
        <p>
          A star after &ldquo;or&rdquo; stands in only when the first is not in the chart. The year pillar (年柱) is the place of grandparents and ancestors. A star on a stem is open to see; one among the hidden stems (藏干) works in the background.
          If its element is favourable (喜), that side of life tends to support you; if unfavourable (忌), it may ask for more patience. A star that is absent does not mean a person is absent: read the palace instead.
        </p>
        <p>
          The app uses the male or female calculation in your profile. The old rules assume a husband and a wife, so if they do not fit your life, read the partner star that does.
        </p>
        <Note>
          The classics disagree. 《滴天髓阐微》 rejects Wealth as the father and Officer as the children: it takes Resource (印) for both parents and Output (食伤) for children in every chart. 《渊海子平》 itself gives two answers for which Output star is a woman&rsquo;s son
          and which her daughter, so the app does not separate them. It uses relatives for reading only; they change no score.
        </Note>
      </LearnSection>

      <LearnSection id="hidden-stems" title="Hidden stems" hanzi="藏干" pinyin="Cánggān">
        <p>
          Each branch contains up to three stems: a main qi (本气), plus middle (中气) and residual qi (余气). A Ten God may be absent from the visible stems yet present
          inside a branch. Practitioners pay special attention when a hidden stem is also &ldquo;exposed&rdquo; (透出) as a visible stem. The full
          table is in <a href="../foundations/#branches" className="underline">Foundations</a>.
        </p>
      </LearnSection>

      <LearnSection id="strength" title="Strength and favourable elements" hanzi="旺衰与用神" pinyin="Wàngshuāi yǔ Yòngshén">
        <p>
          A chart is judged by balance. If the Day Master is <strong>strong</strong> (身强: well supported by its own element and by the element that
          produces it), it benefits from being drained or disciplined: Output (食伤), Wealth (财) and Officer (官杀) elements are favourable. If it is <strong>weak</strong> (身弱),
          it benefits from support: Resource (印) and Companion (比劫) elements. In between, the chart is <strong>balanced</strong> (中和), and the app favours its
          lightest element and the element that produces it. The chosen favourable element is called the <em>Yong Shen</em> (用神). Favourable elements are marked 喜 or 喜用, and unfavourable ones 忌.
        </p>
        <p>
          <strong>Roots</strong> (通根): a stem has a root when a branch hides a stem of the same element. A 丙 (Fire) Day Master has a root in 巳 and 午, and also in 寅, 未 and 戌, which hide Fire.
          A rooted stem can hold its ground; one with no root is easily swayed, however strong it looks. In Practitioner mode the chart&rsquo;s evidence lists the Day Master&rsquo;s roots.
          They are not scored again, because the hidden stems are already weighed. The annual forecast uses the same idea: a year stem with no root (虚浮) has little effect.
        </p>
        <p>The app offers four methods, set per profile in Settings:</p>
        <ul className="ml-5 list-disc space-y-1 max-w-prose">
          <li><strong>Strength balance (扶抑):</strong> weigh every stem and hidden stem, counting the month branch (月令) double because season matters most, then support the weak side.</li>
          <li><strong>Climate adjustment (调候):</strong> a winter chart is &ldquo;cold&rdquo; and needs Fire (火); a summer chart is &ldquo;hot&rdquo; and needs Water (水).</li>
          <li><strong>Structure (格局):</strong> name the chart by the Ten God of the month branch, then follow that structure&rsquo;s classical remedy.</li>
          <li><strong>Manual:</strong> enter the favourable elements your teacher or your own study gives you.</li>
        </ul>
        <Note kind="simplified">
          <p>
            Strength uses fixed weights (stems 1, hidden stems 1 · ½ · 0.3, month ×{STRENGTH.monthMultiplier}). It calls a chart strong above
            {" "}{STRENGTH.strongAbove * 100}% support, weak below {STRENGTH.weakBelow * 100}%, and balanced in between. Climate adjustment uses only the season, not the
            full 穷通宝鉴 table. Special structures, where the chart follows its dominant element (从格, 专旺), are flagged but not handled. Treat the result as a starting
            point for your own judgement.
          </p>
        </Note>
      </LearnSection>

      <LearnSection id="life-stages" title="The twelve life stages" hanzi="十二长生" pinyin="Shí'èr Chángshēng">
        <p>
          Each stem is pictured as living a life around the twelve branches, from birth to its peak, then to rest and a new conception. The stage shows how much energy the stem has at a branch.
          In Practitioner mode, the last line of each pillar is your Day Master&rsquo;s (日主) stage there, including the luck pillar (大运) and the year (流年).
        </p>
        <RefTable compact caption="Where each stem reaches each stage" head={["Stage", "Image", ...STEMS.map((x) => <Zh key={x}>{s(x)}</Zh>)]}>
          {LIFE_STAGES.map((g) => (
            <tr key={g}>
              <td><HanziPinyin hanzi={LIFE_STAGE_INFO[g].hanzi} pinyin={LIFE_STAGE_INFO[g].pinyin} /></td>
              <td className="min-w-44 text-ink-soft"><span className="text-ink">{LIFE_STAGE_INFO[g].english}.</span> {LIFE_STAGE_INFO[g].meaning}</td>
              {STEMS.map((x) => <td key={x}><Zh serif>{b(BRANCHES.find((y) => lifeStageOf(x, y) === g)!)}</Zh></td>)}
            </tr>
          ))}
        </RefTable>
        <p>
          Yang stems (阳干) move forward through the branches and yin stems (阴干) backward, so a yin stem is born where its yang partner dies (阳生阴死). Earth has no cycle of its own and follows Fire: 戊 with 丙, 己 with 丁.
          For example, a 丙 Day Master is at Birth (长生) in 寅, at its Peak (帝旺) in 午 and in the Tomb (墓) in 戌.
        </p>
        <p>
          The names are images, not events. Illness, Death and Tomb say the stem is resting, and a chart can have them and be perfectly sound. Use the stage as colour: strength (旺衰) comes from the whole chart.
        </p>
        <Note>
          Schools disagree about yin stems. 《三命通会》 gives the backward cycle; 《滴天髓阐微》 calls it a great mistake to judge by, and has yin and yang of one element live and die together (同生同死). For a yin Day Master, the chart&rsquo;s evidence in Practitioner mode shows both.
          The app does not count the stages in any score.
        </Note>
      </LearnSection>

      <LearnSection id="interactions" title="Combinations, clashes and punishments" hanzi="合冲刑害" pinyin="Hé Chōng Xíng Hài">
        <p>
          Pillars interact with each other, and with the luck pillar (大运), the year (流年) and the day (流日) you are living through. Combinations (合) bind and
          cooperate. Clashes (冲) shake things loose and bring movement or conflict. Harms (害) and punishments (刑) bring quieter friction. The app draws these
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
          <RefTable compact caption="Three harmony 三合 (two of three = half, 半合)" head={["Group", "Element"]}>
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
          Whether a combination actually <em>transforms</em> (合化) into its new element depends on conditions such as season support and adjacency.
          The app shows combinations by default and only lets them change the strength calculation if you turn on &ldquo;Evaluate
          transformations&rdquo; in Settings.
        </Note>
      </LearnSection>

      <LearnSection id="luck" title="Luck pillars and annual flow" hanzi="大运与流年" pinyin="Dàyùn yǔ Liúnián">
        <p>
          From the month pillar, the chart unfolds in ten-year luck pillars (大运). For a Yang year stem they run forward for the male calculation
          and backward for the female; for a Yin year stem the reverse. The first one begins some years after birth, counted from the days to
          the nearest <em>jie</em> (节) term (three days to a year). Each year also brings its own pillar (流年), changing at Li Chun (立春, around 4 February) rather than 1 January, and the app lists how both
          interact with your birth chart (命局).
        </p>
        <p>
          <strong>How a decade is rated.</strong> The app checks the luck pillar&rsquo;s stem and branch against your favourable elements (喜用), reading the branch by its main hidden stem:
        </p>
        <RefTable compact head={["Stem and branch", "Advisor shows", "In the annual forecast"]}>
          <tr><td>Both favourable</td><td>Easier</td><td className="text-ink-soft">Lifts the year</td></tr>
          <tr><td>One of each</td><td>Even</td><td className="text-ink-soft">Neither lifts nor weighs on it</td></tr>
          <tr><td>Both unfavourable</td><td>Slower</td><td className="text-ink-soft">Weighs on the year</td></tr>
        </RefTable>
        <p>
          The rating describes the background of ten years, not each year in it, and it depends on the favourable elements being right.
          When one luck pillar gives way to the next (交运) partway through a year, the annual forecast tells you, and uses the one in effect for most of that year.
        </p>
      </LearnSection>

      <LearnSection id="annual-forecast" title="How the annual forecast works" hanzi="流年运势" pinyin="Liúnián Yùnshì">
        <p>
          The forecast compares the year pillar (流年) with your chart, then does the same for each of the twelve solar months (流月). The Ten God (十神) of the
          stem describes what shows on the surface, and that of the branch&rsquo;s main hidden stem what works underneath.
        </p>
        <p>The outlook follows principles from two classical texts, in this order:</p>
        <ol className="list-decimal space-y-2 pl-6">
          <li><strong>Stem</strong> (天干): the year is weighed by its stem first. A stem with no root in any branch (虚浮), or tied up by a combination (合绊), has little effect.</li>
          <li><strong>Branch</strong> (地支): considered second. If it completes a full three-harmony (三合) or directional (三会) group, it acts as that group&rsquo;s element.</li>
          <li><strong>Clash</strong> (冲): a strong clash removes what it hits, which helps if that was unfavourable and hurts if it was favourable. A weak clash only provokes it. Clashes between Earth (土) branches (辰戌丑未) are lighter.</li>
          <li><strong>Day Master and year</strong> (日犯岁君, 岁伤日干, 天克地冲): direct conflict matters mostly when the Day Master is weak and nothing eases it.</li>
          <li><strong>Luck pillar</strong> (大运): a favourable decade lifts the year and an unfavourable one weighs on it. It is judged by its branch and stem together. If the stems of the decade and the year conflict (岁运相战), that hurts when the favourable one is overpowered and nothing eases it, and helps when a favourable year overpowers an unfavourable decade.</li>
        </ol>
        <p>
          When stem and branch agree, the outlook starts as supportive or challenging. When they differ, or the stem has little effect, it starts as mixed with a lean.
          The later steps can each move it up or down. When a clashed branch, or the year itself, also pairs with another branch, some schools say the clash is forgotten (贪合忘冲); the app notes this but does not count it. Months use the first four steps. They leave out the fifth and the two rules about the year stem, because those already count towards the year.
        </p>
        <p>
          &ldquo;Your year by topic&rdquo; compares the year&rsquo;s animal with all four of yours. The pillar shows the area of life: year for family background and social circle, month for career, parents
          and siblings, day for yourself, your partner and home, hour for children, juniors, projects and assets. Clashes and full groups use steps 2 and 3. A pairing (六合) with the year is only noted, because
          one that does not transform ties things up (羁绊). Punishments (刑) and harms (害) are shown as &ldquo;schools differ&rdquo;: 《三命通会》 describes them, while 《滴天髓阐微》 rejects them.
        </p>
        <p>
          &ldquo;Money, work, relationships and support&rdquo;, in the full basis, sorts the same findings into money, work, relationships, and support and learning. Wealth (财) goes to money, Officer (官杀) and
          Output (食伤) to work, and Resource (印) to support. Peers (比劫) count as support when favourable, and as competition for money when not. Clashes to the month pillar go to work,
          and to the day pillar to relationships. Stars can only make an area &ldquo;active&rdquo;, never good or bad.
        </p>
        <p>
          Tai Sui (太岁, Tàisuì) compares the year&rsquo;s animal with your birth-year animal: the same (值), a clash (冲), punishment (刑),
          harm (害) or destruction (破). It is shown separately. A clash can still count under step 3, by the element it affects.
        </p>
        <p>
          The stars of the year (流年神煞, Liúnián Shénshà) are placed on animals, and your chart has four. Most published forecasts read only the birth-year animal; reading the stars on the month, day and hour animals too, each for its own area of life, is modern practice. Each animal gets one star from a <a href="#twelve-stars" className="underline">cycle of twelve</a>,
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

      <LearnSection id="repeated-pillars" title="Repeated and opposed pillars" hanzi="伏吟 · 反吟 · 岁运并临" pinyin="Fúyín · Fǎnyín · Suìyùn Bìnglín">
        <p>Some years bring back one of your own pillars, or its exact opposite. The forecast names three cases:</p>
        <ul className="ml-5 list-disc space-y-2 max-w-prose">
          <li><strong>Repeated pillar (伏吟):</strong> the year has the same stem and branch as one of your four pillars. If you were born on a 丙午 day, 2026 (丙午) repeats it. That pillar&rsquo;s themes are amplified, and old matters can resurface.</li>
          <li><strong>Full opposition (反吟, 天克地冲):</strong> the branches clash and one stem controls the other, as 壬子 does with 丙午. It points to a marked change in the area that pillar stands for.</li>
          <li><strong>Year matches luck pillar (岁运并临):</strong> the year and your current luck pillar are the same. Both act more strongly, for better or worse.</li>
        </ul>
        <p>
          Popular advice often treats all three as bad. Here, a repeated pillar is only noted. Opposition to the day pillar (日柱) counts against the year only when your Day Master is weak (身弱). The clash itself, on any pillar, is judged by step 3 of the forecast above.
          Year matching luck pillar counts against the year only when its stem is your Seven Killings (七杀), or its branch is the Blade (羊刃) of a Yang Day Master.
        </p>
        <Note>Qimen uses the names 伏吟 and 反吟 too, for a whole chart whose stars sit at home or opposite it. See <a href="../qimen/#markers" className="underline">Qimen formations</a>.</Note>
      </LearnSection>

      <LearnSection id="tai-sui" title="Offending Tai Sui" hanzi="犯太岁" pinyin="Fàn Tàisuì">
        <p>
          Tai Sui (太岁) is the year&rsquo;s ruling star, and sits on the year&rsquo;s animal. A birth-year animal (生肖) that meets it in one of five ways is said to &ldquo;offend&rdquo; it.
          Find the year&rsquo;s animal on the left to see who is affected:
        </p>
        <RefTable caption="Birth-year animals affected, by the year's animal" head={["Year", ...TAI_SUI_RELATIONS.map((r) => <span key={r}><Zh>{TAI_SUI_COPY[r].hanzi.slice(0, 1)}</Zh> {TAI_SUI_COPY[r].english}</span>)]}>
          {BRANCHES.map((y) => (
            <tr key={y}>
              <td><Zh serif>{b(y)}</Zh> {BRANCH_INFO[y].animal}</td>
              {TAI_SUI_RELATIONS.map((r) => {
                const hit = BRANCHES.filter((x) => taiSuiRelations(x, y).includes(r));
                return <td key={r} className="text-ink-soft">{hit.length ? hit.map((x) => <span key={x} className="block whitespace-nowrap"><Zh>{b(x)}</Zh> {BRANCH_INFO[x].animal}</span>) : "—"}</td>;
              })}
            </tr>
          ))}
        </RefTable>
        <dl className="max-w-prose space-y-2 text-sm">
          {TAI_SUI_RELATIONS.map((r) => (
            <div key={r}><dt className="inline font-medium"><Zh>{TAI_SUI_COPY[r].hanzi}</Zh> {TAI_SUI_COPY[r].english}.</dt> <dd className="inline text-ink-soft">{TAI_SUI_COPY[r].meaning}</dd></div>
          ))}
        </dl>
        <p>
          One animal can meet Tai Sui in two ways at once. Your own birth-year animal coming round again, every twelve years, is also called <Zh>本命年</Zh> (Běnmìngnián).
          These are a prompt to plan ahead, not a verdict: being on the list does not by itself change the app&rsquo;s outlook, though a clash can still count under step 3 of the forecast.
        </p>
      </LearnSection>

      <LearnSection id="twelve-stars" title="The twelve stars" hanzi="十二神煞" pinyin="Shí'èr Shénshà">
        <p>
          Two different sets go by this name. Both put one star on each of the twelve branches, so every animal always has one from each set.
          They differ in where the count starts: the first from the year&rsquo;s own animal, the second from its three-harmony group (三合).
        </p>
        <p>
          <strong>Counted from Tai Sui</strong> (岁前十二神). Tai Sui sits on the year&rsquo;s animal and the rest follow, one branch at a time. In a Horse year (午),
          Tai Sui is on the Horse, the Sun on the Goat (未), Mourning Gate on the Monkey (申), and so on round to Illness Charm on the Snake (巳).
          This is the main star on each animal in the annual forecast and on the Zodiac page.
        </p>
        <RefTable caption="Branches forward from the year's own, and how the app reads each star" head={["Forward", "Star", "English", "Meaning"]}>
          {YEAR_CYCLE_STARS.map((x, i) => (
            <tr key={x}>
              <td className="tabular-nums">{i}</td>
              <td><HanziPinyin hanzi={STAR_COPY[x].hanzi} pinyin={CYCLE_PINYIN[x]} /></td>
              <td>{STAR_COPY[x].english}</td>
              <td className="text-ink-soft">{STAR_COPY[x].meaning}</td>
            </tr>
          ))}
        </RefTable>
        <p>
          <strong>Counted from the three-harmony group</strong> (将前十二神). Years in the same group place these stars alike: Tiger, Horse and Dog years (寅午戌) all
          put Robbery Sha (劫煞) on the Pig (亥). The app&rsquo;s forecast places them by the year. In a birth chart they are traditionally placed by the
          birth-year or birth-day branch; there the app uses only Travelling Horse (驿马) and Peach Blossom (桃花).
        </p>
        <RefTable caption="Where each star falls, by the group of the year" head={["Star", "Also called", "English", ...TRIOS.map((t) => <Zh key={t[0]}>{t.map(b).join("")}</Zh>)]}>
          {TRIO_STARS.map((x, i) => (
            <tr key={x.hanzi}>
              <td><HanziPinyin hanzi={x.hanzi} pinyin={x.pinyin} /></td>
              <td>{x.also ? <Zh>{x.also}</Zh> : <span className="text-ink-faint">—</span>}</td>
              <td>{x.star ? STAR_COPY[x.star].english : <span className="text-ink-soft">Not used in the app</span>}</td>
              {TRIO_PLACES.map((at, k) => <td key={k}><Zh serif>{b(at[i]!)}</Zh></td>)}
            </tr>
          ))}
        </RefTable>
        <dl className="max-w-prose space-y-2 text-sm">
          {TRIO_STARS.map((x) => x.star && (
            <div key={x.hanzi}><dt className="inline font-medium"><Zh>{STAR_COPY[x.star].hanzi}</Zh> {STAR_COPY[x.star].english}.</dt> <dd className="inline text-ink-soft">{STAR_COPY[x.star].meaning}</dd></div>
          ))}
        </dl>
        <Note>
          None of these stars changes the outlook. Names and groupings vary between schools, and the softened meanings are this app&rsquo;s own wording.
          The almanac has two more cycles of twelve, which describe days and hours rather than animals: the <a href="../tong-shu/#officers" className="underline">Day Officers</a> (建除十二神)
          and the <a href="../tong-shu/#paths" className="underline">Yellow and Black Path</a> spirits (黄道黑道).
        </Note>
      </LearnSection>

      <LearnSection id="year-stars" title="The other yearly stars" hanzi="流年神煞" pinyin="Liúnián Shénshà">
        <p>
          Besides the two sets of twelve, the annual forecast places these {OTHER_STARS.length} entries. Most follow the year&rsquo;s branch (地支), and a few its stem (天干).
          Two names on one line always fall together and are read together. The small text says how each is placed, with {EXAMPLE_YEAR.year} ({s(EXAMPLE_YEAR.stem)}{b(EXAMPLE_YEAR.branch)}) as the example.
        </p>
        {(["helpful", "care"] as const).map((tone) => (
          <RefTable key={tone} caption={tone === "helpful" ? "Usually read as helpful" : "Usually read as a reason to take care"} head={["Star", "English", "Meaning, and where it falls"]}>
            {OTHER_STARS.filter((x) => STAR_COPY[x].tone === tone).map((x) => (
              <tr key={x}>
                <td><HanziPinyin hanzi={STAR_COPY[x].hanzi} pinyin={OTHER_STAR_PINYIN[x]} /></td>
                <td>{STAR_COPY[x].english}</td>
                <td>{STAR_COPY[x].meaning} <span className="mt-1 block text-xs text-ink-soft">{starRule(x, EXAMPLE_YEAR)}</span></td>
              </tr>
            ))}
          </RefTable>
        ))}
        <Note kind="provisional">
          Sources disagree on where some of these fall; those are marked provisional in their placement. English names have no agreed standard, and the meanings are softened in this app&rsquo;s own words.
          &ldquo;{STAR_TONE.helpful.label}&rdquo; and &ldquo;{STAR_TONE.care.label.toLowerCase()}&rdquo; are only labels: no star changes the outlook.
        </Note>
      </LearnSection>
    </>
  );
}
