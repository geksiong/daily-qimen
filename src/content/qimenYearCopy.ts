/** Plain wording for Advisor's yearly Qimen chart (UI_UX §3.6a). The app's own: no terms, and no promised results. VERIFY: V6.17 */
import type { QimenDeity, QimenDoor } from "@/engine/glossary";
import type { YearDoorDirection } from "@/engine/qimenYear";

/** What a helpful direction is good for. Reads after the direction's name. */
export const LUCKY_DIRECTION_PLAIN: Partial<Record<QimenDoor, string>> = {
  kai: "Work, launches and anything new.",
  xiu: "Rest, recovery and meeting people.",
  sheng: "Business, money and property.",
};

export const DIRECTION_SUPPORT = "Extra support is marked here too.";

export const DIRECTION_FAULT_PLAIN: Record<YearDoorDirection["faults"][number], string> = {
  kong_wang: "Things here may not be ready yet, so do not count on it alone.",
  men_po: "There is some pressure here, so allow more time.",
  ji_xing: "There is some friction here, so go gently.",
};

/** What weakens the reader's own place in the chart. */
export const YOUR_FAULT_PLAIN: Record<YearDoorDirection["faults"][number], string> = {
  kong_wang: "Some plans may take a while to become real, so keep a fallback.",
  men_po: "You may feel under pressure at times, so do not take on too much.",
  ji_xing: "There may be some friction along the way, so go gently with people and with yourself.",
};

/** The reader's year by the door in their palace: a headline and one thing to do. */
export const YOUR_YEAR: Record<QimenDoor, { headline: string; advice: string }> = {
  kai: { headline: "A year that favours opening up", advice: "Put yourself forward for work and start what you have been planning." },
  xiu: { headline: "A year that favours an easier pace", advice: "Make time to recover, and let good relationships do some of the work." },
  sheng: { headline: "A year that favours steady growth", advice: "Build on what already works, especially in business or at home." },
  jing_view: { headline: "A year for being seen", advice: "Show your work, and give presentations and paperwork extra care." },
  du: { headline: "A year for working quietly", advice: "Prepare, study and keep plans private until they are ready." },
  shang: { headline: "A year to pick your battles", advice: "Put your energy into goals you can chase directly, and step back from arguments." },
  jing_fear: { headline: "A year to expect a few surprises", advice: "Check facts before you react, and keep agreements in writing." },
  si_door: { headline: "A year for finishing things", advice: "Close what is done before you start something big." },
};
export const YOUR_YEAR_UNMARKED = { headline: "No single theme stands out for you", advice: "Use the directions above, and let your annual forecast guide the rest." };

/** What surrounds the reader, by the deity in their palace. */
export const AROUND_YOU: Record<QimenDeity, string> = {
  zhi_fu_deity: "Senior or well-placed people may be willing to help, so ask.",
  teng_she: "Worry can make things look worse than they are, so check before you act.",
  tai_yin: "Help tends to come quietly, often from someone in the background.",
  liu_he: "Partnerships and agreements are a good place to put your effort.",
  bai_hu: "Pressure may run high, so leave room in your plans.",
  xuan_wu: "Read the details and protect your money and passwords.",
  jiu_di: "Patience serves you better than speed.",
  jiu_tian: "Thinking bigger and reaching further suits you.",
  gou_chen_deity: "Some matters may drag on, so settle small disputes early.",
  zhu_que_deity: "Words travel, so be careful with messages and documents.",
  tai_chang: "Routine, family meals and shared occasions keep you steady.",
};
