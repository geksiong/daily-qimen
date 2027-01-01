/**
 * Text for the annual forecast. Tendencies and suggestions only: never predict illness, death, divorce or loss.
 * Helpful, neutral and difficult influences are each named plainly, then paired with something useful to do. Keep the caution;
 * never urge haste, risk or spending, and never let a neutral influence sound like a good or bad one. VERIFY: V6.4
 */
import type { ClashEase, Effect, Outlook, SpecialEvent, TaiSuiRelation } from "@/engine/annualForecast";
import type { YearSectorId } from "@/engine/annualSectors";
import type { YearStar } from "@/engine/annualStars";
import type { PunishmentKind, Slot } from "@/engine/baziEngine";
import type { TenGod } from "@/engine/glossary";
import type { PersonalStar } from "@/engine/personalStars";

export const OUTLOOK_COPY: Record<Outlook, { hanzi: string; english: string; tone: string }> = {
  supportive: { hanzi: "顺", english: "Supportive", tone: "st-green" },
  mixed: { hanzi: "平", english: "Mixed", tone: "st-amber" },
  challenging: { hanzi: "慎", english: "Challenging", tone: "st-red" },
};

/** First line of the main card, by outlook or, for a mixed year, by its lean. */
export const YEAR_OPENING: Record<Outlook | "leaning_supportive" | "leaning_challenging", string> = {
  supportive: "A good year overall. More is working for you than against you, so choose the plan that matters most and move it forward.",
  leaning_supportive: "A mixed year that leans in your favour. Go ahead with what matters most, one clear step at a time.",
  mixed: "An even year, with help and difficulty in roughly equal measure. Your own choices can tip the balance: keep what works going, and try new things on a small scale first.",
  leaning_challenging: "A mixed year with a little more against you than for you. Put your effort into a few priorities and leave some slack.",
  challenging: "A demanding year overall. More is working against you than for you, so choose fewer goals, prepare well and build strength for later.",
};

/** `help` is shown when the element is favourable, `watch` when it is not. */
export const TEN_GOD_THEME: Record<TenGod, { theme: string; help: string; watch: string }> = {
  bi_jian: { theme: "Peers, independence and standing on your own feet.", help: "Friends and colleagues can back you. Start something together, or ask for support with a goal of your own.", watch: "Rivalry or stubbornness can drain time and money. Find allies whose strengths differ from yours, and agree terms early." },
  jie_cai: { theme: "Competition, bold moves and shared resources.", help: "Drive and teamwork can open doors. Team up on a goal that is too big for one person, and agree shares at the start.", watch: "Rivals and impulsive spending can cost you. Share credit, turn competitors into partners where you can, and put loans in writing." },
  shi_shen: { theme: "Creativity, enjoyment and steady output.", help: "Your skills come through easily. Make, teach or publish something, and let people see it.", watch: "Comfort can slide into drift. Pick one project you enjoy, set a date and finish it." },
  shang_guan: { theme: "Expression, originality and questioning the rules.", help: "New ideas and a distinct voice are welcome. Pitch, perform or propose the change you have been thinking about.", watch: "Sharp words can strain ties with managers or authorities. Put the criticism to work: bring a better idea, and choose your moment." },
  pian_cai: { theme: "Opportunity, deals and wider networks.", help: "New contacts and openings come more easily. Meet people, follow up, and test one promising idea.", watch: "Fast gains can tempt you to overreach. Choose one or two openings, set a limit and test them small." },
  zheng_cai: { theme: "Earned income, practical matters and commitment.", help: "Steady work pays off. Set a savings or income goal, and build routines that will last beyond this year.", watch: "Money or duties can take up all your energy. Hand over what you can, and do fewer things well." },
  qi_sha: { theme: "Pressure, challenge and decisive action.", help: "Demanding tasks can build authority and respect. Volunteer for one you can prepare for, and see it through.", watch: "Pressure can build up. Choose one hard challenge that matters, prepare well, and protect your rest." },
  zheng_guan: { theme: "Responsibility, status and structure.", help: "Recognition and formal roles come more easily. Put yourself forward for a role, or ask for a review of the one you have.", watch: "Rules and expectations can feel heavy. Agree what is expected of you, keep paperwork in order, and let reliability build trust." },
  pian_yin: { theme: "Insight, specialist study and time alone.", help: "Insight and focus come more easily. Go deep on one specialist subject, and set aside quiet time for it.", watch: "Overthinking or isolation can stall action. Try one idea in practice, and talk it through with someone." },
  zheng_yin: { theme: "Learning, support and protection.", help: "Teachers and supporters are easier to find. Start a course or qualification, or ask someone you respect to mentor you.", watch: "Relying on others or waiting for certainty can slow you down. Use what you already know and take a small first step." },
};

