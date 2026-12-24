/** Host and guest (DOMAIN §4.8). VERIFY: V2.16 */
import type { ZhuKe } from "@/engine/qimenEngine";

/** By the hour stem: the rule the classical texts state. */
export const HOUR_FAVOURS = {
  guest: { hanzi: "五阳时", english: "Five yang hour", text: "favours the guest (客), the side that moves first." },
  host: { hanzi: "五阴时", english: "Five yin hour", text: "favours the host (主), the side that responds." },
} as const;

/** By the stems in the matter palace: this app's extension. Always label it as such. */
export const ZHU_KE: Record<ZhuKe, string> = {
  host_advantage: "Host advantage: the waiting side (主) controls the acting side. Let others move first.",
  guest_advantage: "Guest advantage: the acting side (客) controls the waiting side. Take the initiative.",
  host_supports_guest: "The host feeds the guest: conditions favour whoever acts, at some cost to the side that waits.",
  guest_supports_host: "The guest feeds the host: approaches made to you are likely to bring benefit.",
  balanced: "Host and guest are evenly matched (same element).",
};
