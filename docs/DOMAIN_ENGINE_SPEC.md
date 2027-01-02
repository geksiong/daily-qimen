# Deterministic Metaphysics Engine Specification

All identifiers below use the IDs in `GLOSSARY.md`. Default choices are logged in `DECISIONS.md` (referenced as `Dn`). Every engine function is **pure**: `(inputs, schoolConfig) -> result`, no clock reads, no DOM — the caller passes the instant.

## 0. Pre-Implementation Verification: results (tyme4ts 1.5.6, checked 2026-11-29)
- **Solar terms are Beijing time (UTC+8).** `SolarTerm.fromName(2024,'立春').getJulianDay().getSolarTime()` → `2024-02-04 16:27:07`. §1.3 stands.
- **Term-year gotcha:** `SolarTerm.fromName(Y, '冬至')` is the 冬至 of **December Y−1**; index 0 of each year is the previous winter solstice. Use `fromName(Y + 1, '冬至')` for December Y.
- **Zi-hour providers are the opposite of the original spec:** `DefaultEightCharProvider` advances the **day** at 23:00 (= `unified`); `LunarSect2EightCharProvider` keeps the day until 00:00 (= `split`). §2.2 has been corrected.
- **Built-ins used, no custom table needed:** `SixtyCycleDay.getDuty()`; `TwelveStar.getEcliptic().getLuck()` (黄道 → 吉); `SixtyCycle.getExtraEarthBranches()` (Kong Wang); `HeavenStem.getTenStar()`, `getJoyDirection()`, `getWealthDirection()`, `getYangDirection()`, `getYinDirection()`; `EarthBranch.getHideHeavenStems()` (types `MAIN = 2, MIDDLE = 1, RESIDUAL = 0`), `getOpposite()`, `getCombine()`, `getHarm()`; `NineStar` for year, month and day flying stars.
- **`Direction` index + 1 = Luo Shu palace** (北 1, 西南 2, 东 3, 东南 4, 中 5, 西北 6, 西 7, 东北 8, 南 9).
- **Flying stars:** the §6.3 annual, monthly and daily formulas match `LunarYear` / `SixtyCycleMonth` / `SixtyCycleDay.getNineStar()` exactly (45 years; 730 days). The engine uses the library and keeps the formulas as test cross-checks. Caveat: `LunarYear.getNineStar()` changes at Lunar New Year, so the annual star is computed from the **Li Chun** year pillar.

### Original checklist
Before writing adapters, inspect `node_modules/tyme4ts/dist/index.d.ts` and confirm, recording results at the top of `src/engine/tymeAdapter.ts`:
1. **Solar-term timezone:** whether `SolarTerm` instants are expressed in Beijing time (UTC+8). Check with 2024 Li Chun = `2024-02-04 16:27 UTC+8` (≈ `08:27 UTC`). §1.3 assumes UTC+8; adjust the adapter if not.
2. Which class exposes the Day Officer (`getDuty()`), the 12 Gods (`getTwelveStar()` + `getEcliptic()` for Huang/Hei Dao), 28 Mansions, Recommends/Avoids — `LunarDay` vs `SixtyCycleDay` / `SixtyCycleHour` in the installed version.
3. Whether built-ins exist for: Ten Gods (`TenStar`), hidden stems (`getHideHeavenStems()` with main/middle/residual types), Kong Wang (`SixtyCycle.getExtraEarthBranches()`), Joy/Wealth/Nobleman directions on `HeavenStem`. **Prefer built-ins**; fall back to tables in §6 only where missing.

## 1. Time Handling (`src/engine/solarTime.ts`)
### 1.1 Inputs
Birth/event time is stored as **local wall time + IANA zone + lat/lng** (never a JS `Date` alone). Convert wall time → UTC instant with Luxon (D17) so historical DST/zone changes are honoured.

### 1.2 True Solar Time (TST)
```
offsetHours       = zone offset at that instant (Luxon, includes DST)
standardMeridian  = offsetHours * 15
longitudeCorrMin  = (longitude - standardMeridian) * 4
B                 = (360 / 365) * (dayOfYear - 81) * (π / 180)   // dayOfYear in local date
eotMin            = 9.87 * sin(2B) - 7.53 * cos(B) - 1.5 * sin(B)
tstWallTime       = localWallTime + (longitudeCorrMin + eotMin) minutes
```
Note: when DST is active, `standardMeridian` uses the DST offset, so the correction absorbs the DST hour (intended). Offset badge shows `longitudeCorrMin + eotMin`, rounded to the minute, signed.

### 1.3 Pillar time sources (D8)
| Quantity | Time used |
|---|---|
| Year pillar, Month pillar, Qimen solar term & Dun | **UTC instant** compared with solar-term instants (convert tyme4ts term times UTC+8 → UTC) |
| Day pillar, Hour pillar, Zi-hour handling, Shi Chen | **TST wall time** if `use_true_solar_time`, else local wall time |

Implementation: obtain Day/Hour pillars from `SolarTime.fromYmdHms(tst...)`; obtain Year/Month pillars from `SolarTime.fromYmdHms(utcInstant converted to UTC+8 wall time)`. Assemble the `EightChar` from those parts. When the two sources agree (typical), this equals a normal tyme4ts chart.

### 1.4 "Now" location (D9)
Today hub, scrubber, Qimen caster and date finder use the app-level `current_location` setting (city or geolocation). If unset: use device IANA zone, longitude = standard meridian (TST offset = EoT only), and show a "Set location for accurate hours" prompt.

## 2. BaZi Core (`src/engine/baziEngine.ts`)
### 2.1 School config
Stored per profile in `school_config_json`. All options ship in v1. Defaults are shown first; missing keys fall back to the default (forward-compatible).
```jsonc
{
  "use_true_solar_time": false,               // off by default since engine 0.13.0; saved profiles keep their value
  "bazi_zi_hour": "split",                    // split | unified
  "bazi_methodology": "ziping",
  "bazi_yong_shen_method": "strength",        // strength | tiao_hou | ge_ju | manual   (D6, §3.3)
  "bazi_manual_favourable": [],               // Element[]; used only when method = manual
  "bazi_transformations": "display_only",     // display_only | evaluate              (D7, §3.4)
  "qimen_layout": "zhuan_pan",                // zhuan_pan | fei_pan                  (D2, §4.5 / §4.6)
  "qimen_ju_method": "zhi_run",               // zhi_run | chai_bu                    (D3, §4.2)
  "qimen_center_borrow": "kun_2",             // kun_2 | gen_8 | yang_2_yin_8 | by_dun (D4, §4.5)
  "qimen_deity_pair": "yang_gou_chen_zhu_que", // yang_gou_chen_zhu_que | always_bai_hu_xuan_wu | yin_gou_chen_zhu_que (D5, Zhuan Pan only)
  "qimen_fei_pan_direction": "follow_dun",    // follow_dun | always_forward          (§4.6)
  "qimen_void_basis": "by_chart",              // by_chart | always_day | hour           (§4.7)
  "qimen_horse_basis": "by_chart",             // by_chart | always_day | hour           (§4.7)
  "tong_shu_day_signal": "officer_verse",     // officer_verse | twelve_god | both    (D12, §5.2)
  "five_yellow_basis": "annual",              // annual | annual_monthly | daily      (D14, §6.3)
  "san_sha_basis": "day"                      // day | year | year_and_day            (D15, §6.3)
}
```
The scrubber day boundary (D20) is a display preference, not a school setting: app-level `settings.scrubber_day_start` (§8).