export const SLOT_AREA: Record<Slot, string> = {
  year: "family background and wider circle",
  month: "career and working environment",
  day: "yourself and close partnership",
  hour: "children, projects and later plans",
};

/** Area of each pillar's branch (DOMAIN §3.8). The day branch is the partner's place; the day stem is the self. */
export const PILLAR_AREA: Record<Slot, string> = {
  year: "Ancestors, family background and wider circle",
  month: "Parents, siblings and working life",
  day: "Close partnership and home",
  hour: "Children, projects and later plans",
};

/** The same areas inside a plain sentence. */
export const PLAIN_AREA: Record<Slot, string> = {
  year: "your extended family and wider circle",
  month: "your parents, siblings or work",
  day: "close relationships and home life",
  hour: "children, projects or future plans",
};

export const EFFECT_MARK: Record<Effect, { mark: string; label: string; tone: string }> = {
  1: { mark: "+", label: "Helps: ", tone: "text-[var(--ok-fg)]" },
  0: { mark: "·", label: "Noted: ", tone: "text-ink-soft" },
  [-1]: { mark: "−", label: "Hinders: ", tone: "text-[var(--bad-fg)]" },
};

/** 贪合忘冲 as a note beside a clash. Empty when nothing pairs with either side. */
export function easeNote(easedBy: readonly ClashEase[], unit: "year" | "month"): string {
  if (easedBy.length === 0) return "";
  const name = (e: ClashEase) => (e.by === "luck" ? "the luck pillar" : e.by === "transit_year" ? "the year" : `your ${e.by} pillar`);
  const group = (side: ClashEase["pairsWith"], what: string) => {
    const xs = easedBy.filter((e) => e.pairsWith === side).map(name);
    return xs.length ? [`${xs.length > 2 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : xs.join(" and ")} ${xs.length > 1 ? "pair" : "pairs"} with ${what}`] : [];
  };
  return `This clash may be eased, because ${[...group("transit", `the ${unit}`), ...group("target", "the clashed branch")].join(", and ")}. Schools differ, so this is not counted.`;
}

/** 刑 and 害, which 《滴天髓阐微》 rejects. Softened from the characters given in 《三命通会》 卷二. */
export const DEBATED_COPY: Record<PunishmentKind | "harm", { hanzi: string; english: string; meaning: string }> = {
  ungrateful: { hanzi: "无恩之刑", english: "Ungrateful punishment", meaning: "goodwill may not be returned. Keep expectations clear." },
  bullying: { hanzi: "恃势之刑", english: "Bullying punishment", meaning: "people may lean on their position. Avoid forcing the point." },
  uncivil: { hanzi: "无礼之刑", english: "Uncivil punishment", meaning: "manners can slip. Keep a courteous tone." },
  self: { hanzi: "自刑", english: "Self punishment", meaning: "you may get in your own way. Go easy on yourself." },
  harm: { hanzi: "六害", english: "Harm", meaning: "misunderstandings come more easily. Confirm things directly." },
};

export const TAI_SUI_COPY: Record<TaiSuiRelation, { hanzi: string; english: string; meaning: string }> = {
  zhi: { hanzi: "值太岁", english: "Own year", meaning: "The year repeats your birth-year animal. You may be more visible, with more asked of you. Choose a few priorities and pace yourself. Older advice is to keep a low profile." },
  chong: { hanzi: "冲太岁", english: "Clash", meaning: "The year opposes your birth-year animal. Movement and change are likelier. Start a change you already want, and keep something in reserve." },
  xing: { hanzi: "刑太岁", english: "Punishment", meaning: "Friction with rules or people is likelier. Use it to tidy up agreements, check details and settle small issues early." },
  hai: { hanzi: "害太岁", english: "Harm", meaning: "Misunderstandings come more easily. Speak to people directly, and invest in the relationships you rely on." },
  po: { hanzi: "破太岁", english: "Destruction", meaning: "Small disruptions to plans are likelier. Fix weak spots early, and have a second option ready." },
};

