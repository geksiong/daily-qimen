# Glossary & Canonical IDs

**Rule:** code uses the `id` column only (snake_case, ASCII). UI renders terms through `<Term>` following UI_UX §0.6: English first with a hanzi suffix in Advisor mode, hanzi first in Practitioner mode. `glossary.ts` also stores tone-marked pinyin (e.g. `Kāi Mén`) and a one-line meaning for every entry. Never invent spellings — add a row here first. Script: Simplified (see DECISIONS D16).

## 1. Five Elements (`Element`)
| id | hanzi | english | produces | controls |
|---|---|---|---|---|
| wood | 木 | Wood | fire | earth |
| fire | 火 | Fire | earth | metal |
| earth | 土 | Earth | metal | water |
| metal | 金 | Metal | water | wood |
| water | 水 | Water | wood | fire |

## 2. Heavenly Stems (`Stem`)
| id | hanzi | element | polarity |
|---|---|---|---|
| jia | 甲 | wood | yang |
| yi | 乙 | wood | yin |
| bing | 丙 | fire | yang |
| ding | 丁 | fire | yin |
| wu | 戊 | earth | yang |
| ji | 己 | earth | yin |
| geng | 庚 | metal | yang |
| xin | 辛 | metal | yin |
| ren | 壬 | water | yang |
| gui | 癸 | water | yin |

## 3. Earthly Branches (`Branch`)
| id | hanzi | animal | element | Luo Shu palace |
|---|---|---|---|---|
| zi | 子 | Rat | water | 1 |
| chou | 丑 | Ox | earth | 8 |
| yin | 寅 | Tiger | wood | 8 |
| mao | 卯 | Rabbit | wood | 3 |
| chen | 辰 | Dragon | earth | 4 |
| si | 巳 | Snake | fire | 4 |
| wu_branch | 午 | Horse | fire | 9 |
| wei | 未 | Goat | earth | 2 |
| shen | 申 | Monkey | metal | 2 |
| you | 酉 | Rooster | metal | 7 |
| xu | 戌 | Dog | earth | 6 |
| hai | 亥 | Pig | water | 6 |

> `wu` (戊 stem) and `wu_branch` (午) collide in pinyin — always use these IDs.

## 4. Luo Shu Palaces (`Palace`)
| n | trigram | hanzi | direction | element |
|---|---|---|---|---|
| 1 | kan | 坎 | N | water |
| 8 | gen | 艮 | NE | earth |
| 3 | zhen | 震 | E | wood |
| 4 | xun | 巽 | SE | wood |
| 9 | li | 离 | S | fire |
| 2 | kun | 坤 | SW | earth |
| 7 | dui | 兑 | W | metal |
| 6 | qian | 乾 | NW | metal |
| 5 | center | 中 | — | earth |

Clockwise ring order: `1, 8, 3, 4, 9, 2, 7, 6`. Opposite pairs: 1↔9, 8↔2, 3↔7, 4↔6.

## 5. Twelve Day Officers (`Officer`, 建除十二神)
| id | hanzi | english | base signal (D12) |
|---|---|---|---|
| jian | 建 | Establish | red |
| chu | 除 | Remove | green |
| man | 满 | Full | red |
| ping | 平 | Balance | red |
| ding_officer | 定 | Stable | green |
| zhi_officer | 执 | Initiate | green |
| po | 破 | Destruction | red |
| wei_officer | 危 | Danger | green |
| cheng | 成 | Success | green |
| shou | 收 | Receive | red |
| kai_officer | 开 | Open | green |
| bi | 闭 | Close | red |

## 6. Twelve Day/Hour Gods (`TwelveGod`, 黄道/黑道)
| id | hanzi | path |
|---|---|---|
| qing_long | 青龙 | huang_dao |
| ming_tang | 明堂 | huang_dao |
| tian_xing | 天刑 | hei_dao |
| zhu_que | 朱雀 | hei_dao |
| jin_kui | 金匮 | huang_dao |
| tian_de | 天德 | huang_dao |
| bai_hu_god | 白虎 | hei_dao |
| yu_tang | 玉堂 | huang_dao |
| tian_lao | 天牢 | hei_dao |
| xuan_wu_god | 玄武 | hei_dao |
| si_ming | 司命 | huang_dao |
| gou_chen | 勾陈 | hei_dao |

## 7. Qimen Nine Stars (`QimenStar`)
| id | hanzi | home palace | element |
|---|---|---|---|
| peng | 天蓬 | 1 | water |
| rui | 天芮 | 2 | earth |
| chong | 天冲 | 3 | wood |
| fu_star | 天辅 | 4 | wood |
| qin | 天禽 | 5 | earth |
| xin_star | 天心 | 6 | metal |
| zhu_star | 天柱 | 7 | metal |
| ren_star | 天任 | 8 | earth |
| ying | 天英 | 9 | fire |

