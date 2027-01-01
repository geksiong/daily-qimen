/** The six relations in words (DOMAIN §3.11). Describes what the chart shows, never what will happen to a relative. VERIFY: V6.14 */
import type { Relative } from "@/engine/relatives";

export const RELATIVE_INFO: Record<Relative, { hanzi: string; english: string }> = {
  father: { hanzi: "父", english: "Father" },
  mother: { hanzi: "母", english: "Mother" },
  siblings: { hanzi: "兄弟姐妹", english: "Brothers and sisters" },
  partner: { hanzi: "配偶", english: "Partner" },
  children: { hanzi: "子女", english: "Children" },
};

/** Whether the element that stands for a relative is one the chart does well with. */
export const RELATIVE_FAVOUR: Record<1 | 0 | -1, string> = {
  1: "This side of life tends to give you support.",
  0: "",
  [-1]: "This side of life may ask for more patience.",
};