A config change invalidates cached results (date finder, Today). Saved journal entries keep their own config in `chart_inputs_json` and are never recomputed silently.

### 2.2 Instantiation
- `const solarTime = SolarTime.fromYmdHms(y, m, d, h, min, s);`
- `const lunarHour = solarTime.getLunarHour();`
- Zi hour (`bazi_zi_hour`):
  - `'split'` (default, 早晚子): 23:00–00:00 advances the Hour pillar only (hour = 子, with the next day's stem cycle); the Day advances at 00:00 → set `LunarHour.provider = new LunarSect2EightCharProvider()` before `getEightChar()`.
  - `'unified'`: 23:00 advances Day and Hour → `DefaultEightCharProvider` (the library default).
  - `LunarHour.provider` is global static state: the adapter sets it, calls `getEightChar()` and restores it inside `try/finally`, every call. Verified: 2024-03-10 23:30 → split `甲辰 丁卯 癸酉 甲子`, unified `甲辰 丁卯 甲戌 甲子`.

### 2.3 Luck cycles
`ChildLimit.fromSolarTime(solarTime, basis === 'M' ? Gender.MAN : Gender.WOMAN)`; iterate `DecadeFortune` 0..9. Annual flow (*Liu Nian*) = year `SixtyCycle` for each year in the selected decade.

### 2.4 Unknown birth time (D10)
- Hour pillar = `null`; all hour-dependent outputs omitted (hour interactions, hour Ten God).
- Da Yun computed from 12:00 local; UI labels start age "approximate (±1 year)".
- Strength weights (§3.3) skip the hour pillar.
- Unknown location → TST off for that profile; zone still required (from city or manual pick).

### 2.5 Ten Gods
For each stem (and each hidden stem) relative to the Day Master, per GLOSSARY §10. Prefer tyme4ts `TenStar`.

## 3. BaZi Analysis
### 3.1 Hidden stems (藏干)
Use tyme4ts hidden stems with types `main | middle | residual`.

### 3.2 Element weights
```
weight(stem in year/month/hour pillar)  = 1.0      (Day Master itself excluded)
weight(hidden stem) = main 1.0 | middle 0.5 | residual 0.3
month-branch hidden stems ×2   (season)
```
Sum per element → `elementWeights: Record<Element, number>`.

### 3.3 Day Master strength & Yong Shen (D6, `bazi_yong_shen_method`)
Strength (below) is always computed and displayed. The favourable set and primary Yong Shen depend on the method:

#### 3.3.1 `strength` (default, 扶抑)
```
support = weights[DM element] + weights[element producing DM]
r       = support / sum(all weights)
strength = r > 0.50 ? 'strong' : r < 0.35 ? 'weak' : 'balanced'
```
| strength | favourable set | primary Yong Shen |
|---|---|---|
| strong | output, wealth, officer elements | officer if companion weight ≥ resource weight, else wealth |
| weak | resource, companion elements | companion if wealth is the heaviest of (output, wealth, officer), else resource |
| balanced | lowest-weight element + its producer | lowest-weight element |

Unfavourable = remaining elements. If `r < 0.15` or `r > 0.80` set `specialStructurePossible: true` and show "Practitioner review suggested" (no 从格 handling in v1). Thresholds are constants in `baziEngine.ts`, to be tuned against `TEST_VECTORS.md`.

#### 3.3.2 `tiao_hou` (調候, simplified seasonal climate)
Season from the month branch:
- Winter (亥 子 丑): primary = **fire**. Favourable = {fire} ∪ the strength-method set, minus water.
- Summer (巳 午 未): primary = **water**. Favourable = {water} ∪ the strength-method set, minus fire.
- Spring/Autumn (寅 卯 辰 / 申 酉 戌): identical to `strength`.

This is a simplification of the 穷通宝鉴 tables. The full 10 × 12 table is a later upgrade (VERIFICATION V3.4).

#### 3.3.3 `ge_ju` (格局, simplified Zi Ping structure)
1. **Structure:** Ten God of the month branch's **main** hidden stem. If a middle/residual hidden stem of the month branch is exposed in the year, month or hour stem and the main one is not, use the exposed one.
2. **Favourable set** by structure group:

| Structure | Favourable groups (in priority order) |
|---|---|
| 正官 | wealth, resource |
| 七杀 | output, resource |
| 正财 / 偏财 | officer, output |
| 食神 | wealth, companion |
| 伤官 | wealth, resource |
| 正印 / 偏印 | officer, companion |
| 比肩 / 劫财 (建禄 / 月刃) | officer, wealth, output |

3. **Primary** = the first listed group, except that a `weak` Day Master takes `resource` (or `companion` if resource is not listed) as primary.

#### 3.3.4 `manual`
Favourable = `bazi_manual_favourable` (must be non-empty; the UI requires it before saving). Primary = its first element.

### 3.4 Interactions & transformations (D7, `bazi_transformations`)
| Type | Pairs / groups |
|---|---|
| Stem combination (天干五合) | 甲己→earth, 乙庚→metal, 丙辛→water, 丁壬→wood, 戊癸→fire |
| Stem clash (天干冲) | 甲庚, 乙辛, 丙壬, 丁癸 |
| Six combinations (六合) | 子丑 earth, 寅亥 wood, 卯戌 fire, 辰酉 metal, 巳申 water, 午未 fire |
| Three harmony (三合) | 申子辰 water, 亥卯未 wood, 寅午戌 fire, 巳酉丑 metal (2 of 3 = half combo, shown dashed) |
| Directional (三会) | 寅卯辰 wood, 巳午未 fire, 申酉戌 metal, 亥子丑 water |
| Six clashes (六冲) | 子午, 丑未, 寅申, 卯酉, 辰戌, 巳亥 |
| Six harms (六害) | 子未, 丑午, 寅巳, 卯辰, 申亥, 酉戌 |
| Punishments (刑) | 寅巳申 (ungrateful), 丑戌未 (bullying), 子卯 (uncivil), self: 辰辰 午午 酉酉 亥亥 |

Interactions are computed natal↔natal, and natal↔transit (Da Yun, Liu Nian, today).

**`display_only` (default):** interactions are drawn and described; element weights (§3.2) are unchanged.

**`evaluate`:** natal combinations may transform before §3.2 weights are summed. Transformations apply natal↔natal only, never to transits.
- **Stem combination** transforms if: the two stems sit in adjacent pillars (Y–M, M–D, D–H); neither is the Day Master; the month branch's element equals the combined element or produces it; and neither stem is clashed by its other neighbouring stem. The transformed stems count as the combined element.
- **Branch combos**, in precedence order: directional trio (all 3 present) > three-harmony trio (all 3 present) > six combination (adjacent pillars, month branch supports, as for stems). A clash on either branch breaks a six combination. All hidden-stem weight of a transformed branch moves to the combined element.
- Each branch takes part in at most one transformation (highest precedence wins).
- The UI marks transformed items with a `化` badge.

### 3.5 Annual forecast (`src/engine/annualForecast.ts`)
- **Year:** Li Chun to the next Li Chun (exact instants). Before Li Chun, "this year" is the previous year. **Months:** twelve, from 寅, each starting at its *jie* term.
- **Luck pillar in effect:** pillar `i` starts at the first start instant plus `10 × i` calendar years. The year uses the pillar in effect at its midpoint and reports any change within it; each month uses its own midpoint.
- **Outlook** (`judge`, VERIFICATION V2.9): an ordered judgement. The principles are quoted from 《滴天髓阐微》 (T) and 《三命通会》 卷二 (S), read on Chinese Wikisource 2026-12-22. The texts give no scale; the ladder is this app's choice.
  1. **Stem** leads: 太岁管一年否泰…故以天干为重 (T); 岁用天元，运用地支 (S). It has little effect if it is unrooted (no hidden stem of its element in its own, natal or luck branches; months also check the year branch) or combined with a natal or context stem other than the Day Master (合而不化，反为羁绊, T). Transits never transform (§3.4). Excluding the Day Master is a convention not checked against these texts.
  2. **Branch**, by main hidden stem: 然地支不可不究 (T). If it completes a full trio (directional before three-harmony) it takes that element.
  3. **Start:** stem and branch agree → ±2; they differ → ±1 with the stem; stem has little effect → ±1 with the branch.
  4. **Clash** with a natal or luck branch: 冲之者有力，则能去之，去凶神则利，去吉神则不利；冲之者无力，则反激之，激凶神则为祸，激吉神虽不为祸，亦不能获福 (T). Strong enough = natal weight (§3.2) of the clashing element and its producer ≥ that of the target and its producer, with +1 to the side the luck branch belongs to. One step at most. 辰戌丑未较轻 (T): no step. **贪合忘冲** is noted only (`easedBy`): any natal, luck or (for months) year branch that forms a 六合 with either side, whatever its distance.
  5. **Against the Day Master**, one step down at most, and only if it is weak: 天克地冲 with the day pillar (日主旺相虽凶无碍，日主休囚必罹凶咎, T); in years also 日犯岁君 (same polarity), unless the year stem is favourable (太岁是用神则无咎, S), a non-day natal or luck stem controls the Day Master or combines with the year stem (五行有救, S), or the Day Master is Yin (在五阴干则轻, S). 岁伤日干，有祸必轻 (S) is noted only.
  6. **Luck pillar** (years only): favourable branch and stem +1, both unfavourable −1, divided 0 (盖头/截脚, 吉凶减半, T). 岁运并临 is −1 only with 七杀 or 羊刃 (独羊刃七煞为凶，财官印绶亦吉, S).
     - **岁运相战** (`luck_conflict`, 何为战, T): one of the luck and year stems controls the other, and they do not combine (that is 和, step 1). If only the controlled stem is favourable, −1; if only the controller is, +1 when it is the year (岁克运…喜丙则吉) and 0 when it is the luck pillar (喜丙，则岁不降运); otherwise 0. No effect if the controller is unrooted or the year stem is limited in step 1. The −1 is dropped if the controlled stem is rooted in its own branch and the controller is not (要丙坐子辰，庚坐申辰), or if another natal stem links the two or controls the controller (局中得戊己泄丙，得壬癸克丙).
  7. **Result:** ≥ 2 `supportive`, ≤ −2 `challenging`, otherwise `mixed` with a lean by sign. Structure (格局) is not judged separately.
- **Tai Sui** (birth-year branch against the year branch): 值 same, 冲 clash, 刑 punishment, 害 harm, 破 destruction (子酉, 丑辰, 寅亥, 卯午, 巳申, 未戌).
- **Special events:** 伏吟 (same pillar as a natal pillar), 反吟 (branches clash and one stem's element controls the other's), 岁运并临 (year pillar = luck pillar). When only the branch repeats the luck pillar's, the forecast notes 同支 (`repeatsLuckBranch`, app wording, V2.12); it does not move the outlook.

### 3.6 Annual stars (`src/engine/annualStars.ts`)
Placement by the year pillar (its branch, or its stem where stated), compared with the birth-year branch (VERIFICATION V2.10) and, on the annual forecast, with the other three natal branches (§3.8, V2.12). Shown there by animal and included in Copy-for-AI; the main star also appears on Today (`yearStar`, by the Li Chun year); not an input to the outlook (§3.5) or the Today signals (§5).
- **Twelve-star cycle**, one branch each, forward from the year branch: 太岁, 太阳, 丧门, 太阴, 官符, 死符, 岁破, 龙德, 白虎, 福德, 吊客, 病符.
- **红鸾** is 卯 in a 子 year and moves backward; **天喜** is opposite it. (《三命通会》 卷三 also has a seasonal 天喜, not used.)
- **驿马, 桃花, 将星, 华盖** come from the year branch's trio: the opposite of its first branch, its 沐浴 branch, its middle and its storage branch.
- **孤辰 / 寡宿** are the branches just after / just before the year's seasonal group (巳午未 → 申 / 辰).
- **岁合** is the year branch's 六合 partner (午 → 未).
- **天德, 月德, 紫微** share a branch with 福德 (+9), 死符 (+5) and 龙德 (+7). These are the yearly stars, not the month-based 天德 / 月德 of a natal chart, nor the 紫微 of Zi Wei Dou Shu.
- **三煞** (劫煞, 灾煞, 岁煞) are the three branches after the year's trio ends (寅午戌 → 亥, 子, 丑).
- **天哭** is 午 in a 子 year and moves backward.
- **五鬼** shares a branch with 官符 (+4) and **八座** with 吊客 (+10), following the main modern source in V2.10. 五鬼 is there in all five of its years read (2022 to 2026). 八座 is there in 2024, 2025 and 2026, is not named in 2022 or 2023, and is provisional because other 2027 lists differ. Sources differ on 五鬼: 《张果星宗》 also gives 五鬼 as another name for 官符, while 《协纪辨方书》 卷三 runs it backward from 辰 in a 子 year, so that the two meet only in 子 and 午 years.
- **Year-stem stars**, 甲 to 癸, from the tables in 《古今图书集成》 艺术典 卷568:

| Star | 甲 | 乙 | 丙 | 丁 | 戊 | 己 | 庚 | 辛 | 壬 | 癸 |
|---|---|---|---|---|---|---|---|---|---|---|
| 禄勋 | 寅 | 卯 | 巳 | 午 | 巳 | 午 | 申 | 酉 | 亥 | 子 |
| 文昌* | 巳 | 午 | 巳 | 午 | 申 | 酉 | 亥 | 子 | 寅 | 卯 |
| 天厨 | 巳 | 午 | 子 | 巳 | 午 | 申 | 寅 | 午 | 酉 | 亥 |
| 唐符 (8th from 禄, counting 禄 as 1) | 酉 | 戌 | 子 | 丑 | 子 | 丑 | 卯 | 辰 | 午 | 未 |
| 国印 (9th from 禄) | 戌 | 亥 | 丑 | 寅 | 丑 | 寅 | 辰 | 巳 | 未 | 申 |

\* The 禄 of the stem's 食神, following the main modern source, not the verse, which gives 申, 酉 and 戌 for 丙, 丁 and 辛. 文昌 is marked provisional in those years, because sources differ (V2.10).

- **飞刃** shares a branch with 唐符. Provisional: the main modern source's 2022, 2024, 2025 and 2026 lists and 卷568 agree, its 2023 one does not name it, and two 2027 lists differ.
- **Further stars** (`YEAR_FURTHER_STARS`): the rest of the main modern source's yearly stars, 25 entries. Names that always fall together and are read together share one entry.

| Entry | Place |
|---|---|
| 剑锋 伏尸; 天空 晦气; 地雌 地丧; 贯索 勾神; 三台 | The year branch itself; +1; +2; +3; +4 |
| 暴败 天厄; 天雄; 卷舌 绞煞; 陌越 | +7; +8; +9; +11 |
| 血刃 浮沉; 天解 | 戌 in a 子 year, backward |
| 披头 | 辰 in a 子 year, backward |
| 地解 | 子丑 未, 寅卯 申, 辰巳 酉, 午未 戌, 申酉 亥, 戌亥 午 |
| 三刑 | The branch the year branch punishes |
| 大煞 飞廉 | 子 to 亥: 申酉戌巳午未寅卯辰亥子丑 |
| 的煞 破碎 | 子午卯酉 巳, 寅申巳亥 酉, 辰戌丑未 丑 |
| 黄幡 | 子 to 亥: 辰丑未戌, repeated. 未 in a 午 year is printed so in the book, though its 豹尾 row implies 戌 |
| 金匮; 扳鞍 阴煞; 亡神 天官符 | The middle of the year's trio; 1 after it; 1 before it |
| 指背 地煞; 月煞 豹尾 | The first branch of the trio; opposite its storage branch |
| 阳刃 | 1 after the 禄 of the year stem. Provisional |
| 乙贵 (天乙, 昼贵) | 甲 to 癸: 未申酉亥丑子丑寅卯巳 |
| 玉贵 (玉堂, 夜贵) | 甲 to 癸: 丑子亥酉未申未午巳卯. Provisional |

- **Added stars** (`YEAR_ADDED_STARS`, V2.21), classical but not in the main modern source, so they are returned apart (`added`) and the Zodiac label, counts and topics (§3.12) leave them out:
  - **金舆**: 2 after the 禄 of the year stem. **月空**: with 岁破. This is the yearly star, not the almanac's monthly 月空.
  - **太极贵人** by year stem: 甲乙 子午; 丙丁 卯酉; 戊己 丑辰未戌; 庚辛 寅亥; 壬癸 巳申.
  - **流霞** by year stem, 甲 to 癸: 酉戌未申巳午辰卯亥寅. Provisional for 辛.
- **The trio set of twelve (将前十二神):** the forecast places eleven of them (劫煞 灾煞 岁煞 指背 桃花 月煞 亡神 将星 扳鞍 驿马 华盖). 息神 / 六害, just before 华盖, is not placed; Learn lists it as not used (V6.13).
- **Same star under another name, so not added:** 小耗 (死符), 大耗 栏杆 (岁破), 福星 (福德), 天狗 (吊客), 岁驾 (太岁), 年符 飞符 (官符), 咸池 年煞 (桃花). 六害 is the Tai Sui harm relation.

### 3.7 Personal stars (`src/engine/personalStars.ts`)
Stars the natal chart places on a branch, reported when the year or month branch matches (VERIFICATION V2.11). Shown on the annual forecast and in Copy-for-AI; not an input to the outlook (§3.5).
- **贵人** (天乙) from the Day Master (§6.1). **空亡** from the day pillar's xun.
- **驿马, 桃花** from the trio of the year branch and of the day branch; both are used and the source pillar is recorded.
- Month branches repeat each year, so each star's months do too.
- Practitioner's evidence also lists those on the 大运 branch in effect, as a background for the ten years (reference only). The yearly stars (§3.6) are not placed on 大运.

**Year summary** (`yearSummary`): restates §3.5. The theme is the stem's Ten God, or the branch's main one if the stem is 虚浮 or 合绊. Months listed are those with a full `supportive` / `challenging` outlook; if there are none, the mixed months leaning that way, labelled as such.

### 3.8 Year against pillars (`src/engine/yearPillars.ts`)
The year branch against each natal branch (VERIFICATION V2.12). Shown on the annual forecast and in Copy-for-AI (`against_pillars`). It restates §3.5 by pillar and adds nothing to the outlook.
- **Area:** year = family background, social circle; month = career, parents, siblings; day branch = partner, home; hour = children, juniors, projects, assets. **Theme:** Ten God of the natal branch's main hidden stem.
- **Clash:** result and effect come from §3.5 step 4. **Full 三合 / 三会:** the effect comes from step 2; a group that step does not use is noted only.
- **Noted only (effect 0):** 六合 (transits never transform, so 合而不化，反为羁绊), half 三合, and a repeated branch.
- **Stars:** the §3.6 stars on each pillar's branch, not only the birth year's. Shown only, no effect. Life areas (§3.9) still use the birth-year stars.
- **刑, 害:** listed separately as "schools differ", with no effect. 破 is not shown here, only under Tai Sui.

### 3.9 Life areas (`src/engine/lifeAreas.ts`)
The year by area of life (VERIFICATION V2.15). Shown on the annual forecast and in Copy-for-AI (`life_areas`). It regroups §3.5–§3.8 and adds nothing to the outlook.

| Area | Ten Gods (stem and branch) | Natal pillar | Stars |
|---|---|---|---|
| Money | 财; 比劫 when unfavourable | — | 岁破 (大耗), 死符 (as 小耗), 劫煞 |
| Work | 官杀, 食伤 | month | 将星, 驿马, 官符 |
| Relationships | — | day | 红鸾, 天喜, 桃花, 孤辰, 寡宿 |
| Support and learning | 印; 比劫 when favourable | — | 贵人, 天德, 月德, 龙德, 福德, 太阳, 太阴 |

- **Effects** come only from the stem, branch and clash reasons of §3.5. A full group uses its element's relation to the Day Master. A stem with little effect counts 0.
- **Status:** `mixed` if something helps and something hinders, else `helped` or `care`; with neither, `active` if there is a star or neutral contact, else `quiet`.
- **Rest and pace** is general advice by outlook, not a reading. 紫微 is left out (no source as a yearly star), as are 天哭, 五鬼, 八座 and the year-stem stars (§3.6; no source ties them to an area) and the gender-based spouse star.

### 3.10 Twelve life stages (`src/engine/lifeStages.ts`)
The Day Master's stage (十二长生) on each natal, luck and transit branch (VERIFICATION V2.18). Shown only: not an input to strength (§3.3), the outlook (§3.5) or any signal.
- **长生** is 亥 for 甲, 寅 for 丙 戊, 巳 for 庚, 申 for 壬; 午 for 乙, 酉 for 丁 己, 子 for 辛, 卯 for 癸. Yang stems run forward, yin stems backward. Earth follows fire. Tested against tyme4ts `Terrain`.
- For a yin Day Master, Practitioner's evidence also gives the other school's reading (同生同死), at the stages of the yang stem.

### 3.11 Six relations (`src/engine/relatives.ts`)
The Ten God and the pillar that stand for each relative (VERIFICATION V2.19). Shown only, as in §3.10. Partner and children use the profile's male or female calculation.

| Relative | Male | Female | Palace |
|---|---|---|---|
| Father | 偏财 | 偏财 | Month |
| Mother | 正印, else 偏印 | the same | Month |
| Siblings | 比肩 劫财 | the same | Month |
| Partner | 正财, else 偏财 | 正官, else 七杀 | Day |
| Children | 七杀 正官 | 食神 伤官 | Hour |

Open = on a stem other than the day's; hidden = only in a branch. `favour` is whether the star's element is favourable, unfavourable or neither.

### 3.12 General reading by birth-year animal (`src/lib/zodiacReading.ts`)
For the Zodiac tab only. It restates the stars of §3.6 on one animal and judges nothing else; no outlook, score or personal forecast uses it.
- **Overall label:** by helpful stars: three or more 大吉, two 吉, one or none 平; then one step lower for 值太岁 or 冲太岁, which the page says. Stars to take care with are counted beside it but do not change it. The app's own rule (V2.20).
- **Topics:** money, health, career and love each list the stars that speak to them, strongest first (`ZODIAC_TOPIC_STARS`, V6.15). The first helpful and the first care star give the advice. Helpful, Take care or Mixed follows the labels of all the topic's stars, and a topic without a star says so.
- **Year in a sentence and one thing to do:** by the animal's main star.

## 4. Qimen Dunjia Engine (`src/engine/qimenEngine.ts`) — Shi Jia hour chart (D1)
### 4.1 Solar term & Dun
Find the solar term containing the UTC instant (§1.3). Yang Dun: 冬至 → 芒种 (forward). Yin Dun: 夏至 → 大雪 (backward).

### 4.2 Term label & Yuan (D3, `qimen_ju_method`)
Both methods produce `(termLabel, yuan)`. The Ju comes from §4.3, and the **Dun follows `termLabel`** (which matters for Zhi Run, where the label can differ from the astronomical term).

**Fu Tou (符头):** walk back from the day pillar (0–4 days, inclusive) to the most recent day whose stem is `jia` or `ji`. Its branch gives the Yuan:
- 子 午 卯 酉 → `upper`  · 寅 申 巳 亥 → `middle`  · 辰 戌 丑 未 → `lower`

#### 4.2.1 `chai_bu` (拆補)
`termLabel` = the astronomical solar term containing the instant (§4.1). `yuan` from the Fu Tou. No intercalation.

#### 4.2.2 `zhi_run` (default, 置閏)
Blocks of 15 days start on **upper-Yuan Fu Tou days**: day pillars 甲子, 己卯, 甲午, 己酉 (sixty-cycle indices 0, 15, 30, 45). Day counts use local dates at `current_location`; the chart's own day is that of its day pillar, so under `bazi_zi_hour: unified` it advances at 23:00.
1. **Anchor per solstice `S`** (冬至 or 夏至 local date): let `f` = the latest upper Fu Tou day ≤ `S`. If `S − f ≤ 9` days, `A(S) = f` (超神 within limit, or 正授 when 0). Otherwise `A(S) = f + 15` (接气, the effect of the intercalation).
2. **Labelling:** from `A(S)`, successive blocks take the 12 term labels of that half-year in order (冬至…芒种 or 夏至…大雪).
3. **Intercalation (闰):** the half-year spans `A(S_next) − A(S)` days, always 180 or 195. When it is 195, the 13th block repeats the last label (芒种 or 大雪): this is the 闰 block. Expose `isIntercalary: true`.
4. `yuan` = position inside the block: days 0–4 upper, 5–9 middle, 10–14 lower. This agrees with the Fu Tou rule; assert it in tests.

The UI shows the 超神 / 接气 / 正授 status and the day offset in Practitioner mode.

### 4.3 Ju table (upper / middle / lower)
| Yang Dun term | Ju | Yin Dun term | Ju |
|---|---|---|---|
| 冬至 Dong Zhi | 1 7 4 | 夏至 Xia Zhi | 9 3 6 |
| 小寒 Xiao Han | 2 8 5 | 小暑 Xiao Shu | 8 2 5 |
| 大寒 Da Han | 3 9 6 | 大暑 Da Shu | 7 1 4 |
| 立春 Li Chun | 8 5 2 | 立秋 Li Qiu | 2 5 8 |
| 雨水 Yu Shui | 9 6 3 | 处暑 Chu Shu | 1 4 7 |
| 惊蛰 Jing Zhe | 1 7 4 | 白露 Bai Lu | 9 3 6 |
| 春分 Chun Fen | 3 9 6 | 秋分 Qiu Fen | 7 1 4 |
| 清明 Qing Ming | 4 1 7 | 寒露 Han Lu | 6 9 3 |
| 谷雨 Gu Yu | 5 2 8 | 霜降 Shuang Jiang | 5 8 2 |
| 立夏 Li Xia | 4 1 7 | 立冬 Li Dong | 6 9 3 |
| 小满 Xiao Man | 5 2 8 | 小雪 Xiao Xue | 5 8 2 |
| 芒种 Mang Zhong | 6 3 9 | 大雪 Da Xue | 4 7 1 |

### 4.4 Earth plate (地盘, 三奇六仪)
Sequence `[wu, ji, geng, xin, ren, gui, ding, bing, yi]`. Place `wu` in palace = Ju, then continue numerically through all 9 palaces including 5: Yang `+1` (9→1 wraps), Yin `−1` (1→9 wraps).

### 4.5 Lead (值符 / 值使) and Zhuan Pan heaven plate (`qimen_layout: zhuan_pan`)
**Center borrowing (D4, `qimen_center_borrow`):** `B` = the palace that stands in for 5:
- `kun_2` (default): `B = 2`
- `gen_8`: `B = 8`
- `yang_2_yin_8`: Yang Dun → 2, Yin Dun → 8 (the version in the old texts, V3.7)
- `by_dun`: Yang Dun → 8, Yin Dun → 2 (modern)

`r(p) = (p === 5 ? B : p)`.

1. **Xun Shou of the hour:** hour `SixtyCycle` index `i` (0..59), `xun = floor(i / 10)`; hidden Yi = `[wu, ji, geng, xin, ren, gui][xun]` (甲子戊 甲戌己 甲申庚 甲午辛 甲辰壬 甲寅癸).
2. **Lead palace `L`** = earth-plate palace of that Yi. `Lr = r(L)`.
3. **Zhi Fu star** = star with home `L` (`qin` if 5). **Zhi Shi door** = door with home `Lr`.
4. **Target palace `T`** = `r(earth-plate palace of the hour stem)` (if hour stem is `jia`, use the hidden Yi).
5. **Stars rotate as a ring:** `k = ringIndex(T) − ringIndex(Lr)` (ring = `1,8,3,4,9,2,7,6`). Every outer star moves from its home ring slot by `k`. `qin` travels with the star whose home is `B`.
6. **Heaven-plate stems:** each star carries the earth-plate stem of its home palace. The palace holding `qin`'s companion star also shows the center's earth stem (two heaven stems).
7. **Doors:** `steps = i mod 10`. From `L`, move `steps` palaces numerically (Yang `+1`, Yin `−1`, wrapping, including 5). Landing `D = r(landing)`. Rotate all doors as a ring so the Zhi Shi door lands on `D`.
8. **Deities (D5, `qimen_deity_pair`):** `zhi_fu_deity` sits in `T`. The other 7 follow the sequence along the ring: clockwise in Yang Dun, counter-clockwise in Yin Dun.
   - `always_bai_hu_xuan_wu`: GLOSSARY §9 (… 白虎 玄武 …) in both Duns, as in 《遁甲演义》.
   - `yang_gou_chen_zhu_que` (default since engine 0.12.0, as in all 14 moment samples): slots 4–5 are `gou_chen_deity`, `zhu_que_deity` in Yang Dun, and 白虎 玄武 in Yin Dun. The Fei Pan sequences (§4.6) use the same pairing.
   - `yin_gou_chen_zhu_que`: the reverse, 勾陈 朱雀 in Yin Dun only (VERIFICATION V3.14).
   - The switch follows the chart's Dun, so under `zhi_run` it can fall some days from the solstice.
   - Configs saved before engine 0.4.0 used `qimen_yin_dun_deities`; its `gou_chen_zhu_que` is read as `yin_gou_chen_zhu_que`. Configs holding the former default `bai_hu_xuan_wu` load as `yang_gou_chen_zhu_que`.

### 4.6 Fei Pan heaven plate (`qimen_layout: fei_pan`)
All nine palaces are used, center included; nothing is borrowed except the Zhi Shi door when `L = 5`. Fly function: `fly(p, n) = ((p − 1 + n·dir) mod 9 + 9) mod 9 + 1`, where `dir = +1` for Yang Dun and `−1` for Yin Dun under `qimen_fei_pan_direction: follow_dun` (default), or always `+1` under `always_forward`.
1. Earth plate, Xun Shou, `L` and `steps` as in §4.4–4.5.
2. **Stars (9):** Zhi Fu star = star with home `L` (`qin` if 5). `T` = earth-plate palace of the hour stem (jia → hidden Yi), **no borrowing**. The star with home `h` goes to `fly(T, h − L)`. It carries the earth stem of its home palace as its heaven stem.
3. **Doors (8):** Zhi Shi door = door with home `r(L)` (center borrowing applies here only). It lands at `D = fly(L, steps)` (5 allowed). The door with home `h` goes to `fly(D, h − home(ZhiShi))`. One palace, the slot that home-number 5 would occupy, has **no door**; render it as `—`.
4. **Deities (9):** `zhi_fu_deity` at `T`; deity `n` of the 9-deity sequence at `fly(T, n)`.
   - Yang: 值符 腾蛇 太阴 六合 勾陈 太常 朱雀 九地 九天
   - Yin: 值符 腾蛇 太阴 六合 白虎 太常 玄武 九地 九天
5. **Fu Yin** if `T === L`; **Fan Yin** if `T + L === 10` (and neither is 5). Doors likewise using `D` vs `home(ZhiShi)`.

Formations, Kong Wang, Travelling Horse, Yong Shen palaces and the Qimen signal (§4.7–4.9) apply unchanged. A palace with no door counts as "not San Ji Men".

### 4.7 Markers & formations
- **Kong Wang:** by the day or hour xun — 甲子:戌亥, 甲戌:申酉, 甲申:午未, 甲午:辰巳, 甲辰:寅卯, 甲寅:子丑 → palaces via GLOSSARY §3. Mark `空`.
- **Travelling Horse:** from the day or hour branch triad (§6.1) → palace. Mark `马`.
- **Void and Horse basis:** `by_chart` (default) uses the day pillar on birth charts and the hour pillar on moment charts, as all 14 moment samples and the birth samples checked (1, 2, 6) do. `always_day` and `hour` apply to both. The two are configured independently per profile. Profiles saved with the former default `day` load as `by_chart`.
- **Fu Yin (Zhuan Pan):** `k === 0` (stars at home); door Fu Yin if doors at home. Fei Pan: §4.6 step 5.
- **Fan Yin (Zhuan Pan):** `k === 4` (stars opposite); door Fan Yin likewise. Fei Pan: §4.6 step 5.
- **Men Po** (per palace): door element controls palace element.
- **Ji Xing** (per palace): heaven stem in its punishment palace — 戊→3, 己→2, 庚→8, 辛→9, 壬→4, 癸→4.
- `{formation}` copy token = first present in priority `fan_yin > fu_yin > ji_xing > men_po > kong_wang`, else "None".

### 4.8 Yong Shen palaces (per intent, §5.1)
- **Self (问者):** palace of the **day stem** on the heaven plate (jia → its hidden Yi).
- **Matter (事):** palace of the intent's primary symbol; secondaries are highlighted too.
- **Host / Guest by hour stem** (`hourFavours`): 甲乙丙丁戊 (五阳时) → `guest`, who moves first; 己庚辛壬癸 (五阴时) → `host`, who responds. Classical (V2.16). Used by Advisor for a fixed time and shown as reference in Practitioner; never part of a signal.
- **Host / Guest (主 / 客) by palace stems** (this app's extension, V2.16; Practitioner only) in the matter palace: earth stem = Host, heaven stem = Guest. Output `host_advantage` (earth controls heaven), `guest_advantage` (heaven controls earth), `host_supports_guest`, `guest_supports_host`, or `balanced` (same element).

### 4.9 Qimen signal (green/red)
Evaluated for one Shi Chen and an intent. **Green** iff the matter palace's door ∈ San Ji Men (`kai`, `xiu`, `sheng`) **and** the palace is not Kong Wang **and** not Men Po **and** has no Ji Xing **and** the chart is not star Fu Yin/Fan Yin. Else red.

### 4.10 Yearly chart (年家奇门, `src/engine/qimenYear.ts`)
One chart per Li Chun year, for display and Copy-for-AI (`qimen_year`). It is not an input to §5, §7 or any signal. VERIFICATION V3.18.
- **Ju:** always Yin Dun, one Ju per sixty-year cycle counted from 甲子 1864: 上元 1, 中元 4, 下元 7. 1984–2043 is 下元, Yin Dun 7. `qimen_ju_method` does not apply.
- **Plate:** §4.4–4.6 with the year pillar in place of the hour pillar. Layout, centre borrowing, deity pair and Fei Pan direction follow the profile's settings.
- **Void and Horse:** always from the year pillar (`voidBasis` and `horseBasis` are `year`), whatever the settings.
- **Directions** (`yearDoorDirections`): palaces holding 开, 休 or 生, with any of 乙丙丁 on the heaven plate and any Void, Men Po or Ji Xing. The centre is left out. Listed, not ranked.
- **The person:** the palaces of the birth day stem and the birth year stem (年命) on the heaven plate, both shown.

## 5. Intents & Conflict Resolution (`src/engine/conflictResolver.ts`)
### 5.1 Intent table (single source of truth, `src/engine/intents.ts`)
| id | label | favoured officers | release-class | Qimen primary / secondary |
|---|---|---|---|---|
| `general` | General Clarity | — | no | hour stem palace / Zhi Shi door palace |
| `career` | Career / Offers | kai_officer, jian, cheng | no | `kai` / zhi_fu_deity |
| `launch` | Launch / Opening | kai_officer, jian, man, cheng | no | `sheng` / wu (heaven stem) |
| `contract` | Contracts / Signing | cheng, ding_officer | no | `liu_he` / jing_view |
| `negotiation` | Negotiation / Sales | ping, cheng | no | `liu_he` / kai |
| `relationship` | Relationships | cheng, ding_officer | no | `liu_he` / yi, geng (heaven stems) |
| `travel` | Travel / Relocation | kai_officer, cheng | no | `kai` / yi_ma palace |
| `medical` | Medical | chu, po | **yes** | `xin_star` (doctor) / rui (illness) |
| `release` | Release / Declutter / Terminate | chu, po | **yes** | Zhi Shi door palace |

Mappings are v1 defaults pending practitioner review.

### 5.2 Signals (for one day + one Shi Chen + intent)
- **Tong Shu (D12, `tong_shu_day_signal`):**
  - `officerGreen` = officer base signal is green, or the officer is in the intent's favoured list (`po` / `bi` only count for release-class intents).
  - `officer_verse` (default): green iff `officerGreen`.
  - `twelve_god`: green iff the day's Twelve God is `huang_dao`.
  - `both`: green iff `officerGreen` **and** `huang_dao`.
  - In every mode: forced red on Si Jue / Si Li days (§6.4). The release override (§5.3 step 1) always uses the officer.
- **BaZi:** red if today's day branch clashes (六冲) the natal **day** or **year** branch, or (day branch punishes/harms the natal day branch **and** today's day-stem element is unfavourable per §3.3). Else green.
- **Qimen:** §4.9 for the selected Shi Chen (current hour by default; scrubber selection overrides). The banner therefore updates per Shi Chen.

### 5.3 Resolution
Priority: **Personal BaZi > Tong Shu > Qimen**.
1. **Release override:** release-class intent AND officer ∈ {`chu`, `po`} → `constructive_release`.
2. **Matrix (all 8 combinations):**

| TongShu | BaZi | Qimen | State | Fixed-deadline variant |
|---|---|---|---|---|
| green | green | green | `peak_alignment` | — |
| green | green | red | `await_window` | — |
| green | red | green | `tactical_window_only` | — |
| green | red | red | `personal_veto` | `personal_veto_fixed` |
| red | green | green | `stealth_progress` | — |
| red | green | red | `quiet_personal` | — |
| red | red | green | `damage_control` | — |
| red | red | red | `hard_stop` | `hard_stop_fixed` |

The state is for one Shi Chen. The time to recommend is never derived from it: use the best window (§8).

## 6. Lookup Tables (`src/engine/lookupTables.ts`) — only where tyme4ts lacks a built-in (§0)
### 6.1 Shen Sha
- **Kong Wang (day/hour):** xun table in §4.7.
- **Tian Yi Gui Ren** (from Day/Year stem): 甲戊庚→丑未, 乙己→子申, 丙丁→亥酉, 壬癸→卯巳, 辛→午寅.
- **Yi Ma / Tao Hua** (from Day/Year branch triad): 申子辰→寅 / 酉; 寅午戌→申 / 卯; 巳酉丑→亥 / 午; 亥卯未→巳 / 子.
- **Hour Joy & Wealth God directions:** by hour stem → 8-compass. Use tyme4ts `HeavenStem` direction methods if present.

### 6.2 Twelve Gods (Huang/Hei Dao)
From tyme4ts (§0.2) for both day and hour; path per GLOSSARY §6.

### 6.3 Directional afflictions
- **San Sha (D15, `san_sha_basis`):** branch triad → direction: 申子辰→S, 寅午戌→N, 巳酉丑→E, 亥卯未→W.
  - `day` (default): from the day branch.
  - `year`: from the year branch (year by Li Chun).
  - `year_and_day`: both directions are excluded.
- **Flying-star Five Yellow (D14, `five_yellow_basis`):** given a center star `c`, flying path `[5,6,7,8,9,1,2,3,4]`, the star at path index `j` is `((c − 1 + j) mod 9) + 1`. The Five Yellow palace is `path[j]` where that star = 5; if it is palace 5, there is no directional affliction.
  - **Annual** center: year by Li Chun, `c = ((10 − (year mod 9)) mod 9) + 1` (check: 2024→3 → W; 2025→2 → NE).
  - **Monthly** center: month by the 12 *jie* terms (立春 = 寅 month). The 寅-month center is 8 for 子午卯酉 years, 5 for 辰戌丑未 years and 2 for 寅申巳亥 years. Each later month is 1 lower (1 → 9 wraps).
  - **Daily** center: anchor = the 甲子 day nearest each solstice (ties → the earlier one). From the 冬至 anchor, `c` starts at 1 and rises by 1 per day (9 → 1 wraps) until the 夏至 anchor. From there, `c` starts at 9 and falls by 1 per day.
  - Modes: `annual` (default) excludes the annual palace; `annual_monthly` excludes annual + monthly; `daily` excludes the daily palace only. Practitioner mode shows every computed Five Yellow, whichever are excluded.
- **Sui Po (year breaker):** day branch clashes current year branch.

### 6.4 Si Jue / Si Li
- **Si Jue (四绝):** the local calendar day before 立春, 立夏, 立秋, 立冬.
- **Si Li (四离):** the local calendar day before 春分, 夏至, 秋分, 冬至.

### 6.5 Annual sectors (`src/engine/annualSectors.ts`)
Sectors traditionally left undisturbed for the whole Li Chun year (VERIFICATION V2.14). Shown on the annual forecast and in Copy-for-AI (`year_sectors`). Display only: they do not use the §6.3 settings, and are not an input to §5, §7 or the outlook.
- **五黄:** the annual Five Yellow palace (45°), or the centre. **三煞:** the San Sha direction of the year branch (shown as 45°).
- **太岁:** the year branch as one of the 24 mountains, 15° wide, centred on 30° × branch index from 子 = 0°. **岁破:** the opposite branch.

## 7. Optimal Direction (`src/engine/direction.ts`)
For a Shi Chen + intent:
1. Exclude palaces in the San Sha direction(s) and Five Yellow palace(s) selected by config (§6.3), and Kong Wang palaces under the configured basis.
2. Rank remaining outer palaces: (a) the matter palace if Qimen signal is green; (b) door `kai` > `xiu` > `sheng`; (c) tie-break: hour Joy God direction, then palace order `1,8,3,4,9,2,7,6`.
3. `facing` = winner's direction; `backing` = opposite palace. If no palace qualifies → `null` ("No favourable direction this hour").

## 8. Scrubber Block Colour
Per Shi Chen: `score = (hour is huang_dao) + (hour branch does not clash natal day branch) + (Qimen signal green for active intent)`. `3` → green, `2` → amber, `0–1` → red. Block edges are TST boundaries converted back to clock time (e.g. Zi `23:14–01:13`).

**Best window left today** (`bestWindow`, `TodayModel.best`): from the current block on, among daytime blocks (middle from 07:00 to 21:00 local time, as in §9), the first green block (`strong`); else the first amber block whose Qimen signal is green (`usable`). If the daytime has neither, the same rule runs on the early and late blocks, and the result is marked `outside: early | late` so that every screen says so. Else none. A red block is never offered. This is the only best-time rule on Today.

**Day boundary (D20, app setting `scrubber_day_start`):**
- `zi_2300` (default): 12 blocks, from Zi (starting 23:00 TST the previous evening) to Hai.
- `midnight`: 13 segments covering the calendar day: early Zi (00:00–00:59 TST), Chou … Hai, late Zi (23:00–23:59 TST). Both Zi halves are evaluated separately, since the day pillar may differ under `bazi_zi_hour`.

## 9. Smart Date Finder (`src/engine/dateFinder.ts`, runs in a Web Worker)
For each of the next `N ∈ {30, 60, 90}` days × 12 Shi Chen, at `current_location`.

**Day hard exclusions** (day dropped):
- Day branch clashes natal day or year branch — unless release-class intent.
- Officer `po` — unless release-class intent.
- Si Jue or Si Li day (always).

**Window exclusions:** hour branch clashes natal day branch. With `daytimeOnly` (the default in the UI), also any window whose middle is outside 07:00–21:00 local time; days are then ranked on the windows that remain.

**Day score:**
- `+30` officer ∈ intent's favoured officers
- `+25` day stem or branch element ∈ favourable set (§3.3), or day branch is a natal Gui Ren branch (max +25 total)
- `+10` day is huang_dao; `−10` hei_dao
- `−15` Sui Po day

**Window score:** `+20` hour is huang_dao AND Qimen signal green (§4.9); `+10` hour branch is a natal Gui Ren branch.

**Total** = day score + best window score. Output top 10 days, and the rest as `others` (ties → earlier date), each with its top 3 windows and the §7 direction per window. A day with no remaining windows is dropped.

## 9a. Hour Search (`src/engine/hourSearch.ts`)
For each of the next `N ∈ {7, 14, 30}` days, cast every Shi Chen at its middle (§8 windows, the profile's school settings) and keep the hours where **one** outer palace meets every condition:
- its door is one of the chosen doors (none chosen: any);
- one of its heaven stems, the borrowed center stem included, is a chosen 三奇 (none chosen: any);
- it is the chosen palace, if there is one;
- it has none of the chosen faults: Kong Wang, Men Po, Ji Xing. Star Fu Yin / Fan Yin rules out the whole hour.

The center is never offered, because it has no direction. Hours already over are dropped, and by default those whose middle is outside 07:00–21:00. It is a filter: nothing is scored, and the intent, the almanac and the birth chart are not used.
