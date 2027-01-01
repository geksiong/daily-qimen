import { LearnSection, Note } from "../primitives";
import { SolarTermTable } from "../SolarTermTable";

export function Calendar() {
  return (
    <>
      <LearnSection id="solar-terms" title="The 24 solar terms" hanzi="二十四节气" pinyin="Èrshísì Jiéqì">
        <p>
          These systems run on the sun, not the moon. The solar year is divided into 24 terms, each starting when the sun reaches a
          further 15° along the ecliptic. They alternate between <em>jie</em> (节), which open a month, and <em>qi</em> (气), which mark its middle.
          BaZi (八字) and Qimen (奇门) use solar terms for their year and month pillars (年柱, 月柱). The Bone Weight (称骨) calculator is a separate traditional method that
          uses the lunar birth month and day.
        </p>
        <SolarTermTable />
      </LearnSection>

      <LearnSection id="year-month" title="When years and months change" hanzi="立春换年" pinyin="Lìchūn huàn nián">
        <p>
          For BaZi, the year begins at <strong>Start of Spring</strong> (立春, around 4 February), not at Chinese New Year (春节) and not on 1 January.
          Someone born on 1 February belongs to the previous year&rsquo;s pillar. Each month begins at a <em>jie</em> (节) term at its exact
          astronomical moment, so a birth a few minutes either side of 立春 can change both the year and the month pillar.
        </p>
        <Note>
          Solar-term moments are global instants. This app compares the birth instant in UTC with the term instant, so a birth in London is
          judged by the same moment as a birth in Beijing. Some software instead applies Beijing&rsquo;s clock time to everyone, which can
          misplace births near a term boundary by up to a day.
        </Note>
      </LearnSection>

      <LearnSection id="shi-chen" title="Two-hour periods" hanzi="时辰" pinyin="Shíchen">
        <p>
          The day has twelve <em>shi chen</em> (时辰) of two hours each, named by the branches: 子 Zi runs 23:00–01:00, 丑 Chou 01:00–03:00, and so on to
          亥 Hai 21:00–23:00. The stem of the hour pillar (时柱) follows from the day&rsquo;s stem, so the same branch hour has a different pillar on
          different days. Qimen charts are cast per <em>shi chen</em>.
        </p>
      </LearnSection>

      <LearnSection id="true-solar-time" title="True Solar Time" hanzi="真太阳时" pinyin="Zhēn Tàiyáng Shí">
        <p>
          Clock time is shared across a whole time zone, but the sun is overhead at different moments as you move east or west. Some schools
          therefore set the hour pillar by the sun. True Solar Time corrects the clock in two steps:
        </p>
        <ol className="ml-5 list-decimal space-y-1 max-w-prose">
          <li><strong>Longitude (经度):</strong> 4 minutes for every degree you are east (+) or west (−) of your zone&rsquo;s reference meridian.</li>
          <li><strong>Equation of Time (均时差):</strong> up to about ±16 minutes across the year, because Earth&rsquo;s orbit is elliptical and tilted.</li>
        </ol>
        <p>
          Singapore uses UTC+8, whose meridian is 120°E, but sits at about 104°E. Its sun therefore runs roughly an hour behind the clock: a
          birth at 12:30 on the clock happened in the 11:00–13:00 Wu hour (午时) by the sun, and the boundary is not where the clock suggests.
          Kashgar, on Beijing time at 76°E, is nearly three hours behind.
        </p>
        <Note>True Solar Time is off by default, because the sample charts this app was checked against use clock time. You can turn it on per profile in Settings. Without a birthplace or birth time it is not applied.</Note>
      </LearnSection>

      <LearnSection id="zi-hour" title="The Zi hour question" hanzi="早晚子时" pinyin="Zǎo wǎn Zǐ shí">
        <p>
          The Zi hour (子时) straddles midnight, so schools disagree on when the <em>day</em> changes:
        </p>
        <ul className="ml-5 list-disc space-y-1 max-w-prose">
          <li><strong>Split (早晚子, this app&rsquo;s default):</strong> 23:00–00:00 is the &ldquo;late Zi&rdquo; (晚子时) of the current day. The hour pillar moves to Zi, but the day pillar (日柱) changes only at midnight.</li>
          <li><strong>Unified (子初换日):</strong> the new day begins at 23:00, so both the day and hour pillars change then.</li>
        </ul>
        <p>For anyone born between 23:00 and midnight this changes the Day Master (日主) itself, so check which convention your teacher uses. Settings lets you choose.</p>
        <p>The choice also reaches Qimen. Under Unified, the chart&rsquo;s day moves on at 23:00, so on some nights the Ju (局) changes then instead of at midnight.</p>
        <Note>
          &ldquo;Timeline day starts&rdquo; in Settings is a different choice. It only decides which Zi hour is listed under a date: the one that began the night
          before, or one split at midnight. It does not change when the day pillar changes.
        </Note>
      </LearnSection>
    </>
  );
}
