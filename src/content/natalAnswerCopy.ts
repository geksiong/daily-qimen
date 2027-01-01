/** Plain wording for Advisor's birth-chart answer (UI_UX §3.7). The app's own: it describes the chart, not the person's worth or fate. VERIFY: V6.9 */
import type { TenGodGroup } from "@/engine/glossary";
import type { Slot, Strength } from "@/engine/baziEngine";
import type { Effect } from "@/engine/annualForecast";

/** What each kind of influence means in daily life. `best` completes "Your chart does best with"; `ease` completes "Go easier on". */
export const FAMILY_PLAIN: Record<TenGodGroup, { best: string; does: string; ease: string }> = {
  companion: { best: "good company", does: "Work with friends, peers or partners when something matters, and agree who does what.", ease: "doing everything your own way" },
  output: { best: "room to make and express things", does: "Make time to create, teach or share what you know, and let people see it.", ease: "starting more than you can finish" },
  wealth: { best: "practical goals", does: "Choose goals you can measure, such as a savings target or a finished project.", ease: "chasing several goals at once" },
  officer: { best: "clear responsibilities", does: "Look for clear roles, deadlines and people who hold you to them.", ease: "saying yes to every duty" },
  resource: { best: "learning and steady support", does: "Keep learning, rest properly, and stay close to people who back you.", ease: "waiting until you feel fully ready" },
};

/** The same influences by their Chinese group names. */
export const GROUP_HANZI: Record<TenGodGroup, string> = { companion: "比劫", output: "食伤", wealth: "财", officer: "官杀", resource: "印" };
export const STRENGTH_HANZI: Record<Strength, string> = { strong: "身强", balanced: "中和", weak: "身弱" };

export const STRENGTH_PLAIN: Record<Strength, string> = {
  strong: "The rest of your chart gives you plenty of backing, so using that energy helps more than adding to it.",
  balanced: "The rest of your chart gives you a moderate amount of backing, so small adjustments go a long way.",
  weak: "The rest of your chart gives you little backing, so support helps more than extra demands. This describes the chart, not your character.",
};

/** The four areas (`PLAIN_AREA`) in a word or two, for naming pairs. */
export const SHORT_AREA: Record<Slot, string> = { year: "wider circle", month: "family or work", day: "home life", hour: "children or plans" };

export const DECADE_PLAIN: Record<Effect, string> = {
  1: "The background of these years is on your side. It is a good stretch for longer plans.",
  0: "Expect a mix of support and pressure. Keep what works, and adjust as you go.",
  [-1]: "These years ask for more patience and planning. Build slowly and keep some reserves.",
};
