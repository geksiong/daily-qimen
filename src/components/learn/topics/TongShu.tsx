import { BRANCH_INFO, OFFICERS, OFFICER_INFO, PALACE_INFO, TWELVE_GODS, TWELVE_GOD_INFO, type Branch } from "@/engine/glossary";
import { annualCenter, fiveYellowPalace, sanShaPalace } from "@/engine/tongShuEngine";
import { DIRECTION_NAME } from "@/lib/format";
import { Zh } from "../../ui/Zh";
import { HanziPinyin, LearnSection, Note, RefTable } from "../primitives";

const TRIADS: Branch[][] = [["shen", "zi", "chen"], ["yin", "wu_branch", "xu"], ["si", "you", "chou"], ["hai", "mao", "wei"]];
const YEARS = Array.from({ length: 9 }, (_, i) => 2024 + i);

export function TongShu() {
  return (
    <>
      <LearnSection id="officers" title="The twelve Day Officers" hanzi="建除十二神" pinyin="Jiànchú Shí'èr Shén">
        <p>
          Every day carries one of twelve officers, in a sequence that restarts each solar month. The classical verse sorts them:
        </p>
        <blockquote className="border-l-2 border-cinnabar pl-4">
          <Zh serif className="block text-lg tracking-wider">建满平收黑，除危定执黄，成开皆可用，破闭不相当。</Zh>
          <p className="text-sm text-ink-soft">
            Establish (建), Full (满), Balance (平) and Receive (收) are black; Remove (除), Danger (危), Stable (定) and Initiate (执) are yellow; Success (成) and Open (开) are both usable;
            Destruction (破) and Close (闭) are unsuitable.
          </p>
        </blockquote>
        <RefTable head={["Officer", "English", "In the verse", "Meaning"]}>
          {OFFICERS.map((o) => (
            <tr key={o}>
              <td><HanziPinyin hanzi={OFFICER_INFO[o].hanzi} pinyin={OFFICER_INFO[o].pinyin} /></td>
              <td>{OFFICER_INFO[o].english}</td>
              <td><span className={`rounded-full px-2 py-0.5 text-xs ${OFFICER_INFO[o].baseSignal === "green" ? "st-green" : "st-red"}`}>{OFFICER_INFO[o].baseSignal === "green" ? "Usable" : "Avoid"}</span></td>
              <td className="text-ink-soft">{OFFICER_INFO[o].meaning}</td>
            </tr>
          ))}
        </RefTable>
        <p>
          An officer&rsquo;s value depends on the task. Establish (建) is &ldquo;black&rdquo; in the verse, yet many almanacs favour it for launching
          something new. Destruction (破) is poor for starting things but suits demolition, ending agreements and medical procedures. The
          app reflects this: each intent has favoured officers that override the verse. See <a href="../daily-guide/#signals" className="underline">how the daily guide works</a>.
        </p>
      </LearnSection>

      <LearnSection id="paths" title="Yellow and Black Path" hanzi="黄道黑道" pinyin="Huángdào Hēidào">
        <p>
          A second cycle of twelve spirits governs both days and two-hour periods. Six are auspicious &ldquo;Yellow Path&rdquo; (黄道) spirits and
          six are &ldquo;Black Path&rdquo; (黑道). In the app they colour the two-hour timeline, and you can choose to use them for the day signal too.
        </p>
        <RefTable head={["Spirit", "English", "Path"]}>
          {TWELVE_GODS.map((g) => (
            <tr key={g}>
              <td><HanziPinyin hanzi={TWELVE_GOD_INFO[g].hanzi} pinyin={TWELVE_GOD_INFO[g].pinyin} /></td>
              <td>{TWELVE_GOD_INFO[g].english}</td>
              <td><span className={`rounded-full px-2 py-0.5 text-xs ${TWELVE_GOD_INFO[g].path === "huang_dao" ? "st-green" : "st-red"}`}>{TWELVE_GOD_INFO[g].path === "huang_dao" ? "Yellow 黄道" : "Black 黑道"}</span></td>
            </tr>
          ))}
        </RefTable>
      </LearnSection>

      <LearnSection id="special-days" title="Days to avoid" hanzi="忌日" pinyin="Jì rì">
        <ul className="ml-5 list-disc space-y-2 max-w-prose">
          <li><strong>Four Extinctions (四绝):</strong> the day before Start of Spring (立春), Summer (立夏), Autumn (立秋) and Winter (立冬), when one season&rsquo;s energy is exhausted.</li>
          <li><strong>Four Separations (四离):</strong> the day before each equinox (春分, 秋分) and solstice (夏至, 冬至), when the old and new halves of the year part.</li>
          <li><strong>Year Breaker (岁破):</strong> a day whose branch clashes the year&rsquo;s branch.</li>
          <li><strong>Personal clash (日冲):</strong> a day whose branch clashes your own day or year branch. This is the personal check the app runs for you.</li>
        </ul>
        <p>The date finder never offers Four Extinction or Four Separation days, and excludes personal-clash and Destruction days unless your intent is about releasing or ending something.</p>
      </LearnSection>

      <LearnSection id="directions" title="Directions to avoid" hanzi="煞方" pinyin="Shà fāng">
        <p>
          <strong>Three Killings (三煞)</strong> sit opposite the direction of a branch&rsquo;s three-harmony group (三合). The app uses the day&rsquo;s
          branch by default, because it advises on which way to face for a few hours. The annual forecast uses the year&rsquo;s branch, because it is about
          sectors to leave undisturbed all year. So the two can name different directions. Settings can switch the daily advice to the year or both.
        </p>
        <RefTable head={["When the branch is", "Avoid"]}>
          {TRIADS.map((t) => {
            const p = sanShaPalace(t[0]!);
            return <tr key={t[0]}><td><Zh serif>{t.map((x) => BRANCH_INFO[x].hanzi).join(" ")}</Zh></td><td>{DIRECTION_NAME[PALACE_INFO[p].direction]} <Zh>{PALACE_INFO[p].directionHanzi}</Zh></td></tr>;
          })}
        </RefTable>
        <Note kind="provisional">
          <p>
            Old date-selection books place Three Killings by the year, month or day, and mostly apply it to building and burial. 《选择纪要》 (1867) also uses
            the day&rsquo;s Three Killings for a person: it tells the chief mourner at a funeral which side to avoid. Using it to choose which way to face for
            any activity goes further than that, and is this app&rsquo;s own choice. The well-known rule that you may face Three Killings but not back onto it
            (可向不可坐) is about buildings and graves, so the app does not apply it to people.
          </p>
        </Note>
        <p>
          <strong>Five Yellow (五黄)</strong> is the flying star 5 of the Nine Stars (九星). It is considered the most troublesome direction to face or
          disturb. Each year&rsquo;s centre star (中宫) drops by one, changing at Start of Spring, so the Five Yellow moves around the compass every year:
        </p>
        <RefTable head={["Year (from 立春)", "Centre star", "Five Yellow"]}>
          {YEARS.map((y) => {
            const c = annualCenter(y);
            const p = fiveYellowPalace(c);
            return <tr key={y}><td className="tabular-nums">{y}</td><td className="tabular-nums">{c}</td><td>{p ? <>{DIRECTION_NAME[PALACE_INFO[p].direction]} <Zh>{PALACE_INFO[p].directionHanzi}</Zh></> : <>Centre <Zh>中</Zh> (no direction)</>}</td></tr>;
          })}
        </RefTable>
        <p>
          By default the app avoids the yearly Five Yellow. Settings can add the monthly one, or use the daily one <em>instead of</em> the yearly. All three follow the same flying-star rules.
        </p>
        <p>
          The annual forecast also lists four sectors that are traditionally left undisturbed for the whole year: the yearly Five Yellow and Three Killings, <strong>Tai Sui</strong> (太岁),
          the direction of the year&rsquo;s own branch, and the <strong>Year Breaker</strong> (岁破), directly opposite it. The last two cover only 15° each. The concern is disturbing them with building work,
          so they do not change the app&rsquo;s advice on which way to face.
        </p>
      </LearnSection>

      <LearnSection id="yi-ji" title="Suitable and avoid lists" hanzi="宜忌" pinyin="Yí Jì">
        <p>
          Printed almanacs list, for each day, activities that are suitable (宜) and to be avoided (忌): weddings (嫁娶), moving house (移徙), signing
          contracts (立券), starting construction (动土) and so on. Practitioner mode shows these in Chinese on the Today page.
        </p>
        <Note kind="provisional">English translations of the activity names are not available yet.</Note>
      </LearnSection>
    </>
  );
}
