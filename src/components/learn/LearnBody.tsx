import { GlossaryBrowser } from "./GlossaryBrowser";
import { Bazi } from "./topics/Bazi";
import { Calendar } from "./topics/Calendar";
import { DailyGuide } from "./topics/DailyGuide";
import { Foundations } from "./topics/Foundations";
import { Qimen } from "./topics/Qimen";
import { TongShu } from "./topics/TongShu";

/** Slugs that have a body; a test checks this matches src/content/learn/topics.ts. */
export const LEARN_SLUGS = ["foundations", "calendar", "bazi", "tong-shu", "qimen", "daily-guide", "glossary"] as const;

/** Body for one Learn topic, or null for an unknown slug. */
export function LearnBody({ slug }: { slug: string }) {
  switch (slug) {
    case "foundations": return <Foundations />;
    case "calendar": return <Calendar />;
    case "bazi": return <Bazi />;
    case "tong-shu": return <TongShu />;
    case "qimen": return <Qimen />;
    case "daily-guide": return <DailyGuide />;
    case "glossary": return <GlossaryBrowser />;
    default: return null;
  }
}
