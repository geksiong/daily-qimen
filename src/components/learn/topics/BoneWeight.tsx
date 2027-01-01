import Link from "next/link";
import { Zh } from "../../ui/Zh";
import { BoneWeightTables } from "../BoneWeightTables";
import { BoneWeightVerseBrowser } from "../BoneWeightVerseBrowser";
import { LearnSection, Note, RefTable } from "../primitives";

export function BoneWeight() {
  return <>
    <LearnSection id="method" title="The four weights" hanzi="年月日时" pinyin="Nián yuè rì shí">
      <p><Zh>称骨</Zh> (chēnggǔ, literally &ldquo;weighing the bones&rdquo;) is a traditional fortune method. It assigns a fixed weight to four birth details, adds them, and uses the total to select a classical verse. The number is measured in <em>liang</em> (<Zh>两</Zh>) and is a table value, not a physical measurement.</p>
      <RefTable head={["Part", "What the calculator looks up"]}>
        <tr><td>Year <Zh>年</Zh></td><td>The 60-year stem and branch pair of the lunar birth year.</td></tr>
        <tr><td>Month <Zh>月</Zh></td><td>The numbered lunar birth month.</td></tr>
        <tr><td>Day <Zh>日</Zh></td><td>The day within that lunar month, from 1 to 30.</td></tr>
        <tr><td>Hour <Zh>时</Zh></td><td>One of twelve two-hour periods, from Zi (<Zh>子</Zh>, 23:00–01:00) to Hai (<Zh>亥</Zh>, 21:00–23:00).</td></tr>
      </RefTable>
      <p>The weights are added in tenths of a liang, so the sum is exact. Gender does not change the four lookup weights in this version.</p>
    </LearnSection>

    <LearnSection id="calendar-rules" title="Calendar and hour rules" hanzi="历法与时辰" pinyin="Lìfǎ yǔ shíchen">
      <p>Enter the <strong>Gregorian date</strong> and recorded local clock time. The calculator converts the date to the lunar calendar (<Zh>农历</Zh>) for its year, month, and day. A leap month (<Zh>闰月</Zh>) uses the same weight as its numbered month.</p>
      <p>At 23:00, the Zi hour (<Zh>子时</Zh>) begins and this calculator advances the lunar day. A birth at 22:59 and one at 23:00 can therefore receive different day weights. The hour weight follows the recorded local clock time; the calculator does not adjust it for longitude or daylight saving time.</p>
      <Note>BaZi (<Zh>八字</Zh>) year and month pillars (<Zh>年柱</Zh>, <Zh>月柱</Zh>) change at solar terms (<Zh>节气</Zh>), and the app&rsquo;s BaZi settings can use True Solar Time (<Zh>真太阳时</Zh>). Bone Weight here follows its own lunar-date lookup rules. See <Link href="../calendar/#year-month" className="underline">Calendar and time</Link> for the distinction.</Note>
    </LearnSection>

    <LearnSection id="weight-tables" title="Browse the weight tables" hanzi="骨重表" pinyin="Gǔzhòng biǎo">
      <p>Open any table below to inspect the exact values used by this calculator. Each value is shown in liang; 0.1 liang is one <em>qian</em> (<Zh>钱</Zh>). The year table runs through all 60 stem and branch pairs, while the other tables cover 12 months, 30 days and 12 birth hours.</p>
      <BoneWeightTables />
    </LearnSection>

    <LearnSection id="example" title="Worked example" hanzi="算例" pinyin="Suànlì">
      <p>For 15 March 1990 at 10:30, the lunar date is <Zh>庚午年二月十九</Zh> and the time falls in <Zh>巳时</Zh>.</p>
      <RefTable head={["Part", "Weight"]}>
        <tr><td><Zh>庚午</Zh> year</td><td>0.9 liang</td></tr>
        <tr><td>Second lunar month</td><td>0.7 liang</td></tr>
        <tr><td>Nineteenth lunar day</td><td>0.5 liang</td></tr>
        <tr><td><Zh>巳</Zh> hour</td><td>1.6 liang</td></tr>
        <tr><td><strong>Total</strong></td><td><strong>3.7 liang</strong></td></tr>
      </RefTable>
      <p><Link href="/bone-weight/" className="font-medium text-cinnabar underline underline-offset-2">Try the Bone Weight calculator →</Link></p>
    </LearnSection>

    <LearnSection id="verses" title="Reading the verses" hanzi="称骨歌" pinyin="Chēnggǔ gē">
      <p>Each total from 2.1 to 7.2 liang has a traditional Chinese verse. The result shows the original and an English rendering together. The translations keep images such as scholar&rsquo;s robes, family estates, travel, and wealth, while using plain English where an old phrase would otherwise be unclear.</p>
      <p>These verses reflect an older society&rsquo;s ideas about family, rank, work, and prosperity. Some contain severe claims about hardship or family life. Read them as historical literature and a prompt for reflection, not as a reliable forecast or a verdict on a person.</p>
      <p>The <strong>reading notes</strong> are our own brief descriptions of each verse&rsquo;s themes. They explain the images rather than making a further prediction.</p>
      <BoneWeightVerseBrowser />
    </LearnSection>

    <LearnSection id="sources" title="Sources and attribution" hanzi="来源" pinyin="Láiyuán">
      <p>The four numeric tables used here agree with three separately published full charts: a <a href="https://shunshi.ai/zh-cn/blog/chenggu-ge-weight-chart" target="_blank" rel="noreferrer" className="underline underline-offset-2">Chinese-language weight chart</a>, an <a href="https://ezfate.com/en/bazi-weight/chart" target="_blank" rel="noreferrer" className="underline underline-offset-2">English-language chart</a>, and another <a href="https://www.gao8dou.com/cheng-gu-suan-ming/" target="_blank" rel="noreferrer" className="underline underline-offset-2">full Chinese lookup table</a>. Each publishes the 60 year, 12 month, 30 day and 12 hour values. Their agreement makes the numbers checkable; it does not establish an ancient author or a single canonical edition.</p>
      <p>Matching weights can still yield different totals. One chart treats the second half of a leap lunar month as the following month; another changes the year at Start of Spring (<Zh>立春</Zh>). This app uses the numbered leap month throughout and changes the year at Lunar New Year. Check both the table values and the calendar rules when comparing results.</p>
      <p>The method and poems are traditionally attributed to Yuan Tiangang (<Zh>袁天罡</Zh>), but an authenticated early source for these exact weights has not been established. Verse wording also varies. The English translations and reading notes here were written for this app.</p>
    </LearnSection>
  </>;
}
