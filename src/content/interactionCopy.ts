/** Names of the pillars and of the relationships between them. */
import type { PillarContact } from "@/engine/yearPillars";
import type { Interaction, Slot } from "@/engine/baziEngine";

export const SLOT_LABEL: Record<Slot, [string, string]> = { hour: ["时柱", "Hour"], day: ["日柱", "Day"], month: ["月柱", "Month"], year: ["年柱", "Year"] };

/** How a year meets one natal animal (DOMAIN §3.8). */
export const CONTACT_HANZI: Record<PillarContact["type"], string> = { clash: "冲", six_combo: "六合", three_harmony: "三合", directional: "三会", half_harmony: "半合", same: "同支" };

export const INTERACTION_TEXT: Record<Interaction["type"], { hanzi: string; english: string; meaning: string }> = {
  stem_combo: { hanzi: "合", english: "Stem combination", meaning: "The two stems bond; their energies cooperate and may blend." },
  stem_clash: { hanzi: "冲", english: "Stem clash", meaning: "Opposing stems pull against each other; tension in outward plans." },
  six_combo: { hanzi: "六合", english: "Six combination", meaning: "A close pairing of branches; support, alliances and attachment." },
  three_harmony: { hanzi: "三合", english: "Three harmony", meaning: "Branches gather into one element; a strong shared current." },
  directional: { hanzi: "三会", english: "Directional", meaning: "A full season assembles; that element dominates." },
  six_clash: { hanzi: "六冲", english: "Clash", meaning: "Branches in direct opposition; movement, change or friction." },
  six_harm: { hanzi: "六害", english: "Harm", meaning: "Hidden friction; misunderstandings undermine a relationship." },
  punishment: { hanzi: "刑", english: "Punishment", meaning: "Pressure that turns against itself; strain, rules or self-sabotage." },
};
export const POSITIVE_INTERACTIONS = new Set<Interaction["type"]>(["stem_combo", "six_combo", "three_harmony", "directional"]);
