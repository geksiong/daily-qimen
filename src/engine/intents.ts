/**
 * Intent table: single source of truth (DOMAIN §5.1).
 * VERIFY: V2.1 (favoured officers and Qimen symbols are v1 defaults pending practitioner review).
 */
import type { Officer, QimenDeity, QimenDoor, QimenStar, Stem } from "./glossary";

/** In display order everywhere. `general` leads because it is the default topic. */
export const INTENTS = ["general", "career", "launch", "contract", "negotiation", "relationship", "travel", "medical", "release"] as const;
export type Intent = (typeof INTENTS)[number];

/** Where to look for an intent's Yong Shen on the Qimen plate. */
export type QimenSymbol =
  | { kind: "door"; id: QimenDoor }
  | { kind: "deity"; id: QimenDeity }
  | { kind: "star"; id: QimenStar }
  | { kind: "heaven_stem"; id: Stem }
  | { kind: "yi_ma" }
  | { kind: "zhi_shi" }
  | { kind: "hour_stem" };

export interface IntentInfo {
  id: Intent;
  label: string;
  hanzi: string;
  favouredOfficers: readonly Officer[];
  /** Release-class intents flip 除/破 days into constructive_release and bypass clash/破 exclusions. */
  releaseClass: boolean;
  qimenPrimary: QimenSymbol;
  qimenSecondary: readonly QimenSymbol[];
}

const door = (id: QimenDoor): QimenSymbol => ({ kind: "door", id });
const deity = (id: QimenDeity): QimenSymbol => ({ kind: "deity", id });
const star = (id: QimenStar): QimenSymbol => ({ kind: "star", id });
const stem = (id: Stem): QimenSymbol => ({ kind: "heaven_stem", id });

export const INTENT_INFO: Readonly<Record<Intent, IntentInfo>> = {
  general: { id: "general", label: "General Clarity", hanzi: "综合", favouredOfficers: [], releaseClass: false, qimenPrimary: { kind: "hour_stem" }, qimenSecondary: [{ kind: "zhi_shi" }] },
  career: { id: "career", label: "Career / Offers", hanzi: "事业", favouredOfficers: ["kai_officer", "jian", "cheng"], releaseClass: false, qimenPrimary: door("kai"), qimenSecondary: [deity("zhi_fu_deity")] },
  launch: { id: "launch", label: "Launch / Opening", hanzi: "开业", favouredOfficers: ["kai_officer", "jian", "man", "cheng"], releaseClass: false, qimenPrimary: door("sheng"), qimenSecondary: [stem("wu")] },
  contract: { id: "contract", label: "Contracts / Signing", hanzi: "签约", favouredOfficers: ["cheng", "ding_officer"], releaseClass: false, qimenPrimary: deity("liu_he"), qimenSecondary: [door("jing_view")] },
  negotiation: { id: "negotiation", label: "Negotiation / Sales", hanzi: "谈判", favouredOfficers: ["ping", "cheng"], releaseClass: false, qimenPrimary: deity("liu_he"), qimenSecondary: [door("kai")] },
  relationship: { id: "relationship", label: "Relationships", hanzi: "感情", favouredOfficers: ["cheng", "ding_officer"], releaseClass: false, qimenPrimary: deity("liu_he"), qimenSecondary: [stem("yi"), stem("geng")] },
  travel: { id: "travel", label: "Travel / Relocation", hanzi: "出行", favouredOfficers: ["kai_officer", "cheng"], releaseClass: false, qimenPrimary: door("kai"), qimenSecondary: [{ kind: "yi_ma" }] },
  medical: { id: "medical", label: "Medical", hanzi: "求医", favouredOfficers: ["chu", "po"], releaseClass: true, qimenPrimary: star("xin_star"), qimenSecondary: [star("rui")] },
  release: { id: "release", label: "Release / Declutter / Terminate", hanzi: "除旧", favouredOfficers: ["chu", "po"], releaseClass: true, qimenPrimary: { kind: "zhi_shi" }, qimenSecondary: [] },
};

export function isIntent(v: unknown): v is Intent {
  return typeof v === "string" && (INTENTS as readonly string[]).includes(v);
}