export const SPECIAL_COPY: Record<SpecialEvent["type"], { hanzi: string; english: string; meaning: string }> = {
  fu_yin: { hanzi: "伏吟", english: "Repeated pillar", meaning: "The same pillar returns, so its themes are amplified and old matters can resurface. Finish or update something you left open." },
  fan_yin: { hanzi: "反吟", english: "Full opposition", meaning: "Stem and branch both oppose this pillar, which points to a marked change of direction. Decide early what you want to keep and what you are ready to change." },
  sui_yun_bing_lin: { hanzi: "岁运并临", english: "Year matches luck pillar", meaning: "The decade and year share one pillar, so the influence of both is stronger than usual, for better or worse. Build on what is already going well this decade, and deal early with what is not." },
};

/** Sectors left undisturbed for the year (DOMAIN §6.5). Placement comes from the calendar; the wording is this app's own. VERIFY: V2.14 */
export const YEAR_SECTOR_COPY: Record<YearSectorId, { hanzi: string; english: string; meaning: string }> = {
  five_yellow: { hanzi: "五黄", english: "Five Yellow", meaning: "The flying star traditionally thought most troublesome to disturb." },
  tai_sui: { hanzi: "太岁", english: "Tai Sui", meaning: "The direction of the year's own animal." },
  sui_po: { hanzi: "岁破", english: "Year Breaker", meaning: "Directly opposite Tai Sui." },
  san_sha: { hanzi: "三煞", english: "Three Killings", meaning: "The side opposite the year's three-animal group." },
};

export type StarTone = "helpful" | "mixed" | "care";
export const STAR_TONE: Record<StarTone, { label: string; tone: string }> = {
  helpful: { label: "Helpful", tone: "st-green" },
  mixed: { label: "Depends on use", tone: "border border-hairline text-ink-soft" },
  care: { label: "Take care", tone: "st-amber" },
};

/**
 * Annual stars. Only the placements (紫微 from modern sources only) and, for the twelve-star cycle, which four are favourable (太阳 太阴 龙德 福德)
 * come from the sources in VERIFICATION V2.10. Labels follow the 2024 to 2026 lists of the main modern source there, except 太岁; 八座 follows its two books (bad). The wording is this app's own. VERIFY: V6.3
 */