## 8. Qimen Eight Doors (`QimenDoor`)
| id | hanzi | english | home palace | element | class |
|---|---|---|---|---|---|
| xiu | 休门 | Rest | 1 | water | auspicious |
| si_door | 死门 | Death | 2 | earth | inauspicious |
| shang | 伤门 | Harm | 3 | wood | inauspicious |
| du | 杜门 | Block | 4 | wood | neutral |
| kai | 开门 | Open | 6 | metal | auspicious |
| jing_fear | 惊门 | Fear | 7 | metal | inauspicious |
| sheng | 生门 | Life | 8 | earth | auspicious |
| jing_view | 景门 | View | 9 | fire | neutral |

*San Ji Men* (三吉门) = `kai`, `xiu`, `sheng`.

## 9. Qimen Eight Deities (`QimenDeity`) — sequence order
| # | id | hanzi |
|---|---|---|
| 0 | zhi_fu_deity | 值符 |
| 1 | teng_she | 腾蛇 |
| 2 | tai_yin | 太阴 |
| 3 | liu_he | 六合 |
| 4 | bai_hu | 白虎 |
| 5 | xuan_wu | 玄武 |
| 6 | jiu_di | 九地 |
| 7 | jiu_tian | 九天 |

Additional deity IDs:

| id | hanzi | used by |
|---|---|---|
| gou_chen_deity | 勾陈 | Zhuan Pan slot 4 when `qimen_deity_pair` switches; Fei Pan Yang |
| zhu_que_deity | 朱雀 | Zhuan Pan slot 5 when `qimen_deity_pair` switches; Fei Pan Yang |
| tai_chang | 太常 | Fei Pan (both Duns) |

Fei Pan 9-deity sequences (DOMAIN §4.6):
- Yang: `zhi_fu_deity, teng_she, tai_yin, liu_he, gou_chen_deity, tai_chang, zhu_que_deity, jiu_di, jiu_tian`
- Yin: `zhi_fu_deity, teng_she, tai_yin, liu_he, bai_hu, tai_chang, xuan_wu, jiu_di, jiu_tian`

> The `_deity` suffix keeps these separate from the Twelve Gods `gou_chen` and `zhu_que` (§6).

## 10. Ten Gods (`TenGod`, relative to Day Master)
| id | hanzi | relation | polarity vs DM |
|---|---|---|---|
| bi_jian | 比肩 | same element | same |
| jie_cai | 劫财 | same element | different |
| shi_shen | 食神 | DM produces | same |
| shang_guan | 伤官 | DM produces | different |
| pian_cai | 偏财 | DM controls | same |
| zheng_cai | 正财 | DM controls | different |
| qi_sha | 七杀 | controls DM | same |
| zheng_guan | 正官 | controls DM | different |
| pian_yin | 偏印 | produces DM | same |
| zheng_yin | 正印 | produces DM | different |

Groups: `companion` (比劫), `output` (食伤), `wealth` (财), `officer` (官杀), `resource` (印).

## 11. Shen Sha & Markers
| id | hanzi | english |
|---|---|---|
| kong_wang | 空亡 | Void Emptiness |
| tian_yi_gui_ren | 天乙贵人 | Nobleman |
| yi_ma | 驿马 | Travelling Horse |
| tao_hua | 桃花 | Peach Blossom |
| san_sha | 三煞 | Three Killings |
| wu_huang | 五黄 | Five Yellow |
| sui_po | 岁破 | Year Breaker |
| si_jue | 四绝 | Four Extinctions |
| si_li | 四离 | Four Separations |
| ri_chong | 日冲 | Day Clash |

## 12. Qimen Formations (`Formation`, v1 set)
| id | hanzi | english |
|---|---|---|
| fan_yin | 反吟 | Reversal |
| fu_yin | 伏吟 | Stagnation |
| ji_xing | 六仪击刑 | Punishment Strike |
| men_po | 门迫 | Door Oppression |
| kong_wang | 空亡 | Void |

## 13. Intents (`Intent`) — see Engine §5.1 for mappings
`career`, `launch`, `contract`, `negotiation`, `relationship`, `travel`, `medical`, `release`, `general`

## 14. Banner States (`BannerState`)
`peak_alignment`, `await_window`, `tactical_window_only`, `personal_veto`, `personal_veto_fixed`, `stealth_progress`, `quiet_personal`, `damage_control`, `hard_stop`, `hard_stop_fixed`, `constructive_release`

## 15. UI Labels (bilingual, UI_UX §0.6)
| id | hanzi | english |
|---|---|---|
| nav_today | 今日 | Today |
| nav_bazi | 八字 | BaZi |
| nav_qimen | 奇门 | Qimen |
| nav_dates | 择日 | Dates |
| nav_journal | 日志 | Journal |
| nav_settings | 设置 | Settings |
| day_master | 日主 | Day Master |
| da_yun | 大运 | Luck Pillars |
| liu_nian | 流年 | Annual Flow |
| hidden_stems | 藏干 | Hidden Stems |
| solar_term | 节气 | Solar Term |
| shi_chen | 时辰 | Two-Hour Period |
| true_solar_time | 真太阳时 | True Solar Time |
| yong_shen | 用神 | Favourable Element |
| outcome_accurate | 准 | Accurate |
| outcome_partial | 半 | Partial |
| outcome_inaccurate | 误 | Inaccurate |

Banner seal phrases are in UI_UX §2.1.
