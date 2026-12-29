/**
 * Labels for the School Settings panel (UI_UX §3b, DECISIONS.md). One entry per SchoolConfig key.
 * `status` marks options still under verification (VERIFICATION.md).
 */
import type { SchoolConfig } from "@/engine/schoolConfig";

type EnumKey = Exclude<keyof SchoolConfig, "use_true_solar_time" | "bazi_manual_favourable" | "bazi_methodology">;

export interface OptionLabel { label: string; hanzi?: string; status?: "simplified" | "provisional" }
export interface SettingSpec<K extends EnumKey = EnumKey> {
  key: K;
  group: "bazi" | "qimen" | "almanac";
  label: string;
  hanzi: string;
  help: string;
  options: Record<SchoolConfig[K], OptionLabel>;
  /** Hide when irrelevant to the current config. */
  visible?: (c: SchoolConfig) => boolean;
}

const spec = <K extends EnumKey>(s: SettingSpec<K>) => s;

export const SCHOOL_SETTINGS = [
  spec({
    key: "bazi_zi_hour", group: "bazi", label: "Zi hour boundary", hanzi: "子时换日",
    help: "Whether the day pillar changes at 23:00 or at midnight.",
    options: { split: { label: "Split: day changes at midnight", hanzi: "早晚子" }, unified: { label: "Unified: day changes at 23:00", hanzi: "子初换日" } },
  }),
  spec({
    key: "bazi_yong_shen_method", group: "bazi", label: "Favourable element method", hanzi: "用神取法",
    help: "How the favourable elements (用神) are chosen.",
    options: {
      strength: { label: "Strength balance", hanzi: "扶抑" },
      tiao_hou: { label: "Climate adjustment", hanzi: "调候", status: "simplified" },
      ge_ju: { label: "Structure", hanzi: "格局", status: "simplified" },
      manual: { label: "Choose manually", hanzi: "自定" },
    },
  }),
  spec({
    key: "bazi_transformations", group: "bazi", label: "Combinations", hanzi: "合化",
    help: "Whether combining stems and branches change element in the strength calculation.",
    options: { display_only: { label: "Show only" }, evaluate: { label: "Evaluate transformations", hanzi: "论化", status: "provisional" } },
  }),
  spec({
    key: "qimen_layout", group: "qimen", label: "Plate layout", hanzi: "盘式",
    help: "Rotating (转盘) or flying (飞盘) plate.",
    options: { zhuan_pan: { label: "Rotating", hanzi: "转盘" }, fei_pan: { label: "Flying", hanzi: "飞盘", status: "provisional" } },
  }),
  spec({
    key: "qimen_ju_method", group: "qimen", label: "Ju method", hanzi: "定局",
    help: "How the solar term and Yuan are matched to a Ju number.",
    options: { chai_bu: { label: "Split and patch", hanzi: "拆补" }, zhi_run: { label: "Intercalation", hanzi: "置闰", status: "provisional" } },
  }),
  spec({
    key: "qimen_center_borrow", group: "qimen", label: "Center palace", hanzi: "中五寄宫",
    help: "Which palace stands in for the center (5). Two versions change with the Dun; the older books read so far describe Yang 2, Yin 8.",
    options: {
      kun_2: { label: "Kun 2", hanzi: "寄坤" }, gen_8: { label: "Gen 8", hanzi: "寄艮" },
      yang_2_yin_8: { label: "By Dun (Yang 2, Yin 8)", hanzi: "阳寄坤 阴寄艮", status: "provisional" }, by_dun: { label: "By Dun (Yang 8, Yin 2)", hanzi: "阳寄艮 阴寄坤", status: "provisional" },
    },
  }),
  spec({
    key: "qimen_deity_pair", group: "qimen", label: "Fifth and sixth deities", hanzi: "八神",
    help: "Some schools change these two names with the Dun. Yang Dun starts around the winter solstice and Yin Dun around the summer solstice; the exact changeover follows the Ju method. Only the names change, not the app's signals.",
    options: {
      yang_gou_chen_zhu_que: { label: "Yang Dun: Hook, Phoenix; Yin Dun: Tiger, Tortoise", hanzi: "阳勾陈朱雀 阴白虎玄武" },
      always_bai_hu_xuan_wu: { label: "Tiger, Tortoise all year", hanzi: "白虎 玄武" },
      yin_gou_chen_zhu_que: { label: "Yang Dun: Tiger, Tortoise; Yin Dun: Hook, Phoenix", hanzi: "阳白虎玄武 阴勾陈朱雀", status: "provisional" },
    },
    visible: (c) => c.qimen_layout === "zhuan_pan",
  }),
  spec({
    key: "qimen_fei_pan_direction", group: "qimen", label: "Flying direction", hanzi: "飞布方向",
    help: "Whether Yin Dun charts fly backward.",
    options: { follow_dun: { label: "Follow the Dun", hanzi: "阳顺阴逆", status: "provisional" }, always_forward: { label: "Always forward", hanzi: "皆顺", status: "provisional" } },
    visible: (c) => c.qimen_layout === "fei_pan",
  }),
  spec({
    key: "qimen_void_basis", group: "qimen", label: "Void basis", hanzi: "空亡依据",
    help: "Use the hour or day pillar's xun to place the Void markers. This also changes Qimen signals and excluded directions.",
    options: { by_chart: { label: "Birth charts: day; moment charts: hour", hanzi: "命盘日空 时盘时空" }, always_day: { label: "Day pillar", hanzi: "日空" }, hour: { label: "Hour pillar", hanzi: "时空" } },
  }),
  spec({
    key: "qimen_horse_basis", group: "qimen", label: "Travelling Horse basis", hanzi: "驿马依据",
    help: "Use the hour or day branch to place the Travelling Horse marker and any reading that follows it.",
    options: { by_chart: { label: "Birth charts: day; moment charts: hour", hanzi: "命盘日马 时盘时马" }, always_day: { label: "Day pillar", hanzi: "日马" }, hour: { label: "Hour pillar", hanzi: "时马" } },
  }),
  spec({
    key: "tong_shu_day_signal", group: "almanac", label: "Day signal", hanzi: "择日依据",
    help: "What makes a day green or red in the almanac.",
    options: { officer_verse: { label: "Day officer", hanzi: "建除" }, twelve_god: { label: "Yellow/Black Path", hanzi: "黄黑道" }, both: { label: "Both", hanzi: "兼取" } },
  }),
  spec({
    key: "five_yellow_basis", group: "almanac", label: "Five Yellow", hanzi: "五黄",
    help: "Which Five Yellow directions to avoid.",
    options: { annual: { label: "Annual", hanzi: "年" }, annual_monthly: { label: "Annual + monthly", hanzi: "年月" }, daily: { label: "Daily", hanzi: "日" } },
  }),
  spec({
    key: "san_sha_basis", group: "almanac", label: "Three Killings", hanzi: "三煞",
    help: "Which Three Killings directions to avoid.",
    options: { day: { label: "Day", hanzi: "日" }, year: { label: "Year", hanzi: "年" }, year_and_day: { label: "Year and day", hanzi: "年日" } },
  }),
] as const;

export const GROUPS = [
  { id: "bazi", hanzi: "八字", english: "BaZi" },
  { id: "qimen", hanzi: "奇门", english: "Qimen" },
  { id: "almanac", hanzi: "通书", english: "Almanac" },
] as const;