export const STAR_COPY: Record<YearStar, { hanzi: string; english: string; tone: StarTone; meaning: string; suggestion: string }> = {
  tai_sui: { hanzi: "太岁", english: "Tai Sui", tone: "care", meaning: "The year's ruling star sits on your own animal, so its themes feel closer to home.", suggestion: "Use the attention for a few priorities, pace yourself, and let small quarrels go." },
  tai_yang: { hanzi: "太阳", english: "Sun", tone: "helpful", meaning: "Warmth, visibility and support from others.", suggestion: "Let your work be seen, and ask for introductions." },
  sang_men: { hanzi: "丧门", english: "Mourning Gate", tone: "care", meaning: "Traditionally a star of sadness and farewells. Read here as a theme of care, not a prediction.", suggestion: "Visit or call the people who matter, and plan things that lift your mood." },
  tai_yin: { hanzi: "太阴", english: "Moon", tone: "helpful", meaning: "Quiet support, patience and behind-the-scenes help.", suggestion: "Build slowly, save steadily and listen to trusted advice." },
  guan_fu: { hanzi: "官符", english: "Official Charm", tone: "care", meaning: "Traditionally about rules, paperwork and disputes.", suggestion: "Get your paperwork in order early, read contracts closely, and ask an expert when unsure." },
  si_fu: { hanzi: "死符", english: "Death Charm", tone: "care", meaning: "An old name for energy at its low point. Read here as things slowing down, not a prediction.", suggestion: "Clear space for something new: finish or let go of what has stalled, and trim small expenses." },
  sui_po: { hanzi: "岁破", english: "Year Breaker", tone: "care", meaning: "Your animal sits opposite the year, which points to change and to friction with people in charge. It is also called 大耗, the star of large expenses.", suggestion: "Start a change you already want, in stages, choose your words with bosses and clients, and set a budget before big purchases." },
  long_de: { hanzi: "龙德", english: "Dragon Virtue", tone: "helpful", meaning: "Goodwill and help in smoothing out difficulties.", suggestion: "Reach out to mentors, and return favours." },
  bai_hu: { hanzi: "白虎", english: "White Tiger", tone: "care", meaning: "Traditionally a fierce star of haste and conflict. Read here as strong drive that needs direction, not a prediction.", suggestion: "Put the drive into one demanding goal. Don't rush, take normal safety precautions, and cool off before replying." },
  fu_de: { hanzi: "福德", english: "Fortune Virtue", tone: "helpful", meaning: "Good fortune that comes through kindness and good conduct.", suggestion: "Be generous with time and credit; steady goodwill pays back." },
  diao_ke: { hanzi: "吊客", english: "Condolence Guest", tone: "care", meaning: "Traditionally a star of worry and mourning. Read here as a theme of care, not a prediction.", suggestion: "Talk worries over early with someone you trust, be patient with people close to you, and take normal care when travelling or outdoors." },
  bing_fu: { hanzi: "病符", english: "Illness Charm", tone: "care", meaning: "Last year's ruling star, now fading. Read here as leftover tiredness, not a prediction.", suggestion: "Clear old tasks, then rebuild good habits around rest and routine." },
  hong_luan: { hanzi: "红鸾", english: "Red Phoenix", tone: "helpful", meaning: "Romance, celebrations and new relationships.", suggestion: "Say yes to invitations, or plan something special with a partner." },
  tian_xi: { hanzi: "天喜", english: "Heavenly Joy", tone: "helpful", meaning: "Happy occasions and lighter moods.", suggestion: "Mark good news and bring people together." },
  yi_ma: { hanzi: "驿马", english: "Travelling Horse", tone: "helpful", meaning: "Movement: travel, moving home or a change of role, with room to grow.", suggestion: "Choose your moves on purpose, and leave time to settle." },
  tao_hua: { hanzi: "桃花", english: "Peach Blossom", tone: "care", meaning: "Charm, attention and attraction. Useful if you are single, but it can test an existing relationship.", suggestion: "If you are single, go out and meet people. If you have a partner, keep boundaries clear." },
  jiang_xing: { hanzi: "将星", english: "General Star", tone: "helpful", meaning: "Leadership and authority.", suggestion: "Take the lead where you are ready, and share the credit." },
  hua_gai: { hanzi: "华盖", english: "Canopy Star", tone: "helpful", meaning: "Insight, creativity and study, with a liking for solitude.", suggestion: "Use quiet time for learning or creative work, and stay in touch with friends." },
  gu_chen: { hanzi: "孤辰", english: "Solitary Star", tone: "care", meaning: "A more independent mood; you may feel on your own at times.", suggestion: "Enjoy time alone, but keep regular plans with others." },
  gua_su: { hanzi: "寡宿", english: "Lonesome Star", tone: "care", meaning: "A quieter, more private mood.", suggestion: "Say what you need instead of withdrawing." },
  sui_he: { hanzi: "岁合", english: "Year Harmony", tone: "helpful", meaning: "Your animal pairs with the year's animal, which points to cooperation and goodwill.", suggestion: "Work with partners, and settle agreements you have been discussing." },
  tian_de: { hanzi: "天德", english: "Heavenly Virtue", tone: "helpful", meaning: "Protection and kindness that soften difficulties.", suggestion: "Act fairly, and accept help when it is offered." },
  yue_de: { hanzi: "月德", english: "Monthly Virtue", tone: "helpful", meaning: "Gentle support that eases everyday problems.", suggestion: "Mend a strained relationship, and thank the people who steady you." },
  zi_wei: { hanzi: "紫微", english: "Purple Star", tone: "helpful", meaning: "Support from people in senior positions, and a steadier standing.", suggestion: "Ask someone experienced for advice, and take on a responsibility you are ready for." },
  jie_sha: { hanzi: "劫煞", english: "Robbery Sha", tone: "care", meaning: "Traditionally a star of loss and theft. Read here as a reminder to protect what you have, not a prediction.", suggestion: "Check your security and passwords, and be careful with loans and guarantees." },
  zai_sha: { hanzi: "灾煞", english: "Calamity Sha", tone: "care", meaning: "Traditionally a star of sudden trouble and loss. Read here as a reminder to prepare, not a prediction.", suggestion: "Keep insurance and backups up to date, and check offers and investments carefully before you commit." },
  sui_sha: { hanzi: "岁煞", english: "Year Sha", tone: "care", meaning: "Traditionally a star of obstacles, read by some as a drain on money. Read here as a reason to go steadily, not a prediction.", suggestion: "Allow extra time, keep a reserve, and put money into skills before risky plans." },
  tian_ku: { hanzi: "天哭", english: "Heavenly Weeping", tone: "care", meaning: "Traditionally a star of tears. Read here as feelings closer to the surface, not a prediction.", suggestion: "Talk to someone you trust when you feel low, and make time for what cheers you." },
  wu_gui: { hanzi: "五鬼", english: "Five Ghosts", tone: "care", meaning: "Traditionally a star of gossip and people who do not mean well. Read here as a reminder to choose your company, not a prediction.", suggestion: "Share plans with people you trust, keep agreements in writing, and let good work answer gossip." },
  ba_zuo: { hanzi: "八座", english: "Eight Seats", tone: "care", meaning: "A respected place among others, with a risk of speaking too bluntly.", suggestion: "Build on what is already stable, and put blunt opinions kindly." },
  lu_xun: { hanzi: "禄勋", english: "Merit and Reward", tone: "helpful", meaning: "Traditionally about position and pay: effort that gets recognised.", suggestion: "Keep a record of results, and raise pay or role when you have them to show." },
  wen_chang: { hanzi: "文昌", english: "Literary Star", tone: "helpful", meaning: "Study, writing and clear thinking.", suggestion: "Take a course or exam, or start the piece of writing you have put off." },
  tian_chu: { hanzi: "天厨", english: "Heavenly Kitchen", tone: "helpful", meaning: "Good food, hospitality and comfort.", suggestion: "Meet people over a meal, and enjoy it in moderation." },
  tang_fu: { hanzi: "唐符", english: "Tang Charm", tone: "helpful", meaning: "Traditionally a token of authority: people take your lead more readily.", suggestion: "Take charge where you are responsible, and be fair about it." },
  guo_yin: { hanzi: "国印", english: "Seal of State", tone: "helpful", meaning: "Traditionally the official seal: trust, responsibility and formal approval.", suggestion: "Put yourself forward for a formal role, and handle documents with care." },
  fei_ren: { hanzi: "飞刃", english: "Flying Blade", tone: "care", meaning: "Traditionally a star of cuts and accidents. Read here as a reminder to slow down, not a prediction.", suggestion: "Take normal care with sharp tools and on the road, and don't rush practical jobs." },
};

