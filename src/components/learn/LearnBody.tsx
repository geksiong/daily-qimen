import { GlossaryBrowser } from "./GlossaryBrowser";
import { Bazi } from "./topics/Bazi";
import { BoneWeight } from "./topics/BoneWeight";
import { Calendar } from "./topics/Calendar";
import { DailyGuide } from "./topics/DailyGuide";
import { Foundations } from "./topics/Foundations";
import { Qimen } from "./topics/Qimen";
import { QimenExtras } from "./topics/QimenExtras";
import { TongShu } from "./topics/TongShu";

/** Slugs that have a body; a test checks this matches src/content/learn/topics.ts. */
export const LEARN_SLUGS = ["foundations", "calendar", "bazi", "bone-weight", "tong-shu", "qimen", "qimen-extras", "daily-guide", "glossary"] as const;

/** Body for one Learn topic, or null for an unknown slug. */
export function LearnBody({ slug }: { slug: string }) {
  switch (slug) {
    case "foundations": return <Foundations />;
    case "calendar": return <Calendar />;
    case "bazi": return <Bazi />;
    case "bone-weight": return <BoneWeight />;
    case "tong-shu": return <TongShu />;
    case "qimen": return <Qimen />;
    case "qimen-extras": return <QimenExtras />;
    case "daily-guide": return <DailyGuide />;
    case "glossary": return <GlossaryBrowser />;
    default: return null;
  }
}
