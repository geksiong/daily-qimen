# Decisions Log

Status values:
- `confirmed`: approved by the owner.
- `configurable`: all alternatives ship in v1 as a setting; the listed choice is only the default.
- `default`: chosen by Claude, awaiting owner review.

Config keys live in the profile's `school_config_json` (DOMAIN §2.1) unless marked *app setting*.

| # | Decision | Default | Alternatives (config values) | Config key | Spec | Status |
|---|---|---|---|---|---|---|
| D1 | Qimen chart type | Hour chart (時家, *Shi Jia*). A yearly chart (年家) is also offered for display since 2027-01-02, at the owner's request; it feeds no signal | Day / month charts (not offered) | — | Engine §4, §4.10 | default |
| D2 | Qimen layout | Zhuan Pan | `zhuan_pan`, `fei_pan`; **both ship in v1** | `qimen_layout` | Engine §4.5, §4.6 | confirmed |
| D3 | Ju method | Zhi Run (changed from Chai Bu on 2026-12-02) | `zhi_run`, `chai_bu`; **both ship in v1** | `qimen_ju_method` | Engine §4.2 | confirmed |
| D4 | Center palace borrowing | `kun_2` | `kun_2`, `gen_8`, `yang_2_yin_8`, `by_dun` (Yang→8, Yin→2) | `qimen_center_borrow` | Engine §4.5 | configurable |
| D5 | Zhuan Pan fifth and sixth deities | `yang_gou_chen_zhu_que` (changed from 白虎 玄武 all year on 2026-12-24) | `yang_gou_chen_zhu_que`, `always_bai_hu_xuan_wu`, `yin_gou_chen_zhu_que` | `qimen_deity_pair` | Engine §4.5 | configurable |
| D6 | BaZi Yong Shen method | `strength` (扶抑) | `strength`, `tiao_hou` (simplified), `ge_ju` (simplified), `manual` | `bazi_yong_shen_method` | Engine §3.3 | configurable |
| D7 | Element transformations | `display_only` | `display_only`, `evaluate` | `bazi_transformations` | Engine §3.4 | configurable |
| D8 | Pillar time sources | Year/Month + Qimen term from UTC instant; Day/Hour from local TST | — | — | Engine §1.3 | default |
| D9 | Today hub location | `current_location` setting, fallback to the zone's standard meridian | — | *app setting* `current_location` | Engine §1.4 | default |
| D10 | Unknown birth time | Hour pillar `null`; Da Yun from 12:00, marked approximate | — | — | Engine §2.4 | default |
| D11 | Gender field | `luck_direction_basis: 'M' \| 'F'` | — | — | Data Model | default |
| D12 | Tong Shu day signal | `officer_verse` | `officer_verse`, `twelve_god`, `both` | `tong_shu_day_signal` | Engine §5.2 | configurable |
| D13 | Conflict matrix | 8 states + release override + `_fixed` variants | — | — | Engine §5 | default |
| D14 | Five Yellow | `annual` | `annual`, `annual_monthly`, `daily` | `five_yellow_basis` | Engine §6.3 | configurable |
| D15 | San Sha | `day` | `day`, `year`, `year_and_day` | `san_sha_basis` | Engine §6.3 | configurable |
| D16 | Chinese script | Simplified (Traditional column kept for later) | — | — | Glossary | default |
| D17 | Timezone library | Luxon | — | — | Architecture | default |
| D18 | Offline | Hand-written service worker | — | — | Architecture | default |
| D19 | Test runner | Vitest + `vectors.json` | — | — | Test Vectors | default |
| D20 | Scrubber day boundary | `zi_2300` | `zi_2300`, `midnight` | *app setting* `scrubber_day_start` | Engine §8 | configurable |
| D21 | Fei Pan flight direction | `follow_dun` | `follow_dun`, `always_forward` | `qimen_fei_pan_direction` | Engine §4.6 | configurable |
| D22 | Visual direction | Modern minimalist Chinese (新中式极简): paper, ink, single cinnabar accent | — | — | UI §0 | confirmed |
| D23 | Bilingual display | English-first. Chinese terms always shown for core concepts; English always present | `chinese_labels`: `with_pinyin`, `hanzi_only` | *app setting* `chinese_labels` | UI §0.6 | configurable |
| D25 | Learner reference | In-app Learn section; tables generated from engine data; pinyin always shown | Separate docs site | — | UI §3c | default |
| D24 | Fonts | Noto Serif SC (display hanzi), Noto Sans SC (CJK body), Inter (Latin), self-hosted | — | — | UI §0.4 | default |
| D26 | Mode objectives | Advisor gives one combined answer; Practitioner lays out evidence with the app's verdict last | — | — | UI §0.7, §3 | confirmed |
| D27 | Best time on Today | First strong daytime window (07:00–21:00), else the first mixed one with favourable Qimen, shown as "usable, not strong". An early or late one only when no good daytime is left, and labelled so | — | — | Engine §8 | confirmed |
| D28 | Fixed time on Today | Advisor answers for the chosen window; the hour stem (五阳时 / 五阴时) says whether to move first or respond | Palace stems (32% opposite to the star rule) | — | Engine §4.8 | confirmed |
| D29 | True Solar Time | Off (changed from on, 2026-12-24): the sample charts use clock time. Saved profiles keep their value | On | `use_true_solar_time` | Engine §1.2 | confirmed |

Methods that are simplified or provisional are tracked in `VERIFICATION.md`.