/**
 * Personal stars (DOMAIN §3.7), read by the year or month whose branch the natal chart gives the star. Placements and the
 * 贵人 and 驿马 readings are sourced (VERIFICATION V2.11); the 驿马 and 桃花 labels match the annual stars above. The wording is this app's own. VERIFY: V6.3
 */
export const PERSONAL_STAR_COPY: Record<PersonalStar, { hanzi: string; english: string; tone: StarTone; meaning: string; suggestion: string }> = {
  gui_ren: { hanzi: "贵人", english: "Nobleman", tone: "helpful", meaning: "Helpful people and timely support are easier to find.", suggestion: "Ask for advice, introductions or backing." },
  yi_ma: { hanzi: "驿马", english: "Travelling Horse", tone: "helpful", meaning: "Movement: travel, moving home or a change of role, with room to grow.", suggestion: "Plan the moves you want, and leave time to settle." },
  tao_hua: { hanzi: "桃花", english: "Peach Blossom", tone: "care", meaning: "Charm, attention and attraction. Useful if you are single, but it can test an existing relationship.", suggestion: "If you are single, go out and meet people. If you have a partner, keep boundaries clear." },
  kong_wang: { hanzi: "空亡", english: "Void", tone: "mixed", meaning: "Traditionally an empty place, where both helpful and difficult influences carry less weight.", suggestion: "Confirm promises in writing, and use the time to plan, rest or clear up." },
};

/** A month in one plain word for Advisor's timeline, by outlook or lean. */
export const MONTH_PLAIN: Record<Outlook | "leaning_supportive" | "leaning_challenging", { label: string; tone: string }> = {
  supportive: { label: "Easier", tone: "st-green" },
  leaning_supportive: { label: "Leans easier", tone: "st-amber" },
  mixed: { label: "Even", tone: "st-amber" },
  leaning_challenging: { label: "Leans slower", tone: "st-amber" },
  challenging: { label: "Slower", tone: "st-red" },
};

/** Personal stars by what they mean, for readers who do not know their names. */
export const PERSONAL_STAR_PLAIN: Record<PersonalStar, string> = {
  gui_ren: "Helpful people", yi_ma: "Movement", tao_hua: "Charm and attention", kong_wang: "Influences carry less weight",
};
