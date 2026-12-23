# Future Verification Register

Items that are **specified well enough to build** but have **not yet been verified** against an independent source or a practitioner. The build can proceed; all of these must reach `verified` (or be consciously accepted) before a public release.

In code, mark every value or rule that depends on an open item with `// VERIFY: Vn.m`, so `grep -rn "VERIFY:" src/` lists exactly what is affected.

Status: `open` · `in_progress` · `verified` · `accepted` (owner keeps the rule knowingly, unverified).

## V1. Golden test vectors (`TEST_VECTORS.md`)
| id | Item | How to verify | Status |
|---|---|---|---|
| V1.1 | Fill all BaZi rows B01–B20 (pillars, Da Yun start age, hidden stems, Ten Gods) | Cross-check with ≥1 trusted BaZi app; ≥2 for the boundary cases (B02–B14) | open |
| V1.2 | Fill all Qimen rows Q01–Q19, for each layout, Ju method and borrowing option | Cross-check with Qimen software that supports the same config | open |
| V1.3 | Fill almanac rows A01–A04 and flying-star rows F01–F04 | Printed Tong Shu or a trusted almanac app | open |
| V1.4 | Confirm memory-sourced values already written in the docs: T0.1–T0.3, B01 pillars, 2024/2025 Five Yellow (W / NE), monthly-star mnemonic (8/5/2) | Any trusted reference. *2026-11-29: all agree with tyme4ts (T0.2's date was wrong in my notes: 2024's term list starts with 冬至 2023-12-22; Dec 2024's is `fromName(2025,…)`). Still needs one non-library reference.* | in_progress |

## V2. Practitioner review of mappings and thresholds
| id | Item | Spec | Status |
|---|---|---|---|
| V2.1 | Intent table: favoured officers and Qimen primary/secondary symbols for all 9 intents. `contract` uses 六合 first and 景门 second since 2026-12-22: 《奇门遁甲统宗》 lists 书契 under 六合 (and 文契 under 螣蛇, not used), while 景门 suits petitions and essays (《武经总要》 后集卷二十一, 《统宗》, 《古今图书集成》 艺术典 705, 707) and is rated from 小吉 (《太乙金镜式经》 卷二) to one of 五凶门 (艺术典 705). With 景门 first, the green rule (V2.5) could never pass. **To resolve:** `contract` and `relationship` now share both the main symbol (六合) and the favoured officers (成, 定), so they give the same banner, windows and Date Finder results; telling them apart needs a sourced difference in officers | DOMAIN §5.1 | open |
| V2.2 | Day Master strength weights (stem 1.0; hidden 1.0/0.5/0.3; month ×2) and thresholds (strong > 0.50, weak < 0.35, special < 0.15 or > 0.80) | DOMAIN §3.2–3.3.1 | open |
| V2.3 | Strength-method primary Yong Shen rules (strong → officer/wealth; weak → companion/resource) | DOMAIN §3.3.1 | open |
| V2.4 | BaZi red/green signal rule (clash on day/year branch; punishment/harm + unfavourable stem) | DOMAIN §5.2 | open |
| V2.5 | Qimen green rule (San Ji Men, not void, no Men Po, no Ji Xing, no Fu/Fan Yin) | DOMAIN §4.9 | open |
| V2.6 | Date finder weights (+30 / +25 / ±10 / −15 / +20 / +10) | DOMAIN §9 | open |
| V2.7 | Direction ranking (matter palace > Kai > Xiu > Sheng > Joy God) | DOMAIN §7 | open |
| V2.8 | Officer base signals (the 建满平收黑 verse) and the intent overrides for 破 / 闭 | DOMAIN §5.2, GLOSSARY §5 | open |
| V2.9 | Annual forecast outlook: the ranking and step sizes of the classical principles, the rooting and clash-strength tests, and leaving out the Day Master from 合绊. The principles themselves are quoted from 《滴天髓阐微》 and 《三命通会》 as transcribed on Wikisource (which has typos). Also the Tai Sui pairs (六破; 《三命通会》 卷三 leaves out 寅亥 and 巳申 because they also combine, while the app keeps all six) and the 反吟 definition | DOMAIN §3.5 | open |
| V2.10 | Annual star placement. Read as Wikisource transcriptions, not page scans, 2026-12-22: the cycle in 《协纪辨方书》 卷八 (四利三元) and 《星学大成》 卷三 (驾前神煞歌); its positions in the year tables of 《协纪辨方书》 卷十四–十九 (59 of 60 years parsed, 庚戌 not found; of 649 positions 570 match as transcribed, 74 match after undoing a one-cell slip in 14 tables, and 5 are unreadable or look like typos; the 丁未 table matches in full); 红鸾/天喜 and 孤辰/寡宿 in 《星学大成》 卷三; 将星/华盖/咸池 in 《三命通会》 卷二; 驿马 in 卷三. 《协纪辨方书》 uses the stars for directions; 《星学大成》 uses them for personal charts. **Direction is disputed:** 《三命通会》 卷三 counts 丧门 and 吊客 from the person's own branch (命前二辰为丧门，命后二辰为吊客), which reverses those two, and one Taiwanese site is reported to say many modern almanacs run the whole cycle backward (seen only in a search summary). **Decided 2026-12-22 (product owner): use the forward cycle only.** It matches the year tables, the published 2022 and 2027 zodiac forecasts checked, and the main modern source's 2026 丙午 chart, which agrees on all 27 star positions the app places (test in `annualStars.test.ts`). **Seven stars added 2026-12-22:** 劫煞/灾煞/岁煞 are stated in 《协纪辨方书》 卷三 and match its year tables in all 60 years; 天德 (+9) and 月德 (+5) are in the 驾前神煞歌 in 《古今图书集成》 艺术典 卷568, and 《紫微斗数全书》 agrees on 天德 but starts 月德 at 子 in a 子 year (not used); 岁合 is defined in 《增删卜易》 as the branch combining with 太岁, but it says not to count it as lucky, so the "helpful" label follows the 2026 chart. **紫微 (+7) has no classical source found**, only the 2026 chart and 苏民峰's 2027 forecast (Tiger, with 龙德). That forecast also gives 天德 to Tiger, where this rule gives Dragon. No source was found tying a star to an activity or an hour, so the Today card does not link them. Still needs a page scan or practitioner check. Meanings are not covered | DOMAIN §3.6 | in_progress |
| V2.11 | Personal stars. Read in 《三命通会》 on Chinese Wikisource (transcription, not page scans), 2026-12-23. 卷三 论驿马 and 卷二 论咸池 place them by trio for a person ("寅午戌生人，马在申"); 卷三 also says of both 驿马 and 天乙贵人 that a decade or year reaching them (大小运行年至此) is favourable: 主得官及迁改之喜, 主迁官进财. 论空亡 uses the birth day's xun (生日旬中空亡) and says void weakens good and bad alike. **Not sourced:** using the day branch as well as the year branch for 驿马 and 桃花, taking 贵人 from the day stem alone, and reading 空亡 or 桃花 by a passing year or month; these follow common modern practice. 论咸池 reads 桃花 as unfavourable, while the app labels it "depends on use" | DOMAIN §3.7 | open |
| V2.12 | Year against pillars. Read on Chinese Wikisource (transcriptions with typos, not page scans), 2026-12-23. 《渊海子平》 (page 淵海子平大全) 看命入式 gives the areas: 年为根，为上祖财产; 月为苗，为父母; 日干为己身，日支为妻妾; 时为花实，为子息; other passages add siblings to the month. 《三命通会》 卷二 论六害 and 论三刑 describe harms and punishments (寅巳申 无恩, 丑戌未 恃势, 子卯 无礼), and 论冲击 says clashes can be good or bad (不可概论). 《滴天髓阐微》 rejects punishment, harm and destruction (刑之义无所取; 害之义，尤为穿凿; 破 削之可也). **Not sourced:** reading the birth-chart areas by a passing year, "working life" and "home" as areas, the repeated-branch reading (natal or luck pillar), and treating every 六合 with the year as neutral; the wording is this app's own | DOMAIN §3.8 | open |
| V2.13 | 岁运相战 and 贪合忘冲. 战 is read in 《滴天髓阐微》 岁运 (Wikisource transcription with typos, 2026-12-23), which gives cases for 丙 and 庚 only. **This app's choices:** the step sizes, extending the cases to every controlling pair including mixed polarity, dropping a −1 to 0 where the text says 吉, counting only natal stems other than the Day Master as mediators, and the rooting tests. 贪合忘冲 has no rule in the texts searched (《滴天髓阐微》, 《三命通会》 卷二, 《渊海子平》); the one mention, in 《滴天髓阐微》, concerns stems (乙庚 with 甲) and disputes the common view for that chart. It is therefore a note and is never scored | DOMAIN §3.5 | open |

## V3. Provisional or simplified algorithms (added as configurable alternatives)
| id | Item | What is uncertain | Spec | Status |
|---|---|---|---|---|
| V3.1 | Fei Pan | Whether Yin Dun stars and deities fly backward (`follow_dun`) or forward; the empty door slot; the 9-deity sequences; Fu/Fan Yin criteria | DOMAIN §4.6 | open |
| V3.2 | Zhi Run | The anchor rule (≤ 9 days 超神, else 接气), using local dates, and the 13th block as 闰. *2026-11-29: output follows the classical rhythm (超神 grows ~3 days per half-year; 闰 at 芒种 2022, 大雪 2024, 大雪 2027, 大雪 2030), but the specific 闰 dates still need a reference almanac. 2026-12-09: matches 21 sample charts, including 1996-05-29 10:00 and 2026-11-05 10:07, where Chai Bu gives a different Ju* | DOMAIN §4.2.2 | in_progress |
| V3.3 | Daily flying star *(matches tyme4ts over 730 days)* | The 甲子-nearest-solstice anchor and tie-break, and whether daily placement should fly backward in the Yin half-year | DOMAIN §6.3 | open |
| V3.4 | Tiao Hou | A seasonal simplification of 穷通宝鉴; the full 10 × 12 table is a future upgrade | DOMAIN §3.3.2 | open |
| V3.5 | Ge Ju | The structure-selection rule and the favourable-group table | DOMAIN §3.3.3 | open |
| V3.6 | Transformations (`evaluate`) | The adjacency, month-support and clash-breaks conditions; precedence; DM never transforms | DOMAIN §3.4 | open |
| V3.7 | Center borrowing `by_dun` | Whether Yang→8 / Yin→2 matches your preferred lineage | DOMAIN §4.5 | open |
| V3.8 | Monthly Five Yellow *(matches tyme4ts over 45 years)* | The 寅-month center mnemonic (子午卯酉 → 8, 辰戌丑未 → 5, 寅申巳亥 → 2) | DOMAIN §6.3 | open |
| V3.9 | Heaven-stem strength dots | The month + palace scoring was inferred from 18 sample charts; 3 later charts (27 stems, including the first 酉 month) all match. No sample in a 午, 未 or 申 month | `qimenStemVitality.ts` | in_progress |
| V3.10 | Stem-pair markers (○ ⊖ ⊗) | A lookup of traditional verdicts (十干克应), not a formula: the best simple rule tried predicts 41 of 60 observed pairs, while the published table matches all 60. The other 21 pairs come from that table. *2026-12-09: 9 of the 21 have further support for ⊗. 乙辛, 癸丁, 丁癸 and 庚壬 carry adverse pattern names on sample charts; 己癸, 庚己, 辛己, 壬癸 and 丙庚 fit patterns with no observed exception (both stems from 己庚辛壬癸, 20 of 20; earth 庚, 8 of 8). The other 12 rest on the table alone: 乙丙, 丙乙, 丙丁, 丁丙, 丁戊, 丁壬, 壬戊, 庚乙, 丁辛, 戊己, 戊辛, 辛丁 (辛丁 is the least certain; another source reads it favourably). Accepted by the owner because the full charts are no longer available: charts labelled 刻 (6 of 6) omit markers, battle titles and hexagrams* | `qimenStemPairMarkers.ts` | accepted |
| V3.11 | Battle titles (百战奇略) | 43 of 81 titles unknown; no published source for the pairing; chapter numbers and English names need review | `qimenBattleTitles.ts` | in_progress |
| V3.12 | Hexagram moving line | Inferred from 16 sample charts; 子, 丑 and 申 hours not covered | `qimenHexagrams.ts` | in_progress |
| V3.13 | Birth-chart life topics | Rules inferred from nine sample charts. 母亲 (palace 2) and 父亲 (palace 6) appear in only two, where 太阴 and 值符 share those palaces. 元辰 is omitted because its rule is unknown | `qimenLifeTopics.ts` | in_progress |
| V3.14 | Deity switch by Dun | `yang_gou_chen_zhu_que` is described on several modern Chinese sites, but no classical text was found. No source was found for `yin_gou_chen_zhu_que`, kept from the original spec. Also to confirm: whether the names change with the chart's Dun (as built) or exactly at the solstice. Under `zhi_run` these differ, e.g. Yang Dun began 2026-12-16 but the solstice was 2026-12-22 | DOMAIN §4.5 | open |

## V5. Chinese language review
| id | Item | How to verify | Status |
|---|---|---|---|
| V5.1 | The banner seal phrases (UI_UX §2.1) are natural and carry the intended tone, e.g. that 按兵不动 and 以守为攻 don't read as too military for the audience. Also: 4-character seals use traditional order (right column first: 天时地利 shows as 地天/利时); confirm this reads naturally, or switch to row order | A fluent native reader, using the `/design/` page | open |
| V5.2 | GLOSSARY hanzi, tone-marked pinyin and one-line meanings for every term | A fluent reader with metaphysics vocabulary | open |
| V5.3 | UI labels (GLOSSARY §15), especially 误 for "inaccurate" and 半 for "partial" | A fluent native reader | open |
| V5.4 | Lunar date format in the header (e.g. 丙午年 十月初九; day 20 must read 二十, not 廿十) | Compare with a printed almanac | open |

## V6. Learn content review
| id | Item | How to verify | Status |
|---|---|---|---|
| V6.1 | Narrative explanations on the Learn pages (pillar meanings, element qualities, star/door/deity meanings, formation meanings) | Practitioner read-through | open |
| V6.2 | English names for solar terms, stars and deities | Fluent reader with metaphysics vocabulary | open |
| V6.3 | Annual star wording (`STAR_COPY`): English names, meanings, suggestions, and the helpful / depends / take care label. Only the four favourable cycle stars (太阳 太阴 龙德 福德) are sourced, from 《协纪辨方书》 卷八. The labels for 岁合 天德 月德 紫微 (helpful) follow the colours of the 2026 chart in V2.10. English names have no standard; they follow common usage where found (Wikibooks and two other English lists, 2026-12-22), and 符 is translated as "Charm" | Practitioner and fluent-reader review | open |
| V6.4 | Annual forecast advice (`TEN_GOD_THEME`, `YEAR_OPENING`, `TAI_SUI_COPY`, `SPECIAL_COPY`, the pillar contacts in `YearPillars.tsx`, the cycle stars in `STAR_COPY`, `yearInWords`): helpful, neutral and difficult influences are each paired with something to do. This is modern practice, not classical. Read 2026-12-23: Joey Yap, *Thriver's Guide 2026* (booklet PDF: p. 17 clash year as a "reset", pp. 13 and 32 own year, pp. 55–59 Ten God themes as strength, warning, action); his 2005 and 2008 articles, which still advise some signs to keep a low profile or lie low; Sean Chan on clashes as change and on stars as "a flag, not a verdict". None of these gives action advice for all twelve cycle stars, so that wording is this app's own, as are the actions for neutral contacts. **Left out on purpose:** percentage scores, promised results and urgency | Practitioner and fluent-reader review | open |

## V4. Library assumptions (resolve in build step 0)
| id | Item | Spec | Status |
|---|---|---|---|
| V4.1 | tyme4ts solar-term instants are in UTC+8 | DOMAIN §0, §1.3 | verified (2024 立春 = 16:27:07) |
| V4.2 | Which tyme4ts classes expose officers, Twelve Gods, Ten Gods, hidden stems, Kong Wang and directions | DOMAIN §0 | verified (all built in; Zi-hour provider mapping corrected) |
