/**
 * Text for the general reading by birth-year animal (Zodiac tab, DOMAIN §3.12). The app's own wording. Which star speaks to which
 * topic follows the main modern source where it names one; VERIFICATION V6.15 lists the rest. Health and gender points follow the
 * rule in `annualForecastCopy.ts`. Nothing predicts an event.
 */
import type { YearCycleStar, YearStar } from "@/engine/annualStars";

export const ZODIAC_TOPICS = ["money", "health", "career", "love"] as const;
export type ZodiacTopic = (typeof ZODIAC_TOPICS)[number];

export const ZODIAC_TOPIC_INFO: Record<ZodiacTopic, { hanzi: string; english: string }> = {
  money: { hanzi: "财运", english: "Money" },
  health: { hanzi: "健康", english: "Health" },
  career: { hanzi: "事业", english: "Career" },
  love: { hanzi: "感情", english: "Love" },
};

export type ZodiacBand = "great" | "good" | "even";
export const ZODIAC_BAND: Record<ZodiacBand, { hanzi: string; english: string; tone: string }> = {
  great: { hanzi: "大吉", english: "Very good", tone: "st-green" },
  good: { hanzi: "吉", english: "Good", tone: "st-green" },
  even: { hanzi: "平", english: "Even", tone: "border border-hairline text-ink" },
};

export type TopicStatus = "helpful" | "care" | "mixed" | "none";
export const TOPIC_STATUS: Record<TopicStatus, { label: string; tone: string }> = {
  helpful: { label: "Helpful", tone: "st-green" },
  care: { label: "Take care", tone: "st-amber" },
  mixed: { label: "Mixed", tone: "border border-hairline text-ink" },
  none: { label: "No star", tone: "border border-hairline text-ink-soft" },
};
export const NO_TOPIC_STAR = "No star speaks to this directly this year. Keep up what already works.";

/** The year in a sentence, and one thing to do, by main star. */
export const ZODIAC_YEAR: Record<YearCycleStar, { headline: string; advice: string }> = {
  tai_sui: { headline: "Your own animal's year, with more eyes on you.", advice: "Show your best work, and keep your pace steady." },
  tai_yang: { headline: "A warm year, with helpful people around you.", advice: "Go out often and meet people face to face." },
  sang_men: { headline: "A quieter year that asks you to look after your mood.", advice: "Keep regular hours, and stay close to cheerful people." },
  tai_yin: { headline: "A year of quiet support, often from women.", advice: "Ask someone you trust for advice, and decide without waiting too long." },
  guan_fu: { headline: "A year to stay clear of gossip and keep your paperwork in order.", advice: "Put agreements in writing, and let good work speak for you." },
  si_fu: { headline: "A slower year, good for clearing out what no longer works.", advice: "Be patient when plans stall, and adjust your direction." },
  sui_po: { headline: "A year of change, with more friction than usual.", advice: "Choose your words with people in charge, and plan big spending." },
  long_de: { headline: "A strong year, with capable people behind you.", advice: "Act on your plans, but don't get greedy or overwork." },
  bai_hu: { headline: "A year to rely on yourself and put safety first.", advice: "Plan early, don't rush, and keep a cool head." },
  fu_de: { headline: "A year when kindness and a good name pay back.", advice: "Set a clear goal early, and help others along the way." },
  diao_ke: { headline: "A year to slow down and look after your family.", advice: "Take care when you travel, and make big decisions slowly." },
  bing_fu: { headline: "A year to look after your health while you build your skills.", advice: "Rest before you are tired, and stay open to new surroundings." },
};

