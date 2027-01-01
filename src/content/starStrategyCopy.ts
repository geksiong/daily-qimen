/**
 * What a star is about, and how to use or handle it, for the annual forecast's topics (UI_UX §3.3). The ideas follow Joey Yap's 2024
 * animal-sign forecasts, in this app's own words; placements and helpful / take care labels do not (DOMAIN §3.6, `STAR_COPY`).
 * `areas` holds only what that source ties to a pillar; the rest comes from `starAreaCopy.ts`. Stars it does not cover show
 * their `STAR_COPY` meaning and the area advice. Text follows the rules in `annualForecastCopy.ts`. VERIFY: V6.16
 */
import type { YearStar } from "@/engine/annualStars";
import type { Slot } from "@/engine/baziEngine";
import { STAR_COPY } from "./annualForecastCopy";
import { starAdvice } from "./starAreaCopy";

interface StarStrategy { meaning: string; strategy: string; areas?: Partial<Record<Slot, string>> }

export const STAR_STRATEGY: Partial<Record<YearStar, StarStrategy>> = {
  // The twelve main stars
  tai_sui: {
    meaning: "A year of leadership and responsibility, with more eyes on you. It is not bad luck in itself: trouble comes more from avoiding a role that is yours to take. Its companion star, Duke's Arrival, makes the attention itself valuable.",
    strategy: "Step into the responsibility you are ready for, and be deliberate in what you say and do. Use the attention to show work you are proud of.",
    areas: { day: "A partner may seem bossier than usual. Take a relaxed attitude, and don't turn it into a contest." },
  },
  tai_yang: {
    meaning: "One of the strongest helper stars: warmth, energy and generosity. Help comes to people who give it.",
    strategy: "Be the one who gives and mentors. Offer something people really need, keep improving your skills, and let your work be seen.",
    areas: {
      year: "Stay open-minded and go out to meet people. You may find a good teacher, leader or lasting friend.",
      month: "Step up where you can add real value to your team, company or field.",
    },
  },
  sang_men: {
    meaning: "The feeling of a dead end, where little seems possible. It tests your mood and patience more than your ability.",
    strategy: "Don't dwell on it. Choose one problem you can change, take the next right step, and lean on people who support you.",
  },
  tai_yin: {
    meaning: "A star of ideas that earn, by solving real problems for other people.",
    strategy: "Ask what problem you could solve, and for whom. When you ask a mentor, bring clear questions about starting, running or hiring, not a general plea for help.",
    areas: { day: "Attention turns to family and home. Make a point of seeing things from your partner's side." },
  },
  si_fu: {
    meaning: "Tiredness from pushing too hard, and money that goes out. Spending is a problem mainly when it is careless.",
    strategy: "Plan recovery as carefully as effort. Before you spend, decide whether it is an investment in something or only a habit.",
  },
  sui_po: {
    meaning: "Changes you did not plan or start. Money tends to leak when there is no plan or emergency fund.",
    strategy: "Choose the changes you want before they choose you. Divide your income in advance: for example, about half for living costs, with set shares for emergencies, savings, learning and fun. Do your own homework instead of following the crowd.",
    areas: {
      year: "Some people may take offence easily. Be considerate, but don't let that stop you. Decide in advance how much time and money you can give when others ask.",
      month: "Your role or authority may change. Be honest about which tasks, or even which role, no longer suit you, and build the skills for the next one.",
      day: "You may question old family habits, or what you want from a relationship. Raise a conflict early, so that it can be settled.",
      hour: "Guard against overspending on ideas nobody has checked. Ask a qualified professional, not only friends.",
    },
  },
  long_de: {
    meaning: "The ability to solve problems and bridge gaps. It usually comes with Purple Star.",
    strategy: "Look for problems worth solving, for yourself or for others. The value you add is what brings income and standing.",
    areas: { year: "People may look to you to sort things out. Step in early, instead of waiting for someone else to do it." },
  },
  bai_hu: {
    meaning: "Strong, restless energy, like a general going into battle. It can help you get things done, but it causes bumps when it has nowhere to go.",
    strategy: "Put the energy into demanding, useful work, such as a result to deliver or a project to fix. Slow down for anything physical.",
    areas: { hour: "Openings may come out of other people's problems or a market dip, and pass quickly. Do your research and set your limits beforehand, so that you are ready without having to rush." },
  },
  fu_de: {
    meaning: "Happiness that comes from clearing up small, long-running problems at their root.",
    strategy: "List the small things that keep coming back, and fix their cause one at a time. No dramatic move is needed.",
  },
  diao_ke: {
    meaning: "Regret, and things left unsaid or not let go. Its companion star, Sky Dog, points to old emotional hurts.",
    strategy: "Thank people while you can. Be the first to clear up an old misunderstanding instead of sweeping it under the carpet, and forgive yourself too.",
    areas: { day: "Closeness may take more effort. Talk openly about hidden hurts or old misunderstandings, so that you can move on without regrets." },
  },
  bing_fu: {
    meaning: "Energy left over from your own animal's year, which has just ended. You may feel less lively than usual.",
    strategy: "Keep moving: regular exercise, a wellness routine, and attention to emotional strain. Look after yourself in flu season, and get symptoms that don't go away checked.",
    areas: { day: "A good year to start an exercise routine together, improve what you eat, and book routine check-ups early." },
  },

  // Helpful stars
  tian_xi: {
    meaning: "A star of relationships and being liked. It supports long friendships, love, and joy in the family.",
    strategy: "Lift the mood wherever you go. Character, kindness and good communication attract more than looks do.",
  },
  yi_ma: {
    meaning: "Change and movement. It works best when you drive the change yourself. It need not mean moving abroad: a new field, market or role counts too.",
    strategy: "Pair movement with a plan. Decide which change you want and why, then take the first step.",
    areas: {
      year: "Your field or circle may be shifting. Say yes to exploring new openings, even when things feel unsettled. Start with a small trial that you can step back from.",
      month: "Expect travel, a new role or a chance in another field. The first step can feel scary, so prepare well and then take it.",
      hour: "If you are selling property or assets, decide your price and limits in advance, and don't hold out from greed.",
    },
  },
  jiang_xing: {
    meaning: "The general who leads others to win. It often comes with Golden Chest: lead first, and the reward follows.",
    strategy: "Say clearly where you want to go, so that the right people join you. Don't fight every battle alone.",
  },
  sui_he: {
    meaning: "One of the best pairings for working with others. It opens doors, but trust is what keeps them open.",
    strategy: "Show that you can be trusted, through your actions, record and credit. Then propose the partnership.",
    areas: { month: "Good for joint work, dealing with authorities and raising funds. You still need a sound project to show them." },
  },
  tian_de: {
    meaning: "Blessings that often look like a change of direction. A closed door may be pointing you somewhere better.",
    strategy: "When you meet a roadblock, ask where else it could lead before you decide that luck is against you.",
  },
  zi_wei: {
    meaning: "The Emperor: leadership, respect and authority. A good emperor serves people and solves problems; a bad one enjoys the perks.",
    strategy: "Use your standing to improve something that matters, break an unhelpful pattern, and build real skill behind the title.",
    areas: {
      month: "Step into a respected role. People may ask you to solve problems, and doing it well earns their respect.",
      day: "A partner may act like the emperor this year, so avoid arguing and be accommodating. If you are single, lead your own life well first.",
      hour: "You may find it easier to reach outside resources, such as funds, time or information. Prepare a project that deserves them.",
    },
  },
  lu_xun: {
    meaning: "Effort and planning that can grow into something much larger over time.",
    strategy: "Think five or ten years ahead, not only about the next small raise. The star does not replace the work.",
  },
  wen_chang: {
    meaning: "Turning knowledge into something useful. Skills come more easily with a little effort, and that includes the skills of being a good partner.",
    strategy: "Put learning time in your calendar, and choose a skill you can use in work, money or relationships, not only for an exam.",
    areas: { hour: "Learn a practical skill, or study how a market works before you put money in." },
  },
  tian_chu: {
    meaning: "Good food and the quality of life you have worked for.",
    strategy: "Enjoy what you have earned without guilt, and share it with people you love.",
    areas: { day: "Treat yourself and the people at home to something you have worked hard for, within your means." },
  },
  tang_fu: {
    meaning: "Good advisers. Nobody is strong in everything.",
    strategy: "Name the area where you are weakest, such as legal, financial or medical matters, and find a reliable professional for it.",
  },
  guo_yin: {
    meaning: "Power and authority through an important new role.",
    strategy: "Direct the change yourself. Learn to read the numbers and turn them into a plan, and build the skills that a higher role needs.",
    areas: { month: "You may take on a different role, or authority over other people's work. Be fair, and be honest about what the team needs." },
  },
  san_tai: {
    meaning: "Moving up a level, in position, work, home or assets, when you take on more responsibility.",
    strategy: "Upgrade for your own sake, not to impress anyone. A higher level also lifts you above people who talk.",
    areas: {
      month: "Look for a stepping stone: a new position, a joint project, or work with another department.",
      hour: "Plan what you want to own or build next, instead of waiting until the money arrives.",
    },
  },
  tian_jie: {
    meaning: "Relief from small, long-running problems in health, work or relationships, once you stop ignoring them.",
    strategy: "Name one chronic problem, step back to see what skill or person is missing, and take the next right step. Set a boundary if talking has not worked. If a long-running health problem isn't improving, go back to your doctor, ask about other options, or get a second opinion. Don't change your medication on your own.",
    areas: {
      year: "Fresh answers may come from new people. Step outside your usual circle.",
      month: "Clear a bottleneck: simplify how the work is done, hand over routine tasks, or bring in the right person.",
      day: "Face a recurring issue directly. Say exactly what bothers you, and ask what you could change yourself.",
      hour: "Look at older projects, ideas or assets. Ask who could use them now, and whether it is time to let one go.",
    },
  },
  di_jie: {
    meaning: "Help with property and other assets, mostly for people already active in them.",
    strategy: "If you are thinking of buying, selling or renting, do the research first. The star adds little without it.",
  },
  jin_kui: {
    meaning: "A chest of gold as a reward for winning a campaign. It is not passive wealth.",
    strategy: "Choose a campaign worth winning, plan it, and lead it to the end.",
  },
  tian_yi: {
    meaning: "A mentor or helpful person, often someone already near you. Help comes to those who take the first step.",
    strategy: "Approach people with an open mind, show willingness, and add value before you ask. Old hurts can make you suspicious of help that is real.",
    areas: {
      year: "Mentors and supporters are likelier in your circle. Stay humble and ready to learn. If you are single, love may start as friendship.",
      hour: "Look actively for a skilled adviser on money or assets.",
    },
  },
  yu_tang: {
    meaning: "Gold and jade filling the house: what you already have grows in value, such as skills, knowledge, a business or a team.",
    strategy: "Build on what you own before you look for something new. Turn lessons from past struggles into something that helps others.",
    areas: {
      month: "People who have already reached what you want may be in your own workplace or field. Get to know them, and learn from them.",
      day: "Attention turns to home. Put effort into a supportive household, with habits and rules you agree on together.",
      hour: "What you have already built, such as savings, know-how or creative work, can grow in value. Look after it.",
    },
  },

  jin_yu: {
    meaning: "A carriage filled with gold: valuable opportunities. Wealth here also means better relationships and more enjoyable times.",
    strategy: "Opportunities rarely drop out of thin air. Get your skills and plans ready, and step forward when one fits.",
  },
  yue_kong: {
    meaning: "Big problems become small, and small ones fade. It eases large changes such as moving home, changing country or switching jobs.",
    strategy: "Use the year for a change you have already thought through, and bring up a long-standing dispute yourself. If you have been putting off a check-up or a treatment your doctor has already recommended, this is a good year to arrange it.",
  },
  tai_ji: {
    meaning: "Stronger intuition, deeper insight and more influence, above all in subjects such as feng shui, astrology and the Yi Jing.",
    strategy: "Pick one subject and study it properly, perhaps towards a qualification, and share what you learn.",
  },

  // Stars to handle with care
  liu_xia: {
    meaning: "Past relationships or old issues may come back into your life. It need not turn out badly.",
    strategy: "Be kind, take responsibility for your part, and keep the conversation calm and mature.",
  },
  tao_hua: {
    meaning: "Appeal and good first impressions. It helps with more than romance: selling, promoting and persuading also benefit. Lasting love still depends on what you bring to it.",
    strategy: "Use the charm to communicate and connect, and be responsible about romantic choices.",
    areas: {
      year: "Connect with people in your network and field, and be clear about what you mean as a friend.",
      hour: "Enjoy the interest your projects attract, and take extra care over casual romance.",
    },
  },
  jie_sha: {
    meaning: "Living from one payday to the next, and waiting for others to help.",
    strategy: "Replace waiting with a plan. Set one money goal, do one thing towards it each month, and protect what you already have.",
  },
  zai_sha: {
    meaning: "Feeling trapped in a situation you did not choose.",
    strategy: "Separate what you can change from what you cannot, then act on the first. Ask for support early.",
  },
  tian_ku: {
    meaning: "Crying over what cannot be changed, or words that were never said.",
    strategy: "Practise gratitude, and say thank you early to people who have helped you. Let yourself grieve, then let go.",
  },
  wu_gui: {
    meaning: "An overactive imagination that turns into suspicion, doubt or fear. Guided well, the same imagination becomes insight and faith.",
    strategy: "When a worrying story starts in your head, check the facts. Then turn your attention to a plan, a new experience or a spiritual practice.",
    areas: { day: "Suspicion can hurt a close relationship. Don't feed the worst case in your mind. Ask calmly, and put your energy into new things together." },
  },
  ba_zuo: {
    meaning: "Attention and recognition, which can help you or backfire.",
    strategy: "Decide what you want to be known for, and who needs to see it, before you put yourself forward.",
    areas: { hour: "When you present an idea or project, work out who really needs it first, and speak to them rather than to everyone." },
  },
  jian_feng: {
    meaning: "Bumps and injuries that come from moving without paying attention.",
    strategy: "Slow down, and notice what your body is doing, above all with tools, on stairs and on the road.",
  },
  san_xing: {
    meaning: "Spoiling a good thing yourself, through unconscious habits, careless words or stepping back when it is your turn to lead.",
    strategy: "Notice the habit that keeps causing trouble, and pause before you repeat it. Awareness does more than worry.",
  },
  tian_kong: {
    meaning: "Big plans that go nowhere, and then blame or regret over what was left undone.",
    strategy: "Turn one plan into a date and a first step. Finish it before you start another, and don't blame yourself or others.",
  },
  di_ci: {
    meaning: "Frustration and emotional strain when there seems to be little you can do.",
    strategy: "Accept support, look after yourself and your family, and work on the one part you can influence.",
  },
  bao_bai: {
    meaning: "Gains that came from luck can go as quickly as they came. It comes with Purple Star, as a warning against enjoying power without skill.",
    strategy: "Build skill behind every success. Treat a windfall as a chance to learn and save.",
    areas: { year: "Don't leave a mess for others to fix. Deal with problems in your circle before they grow." },
  },
  juan_she: {
    meaning: "Gossip, and also kind friends and family who would rather you stayed the same.",
    strategy: "Know the difference between friends who comfort you and mentors who push you to grow. You need both, for different things.",
  },
  mo_yue: {
    meaning: "Pushing past your old limits. You may hear \"no\" more often, and progress comes from persistence, not easy help.",
    strategy: "Set a clear goal, and let doubters motivate you instead of arguing with them.",
    areas: {
      month: "A breakthrough is possible, though critics can make the road harder. Stay focused and keep your temper.",
      hour: "A project or investment may need patience through ups and downs. Decide early what result you want and when you would stop, and use only money you can leave alone.",
    },
  },
  xue_ren: {
    meaning: "Emotional ups and downs, and sudden demands, sometimes from other people's problems.",
    strategy: "Steady yourself before you respond, and decide how much of someone else's problem is yours to carry.",
  },
  pi_tou: {
    meaning: "An old warning to stay away from illness. Today it is about keeping up your resistance while you are busy.",
    strategy: "Protect your sleep, meals and exercise, so that you have the strength for what matters.",
  },
  da_sha: {
    meaning: "Sudden demands on your health or time, and duties that come from other people's problems.",
    strategy: "Leave room in your plans, keep up routine check-ups, and agree what you will and will not take on.",
  },
  yue_sha: {
    meaning: "Offending people without meaning to.",
    strategy: "Be considerate, but don't spend the year walking on eggshells. Work on yourself, and the friction fades with time.",
  },
  pan_an: {
    meaning: "Causing offence or stirring up conflict, traditionally with women above all.",
    strategy: "Listen actively, respect boundaries and stay out of drama. Keep your mind on your main goal and your mentors.",
  },
  zhi_bei: {
    meaning: "Talk behind your back, often from envy. It hurts only as much as you let it.",
    strategy: "Treat it as noise. Keep your eyes on the larger purpose, and don't answer in kind.",
    areas: {
      year: "Expect some envy. Instead of answering it, spend more time with people who aim higher.",
      month: "Some colleagues may resist what you are building. Let go of old ways, and stay steady.",
    },
  },
  yang_ren: {
    meaning: "Fierce energy and a quick temper. Well directed, it is drive.",
    strategy: "Put the force into your work or a goal, not into arguments with friends and family.",
    areas: { month: "Channel the energy into your career, and keep your temper, so that you don't make needless enemies." },
  },
};

/** The star's core meaning, and how to activate or handle it. Without an entry there is no general strategy, because the area advice already says much the same. */
export const starStrategy = (star: YearStar): { meaning: string; strategy: string | null } => STAR_STRATEGY[star] ?? { meaning: STAR_COPY[star].meaning, strategy: null };
/** What to do about a star in one area of life: the strategy source's own pillar advice where it gives any. */
export const areaStrategy = (star: YearStar, area: Slot): string => STAR_STRATEGY[star]?.areas?.[area] ?? starAdvice(star, area);
