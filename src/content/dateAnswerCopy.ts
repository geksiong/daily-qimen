/** Plain wording for Advisor's date results (UI_UX §3.9). The app's own: no terms and no promised results. VERIFY: V6.10 */
import type { DayRule, Exclusion } from "@/engine/dateFinder";

export const DAY_RULE_PLAIN: Record<DayRule, { mark: "yes" | "no"; text: string }> = {
  officer_match: { mark: "yes", text: "The traditional calendar suits this kind of task." },
  favourable_or_gui_ren: { mark: "yes", text: "The day supports your birth chart." },
  huang_dao: { mark: "yes", text: "It is a lucky day in the traditional calendar." },
  hei_dao: { mark: "no", text: "It is a less lucky day in the traditional calendar." },
  sui_po: { mark: "no", text: "The day opposes the year, so keep plans modest." },
};

export const EXCLUSION_HANZI: Record<Exclusion, string> = { clash_natal: "冲命", po_day: "破日", si_jue: "四绝", si_li: "四离" };

export const EXCLUSION_PLAIN: Record<Exclusion, string> = {
  clash_natal: "opposite your birth year or birth day",
  po_day: "traditionally for breaking things up, not starting them",
  si_jue: "the day before a new season",
  si_li: "the day before a solstice or equinox",
};