type TopicEntry = readonly [star: YearStar, advice: string];
/** The stars that speak to each topic, strongest first: the first helpful and the first care star on an animal give its advice. */
export const ZODIAC_TOPIC_STARS: Record<ZodiacTopic, readonly TopicEntry[]> = {
  money: [
    ["jin_kui", "A good year to grow your income. Learn to manage money and people better."],
    ["long_de", "Business and income can do well, with help from capable people."],
    ["lu_xun", "Good results can bring better pay. Keep a record of them."],
    ["tian_yi", "Go out and meet people. A helpful contact may open a way to earn."],
    ["tai_yin", "Women, as clients or partners, may help your income."],
    ["fu_de", "Steady income suits you better than quick gains. Keep to a savings plan."],
    ["sui_po", "Larger expenses are likelier. Avoid big or risky investments, and plan what you spend."],
    ["huang_fan", "Larger spending is likelier. Choose where it goes, such as a course or something useful."],
    ["zai_sha", "Be extra careful with investments, and check the background before you commit."],
    ["sui_sha", "Unplanned spending is likelier. Put money into skills, or a meal with people who matter."],
    ["jie_sha", "Protect what you have. Be careful with loans, guarantees and friends who urge you to invest."],
    ["bao_bai", "Don't get greedy when things go well. Know what you are investing in."],
    ["yue_sha", "Money can slip away. Be cautious, and avoid rash investments."],
    ["tian_kong", "Don't invest just because you have cash in hand. Look into it properly first."],
    ["xue_ren", "Income may go up and down. Keep a reserve, and avoid casual investments."],
    ["jian_feng", "Spend and invest conservatively, and avoid high risks."],
    ["si_fu", "Small losses add up. Trim what you don't need, and spend on people and skills that matter."],
    ["yang_ren", "Don't make money decisions in a hurry or a temper."],
    ["juan_she", "Small, unplanned costs are likelier. Leave room for them in your budget."],
  ],
  health: [
    ["tian_chu", "Good meals with friends and family are a fine way to unwind."],
    ["tian_jie", "Problems are easier to settle when you deal with them early and calmly."],
    ["di_jie", "Troubles tend to ease. Keep good habits going."],
    ["bai_hu", "Put road safety first: never drive after drinking or when tired. Keep up with check-ups."],
    ["bing_fu", "Have a routine check-up, keep regular hours, and keep your home clean and airy."],
    ["fei_ren", "Take extra care in risky sports and with sharp tools, and follow the instructor's advice."],
    ["jian_feng", "Avoid activities where you could get hurt, and keep regular meals, sleep and check-ups."],
    ["san_xing", "Travel safely, avoid extreme activities, and have a routine check-up."],
    ["xue_ren", "Avoid high-risk activities, and have a routine check-up."],
    ["zai_sha", "Sleep well, exercise, and have regular check-ups. Put safety first in risky work."],
    ["jie_sha", "Cut down on risky activities, and make time for a check-up."],
    ["diao_ke", "Eat safely, avoid late-night driving, and go for a check-up with your family."],
    ["di_ci", "Look after old complaints, and arrange a yearly check-up for the family."],
    ["da_sha", "Take care with machines, sharp tools and driving, and don't ignore small complaints."],
    ["zhi_bei", "Pay attention to hygiene, above all in crowded public places."],
    ["juan_she", "Stress and poor eating can wear you down. Keep regular meals and exercise."],
    ["bao_bai", "A busy year can crowd out rest. Look after yourself however full your diary is."],
    ["sang_men", "Look after your mood with regular hours, calm activities and time in nature."],
    ["tian_xiong", "Release stress regularly with exercise, meditation or a short trip."],
    ["tian_ku", "Feelings are closer to the surface. Move, rest, and talk to someone you trust."],
    ["tian_kong", "Make time to relax, so that tension from life and work doesn't build up."],
    ["guan_suo", "Overthinking is tiring. Keep regular hours, and give yourself proper breaks."],
    ["pi_tou", "Small chores can wear you out. Pay for a little help, or hand some over."],
    ["pan_an", "Old worries can tire you. Settle what you can, and keep regular hours."],
  ],
  career: [
    ["zi_wei", "A strong year for work, with support from senior people. Take a course or a bigger role."],
    ["jiang_xing", "A promotion or a chance to lead is likelier. Build your leadership skills."],
    ["tang_fu", "People take your lead more readily. Build your company's name, or your own."],
    ["guo_yin", "Helpful people bring new ideas for your career, even if there are obstacles."],
    ["lu_xun", "More chances to show what you can do. Stay positive, and work towards a clear goal."],
    ["tian_yi", "People of high standing may help you move up. Seek out a mentor."],
    ["sui_he", "A good year to plan ahead at work and widen your contacts."],
    ["tai_yang", "Meet clients and colleagues in person. Someone may back you."],
    ["san_tai", "Use your talents and new ideas. Step-by-step progress is likely to be noticed."],
    ["yi_ma", "Movement suits you: a new role, a new place or a wider market."],
    ["wen_chang", "Study, writing and exams go well. Learn something your work can use."],
    ["hua_gai", "Try a fresh, creative idea, and start building your own name."],
    ["fu_de", "Your good name can grow. Set a target, and ask for guidance."],
    ["tai_yin", "Women at work may guide or support you."],
    ["yu_tang", "Many people are willing to help, above all if you help first."],
    ["tian_de", "Support is there when you act fairly. Accept it."],
    ["yue_de", "Helpful people ease the way. Move your plans forward step by step."],
    ["tai_sui", "Bosses and key clients are watching, so let them see your best work."],
    ["sui_po", "Choose your words with bosses and clients. Listen more, and stay calm."],
    ["guan_fu", "Keep paperwork in order, read contracts closely, and stay out of office quarrels."],
    ["wang_shen", "Follow the rules closely, and deal with any dispute at once."],
    ["wu_gui", "Gossip is likelier. Share plans only with people you trust."],
    ["zhi_bei", "Be careful what you say at work, and don't take criticism to heart."],
    ["da_sha", "Watch your words at work, and have a second plan."],
    ["po_sui", "Unexpected obstacles are likelier. Prepare well, and stay flexible."],
    ["mo_yue", "New places or new work may feel strange at first. Use them to build your skills."],
    ["si_fu", "Plans may stall. Slow down, adjust and start again."],
    ["sui_sha", "Progress may take longer, so allow extra time."],
    ["guan_suo", "Don't put off decisions. They do not have to be perfect."],
    ["pan_an", "Finish what you left undone, and be open to a move that helps you grow."],
    ["ba_zuo", "You have people's respect. Put blunt opinions kindly."],
    ["pi_tou", "Small tasks can take over. Protect time for the work that counts."],
    ["xue_ren", "Go ahead with small plans, and wait for a better time for big changes."],
  ],
  love: [
    ["hong_luan", "Romance and new relationships are likelier. If you are single, go out and join in; if not, plan something special."],
    ["tian_xi", "Happy occasions bring people together. Say yes to invitations."],
    ["san_tai", "Join more activities and widen your circle. If you are single, you may meet someone."],
    ["tai_yang", "Your warmth draws people in, so make time for the people you love."],
    ["sui_he", "Cooperation comes easily. Plan something together."],
    ["yue_de", "A good time to mend a strained relationship and show that you care."],
    ["tao_hua", "You attract more attention. Enjoy it if you are single, and keep boundaries clear if you are not."],
    ["gu_chen", "You may seem distant. Speak warmly, smile, and make the first move."],
    ["gua_su", "A lonelier mood is likelier. Spend time with friends, and join a class or social event."],
    ["sang_men", "When feelings run high, wait until you are both calm. Say thank you and give praise often."],
    ["tian_ku", "Feelings run close to the surface. Be understanding, and keep small things small."],
    ["tian_xiong", "Moods can swing. Speak gently, and don't let a bad day hurt a relationship."],
    ["yang_ren", "A quick temper can lead to quarrels. Calm down before you reply."],
    ["tai_sui", "Your partner's close friends have influence. Be friendly and generous with them."],
    ["sui_po", "Don't react in the heat of the moment. A little patience prevents a quarrel."],
    ["yue_sha", "Be tactful and considerate with the women in your life."],
    ["po_sui", "Don't go round in circles. Talk things through calmly."],
    ["juan_she", "Don't let gossip come between you. Ask each other directly."],
  ],
};
