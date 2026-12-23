/**
 * Text for the year by area of life (DOMAIN §3.9). The app's own wording. Each status is paired with something to do; none
 * promises a result. "Active" must stay neutral, and nothing here rates or predicts health. VERIFY: V6.6
 */
import type { Outlook } from "@/engine/annualForecast";
import type { AreaStar, AreaStatus, GodFamily, LifeArea } from "@/engine/lifeAreas";
import { PERSONAL_STAR_COPY, STAR_COPY } from "./annualForecastCopy";

export const AREA_INFO: Record<LifeArea, { hanzi: string; english: string }> = {
  money: { hanzi: "财", english: "Money" },
  work: { hanzi: "事业", english: "Work" },
  relationships: { hanzi: "感情", english: "Relationships" },
  support: { hanzi: "助力", english: "Support and learning" },
};

export const AREA_STATUS: Record<AreaStatus, { label: string; tone: string }> = {
  helped: { label: "Helped", tone: "st-green" },
  care: { label: "Needs care", tone: "st-red" },
  mixed: { label: "Mixed", tone: "st-amber" },
  active: { label: "Active", tone: "border border-hairline text-ink" },
  quiet: { label: "Quiet", tone: "border border-hairline text-ink-soft" },
};

export const AREA_ADVICE: Record<LifeArea, Record<AreaStatus, string>> = {
  money: {
    helped: "Conditions favour your finances. Choose one clear goal, such as savings or a pay review, and work towards it.",
    care: "Money is easier to spend or lose track of. Set a budget early, and put loans and shared costs in writing.",
    mixed: "Money can both come in and go out more easily. Set some aside first, then decide what to spend.",
    active: "Money may be on your mind, though the year does not lean either way. Review regular costs and plan larger purchases.",
    quiet: "Nothing stands out for money this year. Keep up the habits that already work.",
  },
  work: {
    helped: "Conditions favour your work. Put your skills forward, or ask for the role you want.",
    care: "Work may ask more of you. Agree what matters most, prepare well and hand over what you can.",
    mixed: "Work brings both openings and pressure. Choose the opening that matters most and make room for it.",
    active: "There is movement around work, though the year does not lean either way. Decide which change you want before one is offered.",
    quiet: "Nothing stands out for work this year. It is a good time to build skills at your own pace.",
  },
  relationships: {
    helped: "Changes close to home can clear the way. Talk about what you both want next.",
    care: "Close relationships may feel some strain. Raise small things early and make regular time for each other.",
    mixed: "Close relationships bring both change and support. Listen first, and settle one thing at a time.",
    active: "Relationships get more attention, though the year does not lean either way. Make time for the people you want to be closer to.",
    quiet: "Nothing stands out for relationships this year. Small, regular gestures go a long way.",
  },
  support: {
    helped: "Help and learning come more easily. Ask for advice, join forces, or start a course.",
    care: "Leaning on others or waiting to feel ready may slow you down. Use what you know, and ask for specific help.",
    mixed: "Help is there, but it may come with delays or conditions. Be clear about what you need and by when.",
    active: "Supportive people may be nearby, though the year does not lean either way. Reach out rather than wait.",
    quiet: "Nothing stands out for support this year. Keep in touch with the people you rely on.",
  },
};

export const FAMILY_INFO: Record<GodFamily, { hanzi: string; english: string }> = {
  peer: { hanzi: "比劫", english: "Peers" },
  output: { hanzi: "食伤", english: "Output" },
  wealth: { hanzi: "财", english: "Wealth" },
  officer: { hanzi: "官杀", english: "Officer" },
  resource: { hanzi: "印", english: "Resource" },
};

/** What a star adds to its area. 死符 is listed under Money by its other name, 小耗. */
const STAR_NOTE: Partial<Record<AreaStar, string>> = {
  sui_po: "also called 大耗, traditionally a sign of larger expenses.",
  si_fu: "shares its place with 死符. Traditionally a sign of small expenses adding up.",
  jie_sha: "traditionally about loss, so protect what you have.",
  jiang_xing: "leadership and authority.",
  yi_ma: "movement or a change of role.",
  guan_fu: "traditionally about disputes, so keep paperwork in order.",
  hong_luan: "traditionally a sign of happy events.",
  tian_xi: "traditionally a sign of happy events.",
  tao_hua: "charm and attraction.",
  gu_chen: "a more independent mood.",
  gua_su: "a quieter, more private mood.",
  gui_ren: "helpful people are easier to find.",
  tian_de: "traditionally eases difficulties.",
  yue_de: "traditionally eases difficulties.",
  long_de: "goodwill from others.",
  fu_de: "good conduct is returned.",
  tai_yang: "visibility and warmth.",
  tai_yin: "quiet, behind-the-scenes help.",
};
export function areaStarText(star: AreaStar): { hanzi: string; english: string; note: string } {
  const c = star === "si_fu" ? { hanzi: "小耗", english: "Small Drain" } : star in STAR_COPY ? STAR_COPY[star as keyof typeof STAR_COPY] : PERSONAL_STAR_COPY[star as keyof typeof PERSONAL_STAR_COPY];
  return { hanzi: c.hanzi, english: c.english, note: STAR_NOTE[star] ?? "" };
}

/** General advice by outlook. Never a health reading. */
export const PACE_ADVICE: Record<Outlook, string> = {
  supportive: "A good year can fill up quickly. Keep some evenings and weekends free so you can enjoy it.",
  mixed: "Match your effort to the month: do more in the easier ones, and rest properly in the slower ones.",
  challenging: "Plan rest before you need it, and keep your sleep, meals and exercise regular when things get busy.",
};
