/**
 * Annual stars by the area of life their animal stands for (DOMAIN §3.8). The plain cards show the themes, because a name such as
 * "Death Charm" alarms without its explanation. Each theme completes "Stars that help: …" or "Take care with: …", following the
 * star's tone in `STAR_COPY`. The app's own wording: nothing predicts an
 * event, and the theme never assumes a partner. Health and gender points follow the rule in `annualForecastCopy.ts`. VERIFY: V6.4
 */
import { YEAR_CYCLE_STARS, type YearCycleStar, type YearStar } from "@/engine/annualStars";
import type { Slot } from "@/engine/baziEngine";

/** The twelve main stars: one theme for every area, then what to do in each. VERIFICATION V6.11 says what the main modern source supports. */
const MAIN_STARS: Record<YearCycleStar, { theme: string } & Record<Slot, string>> = {
  tai_sui: {
    theme: "close attention and pressure",
    year: "Influential people may notice you this year. Show them your best, and keep calm under pressure.",
    month: "Your boss or key clients may watch your work closely. Produce good results, so that the attention helps you.",
    day: "Keep pressure from spilling over at home. Be friendly with the friends your partner listens to.",
    hour: "Don't make hasty decisions for children, juniors or projects. Settle yourself first, and keep rested.",
  },
  tai_yang: {
    theme: "helpful people, often men",
    year: "Go out and see friends often. A man in your circle may give you a useful idea or an introduction.",
    month: "Meet clients and colleagues in person. A male boss, colleague or mentor may open a door for you.",
    day: "A warm year for love and family. Be open about your feelings, and enjoy time together.",
    hour: "A good year for children, and for projects backed by an experienced man. Ask for his advice.",
  },
  sang_men: {
    theme: "low moods and negative thoughts",
    year: "Spend time with cheerful people, and get out into nature when your mood dips.",
    month: "Keep regular hours, and take a short break to clear your head before a hard day's work.",
    day: "When feelings run high, wait until you are both calm before you go on talking. Say thank you and give praise often.",
    hour: "Don't let a low mood decide for you. Rest first, then return to children, juniors or projects.",
  },
  tai_yin: {
    theme: "helpful people, often women",
    year: "Keep close to women you trust, such as older relatives and friends. They may help in practical ways.",
    month: "Work with women, or serve female clients, where you can. A female manager or colleague may back you.",
    day: "A gentler year for love and home, traditionally more so for women. Keep things calm and kind.",
    hour: "Ask an experienced woman for advice on children, projects or savings.",
  },
  guan_fu: {
    theme: "gossip and disputes",
    year: "Stay away from gossip, and spend time with people who want to grow.",
    month: "Keep out of office quarrels, follow the rules, and read what you sign.",
    day: "Don't let outside gossip start an argument at home. Ask each other directly.",
    hour: "Put agreements with juniors or project partners in writing, and settle disputes early.",
  },
  si_fu: {
    theme: "blocked plans and small losses",
    year: "Friction with people is likelier. Be patient, and say things simply.",
    month: "Plans may stall. Slow down when you need to, adjust your direction, then start again.",
    day: "Be patient when talks go badly. Money spent on time together with your partner or family is well spent.",
    hour: "Be careful with partnerships and investments, and don't decide on impulse. Small losses add up.",
  },
  sui_po: {
    theme: "friction with people in charge, and large expenses",
    year: "Be tactful with older or more senior people. Keep friendships strong, perhaps over a meal.",
    month: "Choose your words with bosses and clients, who have a direct effect on your career. Negotiate calmly, without giving in on everything.",
    day: "Don't react in the heat of the moment. Be understanding, so that small things stay small.",
    hour: "Avoid large or high-risk investments, and plan big spending in advance.",
  },
  long_de: {
    theme: "help from capable people",
    year: "Get to know capable people, and be helpful to others in turn.",
    month: "A strong star for work and business. Act on your plans, take responsibility, and learn from those who support you.",
    day: "Share your successes with the people you love, and plan the life you want together.",
    hour: "Learn from experienced people before you expand a project, and don't get greedy with investments.",
  },
  bai_hu: {
    theme: "road safety and injuries",
    year: "Never drive after drinking or when tired, and don't let friends do so either.",
    month: "Don't rush or cut corners at work, and take extra care if your job involves driving or machines.",
    day: "Keep the home safe, and stay calm in arguments. By tradition, giving blood or having a blood test together eases this star.",
    hour: "Teach children or juniors safe habits, and don't make reckless decisions about projects.",
  },
  fu_de: {
    theme: "a good name and steady income",
    year: "Your good name can grow this year. Be generous, and keep your word.",
    month: "Set a clear goal early in the year and work towards it step by step. Help is likelier when you start.",
    day: "Kindness at home comes back to you. Offer it first.",
    hour: "A good year to build steady income and savings. Keep to a plan.",
  },
  diao_ke: {
    theme: "safety when out, and family health",
    year: "Avoid late-night driving and high-risk entertainment when you go out with friends.",
    month: "Take care when you travel for work. Keep an eye on your parents' health, and go for a check-up together.",
    day: "Look after each other's health: eat safely, and have a routine check-up as a family.",
    hour: "Keep children safe on trips and outings, and allow extra time for project travel.",
  },
  bing_fu: {
    theme: "tiredness and health",
    year: "Don't fill every evening. Choose rest over events that wear you out.",
    month: "Don't work through tiredness. Keep regular hours, and book a routine check-up.",
    day: "Clear the clutter at home, open the windows and let in the sun. Encourage each other to have a routine check-up.",
    hour: "Keep children's routines regular, and run projects at a pace your health can sustain.",
  },
};

type OtherStar = Exclude<YearStar, YearCycleStar>;

/** The other stars: [theme, what to do] in each area. VERIFICATION V6.11 says which have support in the main modern source and which are only this app's own. */
const OTHER_STARS: Record<OtherStar, Record<Slot, readonly [theme: string, advice: string]>> = {
  hong_luan: {
    year: ["new friendships and celebrations", "Say yes to invitations, and help plan a celebration."],
    month: ["good rapport at work and family celebrations", "Get to know colleagues better, and mark family occasions."],
    day: ["romance and closeness", "Make room for romance: plan something special with a partner, or let friends introduce you to someone."],
    hour: ["growing a family, and joy in children", "Traditionally a good year for couples who hope for a child. Celebrate what children or juniors achieve."],
  },
  tian_xi: {
    year: ["happy gatherings", "Bring friends and relatives together, and share good news."],
    month: ["good spirits at work and in the family", "Mark milestones with your team, and visit parents or siblings for a happy reason."],
    day: ["engagement, marriage and lasting love", "If you have a partner, this is a good year to plan an engagement, a wedding or another shared goal. If you are single, be open to something lasting."],
    hour: ["plans for children or property", "If you hope to have children or buy property, this is a good year to plan for it. Check the costs before you commit."],
  },
  yi_ma: {
    year: ["travel and new circles", "Visit friends further away, or join a group somewhere new."],
    month: ["a change of role or place of work", "Look into a move or a wider role, and leave time to settle."],
    day: ["trips and a change of scene at home", "Plan a trip or a change at home, and agree the details with anyone it affects."],
    hour: ["projects that move or reach further", "Take a project to a new place or audience, and give children or juniors room to explore."],
  },
  tao_hua: {
    year: ["popularity and mixed signals", "Enjoy meeting people, and be clear about what you mean as a friend."],
    month: ["charm and boundaries at work", "Use your charm with clients and colleagues, and keep those ties professional."],
    day: ["attraction and boundaries", "If you are single, go out and meet people. If you have a partner, keep boundaries clear."],
    hour: ["attention that distracts", "Enjoy the interest your projects attract, and talk with children or juniors about healthy boundaries."],
  },
  jiang_xing: {
    year: ["a leading voice in your circle", "Offer to organise something, and give others a part in it."],
    month: ["leadership at work", "Take the lead where you are ready, and share the credit."],
    day: ["taking the initiative at home", "Start the plan that home has been waiting for, and decide the big things together."],
    hour: ["guiding children, juniors or a team", "Set a clear direction for a project, and let others own parts of it."],
  },
  hua_gai: {
    year: ["thoughtful friends and shared interests", "Join a class or group around a serious interest, and keep up with old friends."],
    month: ["creativity and talent at work", "Try a new idea in work that has become routine, let people see your talent, and take a course. You could also build a personal brand online."],
    day: ["closeness through shared interests", "Share a hobby or creative work with someone close. If you are single, it is a good way to meet someone like-minded."],
    hour: ["study and creative projects", "Give a creative project regular quiet hours, and encourage curiosity in children or juniors."],
  },
  gu_chen: {
    year: ["feeling apart from your circle", "Keep one or two regular plans with friends, even when you would rather stay in."],
    month: ["seeming hard to approach", "Speak warmly and smile more, with colleagues as well as with parents or siblings."],
    day: ["coolness in close relationships", "Traditionally felt more by men. Talk more, speak gently, and show that you care. If you are single, make the first move."],
    hour: ["growing distant from children or juniors", "Don't let moods or a cool manner create distance. Reach out first, and show that you care."],
  },
  gua_su: {
    year: ["loneliness", "Traditionally felt more by women. Join social events, gatherings or a hobby class, and see friends often."],
    month: ["keeping concerns to yourself at work", "Say what you need from your manager or family before it builds up."],
    day: ["loneliness, more so for single women by tradition", "Spend time with friends, and join social events or a hobby class. At home, say when you feel alone."],
    hour: ["losing touch with children or juniors", "Check in with them regularly, and show a project to others before it is finished."],
  },
  sui_he: {
    year: ["cooperation and goodwill among friends", "Join forces with friends, and mend a tie that has cooled."],
    month: ["teamwork and agreements at work", "Work with partners, and settle terms you have been discussing."],
    day: ["harmony at home", "Use the goodwill to agree on something you have been putting off."],
    hour: ["partners for your projects", "Find a partner for a project, and agree who does what."],
  },
  tian_de: {
    year: ["people who look out for you", "Accept help from friends or relatives, and be fair in return."],
    month: ["a boss or partner who helps you forward", "Set a clear goal early in the year, work towards it step by step, and take up the help you are offered."],
    day: ["kindness that softens disagreements", "Be the first to be kind after a disagreement."],
    hour: ["a steadying hand on your plans", "Listen when someone experienced advises you on children, projects or assets."],
  },
  yue_de: {
    year: ["easier everyday relations", "Mend a strained friendship, and thank the people who steady you."],
    month: ["someone to help when plans are blocked", "Keep good intentions and act openly, and let others help you through a difficult stretch."],
    day: ["gentleness at home", "Keep small routines at home that make the days easier."],
    hour: ["patience with children and projects", "Take a gentle approach with children or juniors, and fix small faults in a project early."],
  },
  zi_wei: {
    year: ["respected people in your circle", "Ask someone experienced in your circle for advice, and treat their time with care."],
    month: ["backing from senior people", "Ask a senior person for guidance, and take on a responsibility you are ready for."],
    day: ["steadiness and respect at home", "Keep your promises at home, and treat each other's views as equal."],
    hour: ["experienced backers for your projects", "Show a well-prepared project to someone senior, and ask what would make it stronger."],
  },
  jie_sha: {
    year: ["friends who talk you into risks", "Choose friends with care, and don't be talked into dangerous activities or large investments."],
    month: ["the safety of your work and accounts", "Back up your work, check your passwords, and keep a record of what you agree."],
    day: ["security at home", "Check locks, passwords and shared accounts, and agree how joint money is used."],
    hour: ["risky sports, trips and deals", "Get professional guidance before hard physical challenges or adventure trips, and avoid deals you do not fully understand."],
  },
  zai_sha: {
    year: ["easy-money stories", "Don't believe stories of profit for nothing, and check who is behind an investment before you join."],
    month: ["safety in high-risk work", "Put safety first if your job carries risk, don't push your limits, and have a blood test with your routine check-up, the traditional remedy."],
    day: ["online romance scams", "Be careful with people you meet online, and never send money to someone you have not met."],
    hour: ["setbacks to projects or investments", "Check offers carefully before you commit, and keep a reserve for your projects."],
  },
  sui_sha: {
    year: ["being drawn into other people's trouble", "Stay out of disputes that are not yours. Thank the people who help you, perhaps with a meal."],
    month: ["friction at work that costs you money", "Check in with important clients and partners, perhaps over a meal, and put money into a course you will use."],
    day: ["household costs and delays", "Budget for the home with a margin, and take big jobs in stages."],
    hour: ["projects that cost more than planned", "Keep a reserve, and finish one project before you fund the next."],
  },
  tian_ku: {
    year: ["sensitive feelings", "Spend time with positive people, and ease your mood with exercise, meditation or a trip into nature."],
    month: ["taking things to heart at work", "Talk to someone you trust when work feels heavy, and give criticism a day before you answer."],
    day: ["strong feelings at home", "Name what you feel early, and make time for what lifts the mood."],
    hour: ["worry over children or projects", "Share your worries with someone who knows the situation, and notice what is going well."],
  },
  wu_gui: {
    year: ["gossip in your circle", "Share plans with people you trust, and do not pass rumours on."],
    month: ["office politics", "Keep agreements in writing, and let good work answer gossip."],
    day: ["outside voices on home matters", "Keep private matters at home, and ask each other directly instead of guessing."],
    hour: ["unreliable helpers on projects", "Check references, and put project agreements in writing."],
  },
  ba_zuo: {
    year: ["speaking too bluntly among friends", "Give your opinion kindly, and ask for theirs first."],
    month: ["speaking too bluntly to colleagues, clients or family", "Hold back sharp remarks, and think about how the other person will feel before you speak."],
    day: ["harsh words at home", "Say the difficult thing gently, and choose a calm moment."],
    hour: ["being too hard on children or juniors", "Start with what they did well, then suggest one thing to improve."],
  },
  lu_xun: {
    year: ["a good name among people you know", "Let your contribution be known, and recommend others in return."],
    month: ["recognition and pay", "Keep a record of results, and raise pay or role when you have them to show."],
    day: ["appreciation for what you do at home", "Notice what each person does at home, and say so."],
    hour: ["effort on projects that gets rewarded", "Show the results of a project, and put part of what it earns aside."],
  },
  wen_chang: {
    year: ["good conversation and learning with others", "Join a reading group, course or discussion where you can learn with others."],
    month: ["study, writing and clear thinking at work", "Take a course or exam that helps your work, or write up an idea."],
    day: ["clear, calm talks at home", "Put plans for the home in writing, and learn something new there."],
    hour: ["study for children and written projects", "Help a child or junior with their studies, or start the writing you have put off."],
  },
  tian_chu: {
    year: ["good meals with friends", "Meet people over a meal, and enjoy it in moderation."],
    month: ["ties built over shared meals", "Have lunch with a colleague you would like to know better, and eat with family."],
    day: ["comfort and good food at home", "Cook or share a simple meal at home regularly."],
    hour: ["hospitality that helps your projects", "Bring children, juniors or project partners together over food."],
  },
  tang_fu: {
    year: ["a trusted say in group matters", "Take charge where your circle asks you to, and be fair about it."],
    month: ["promotion or a better position", "Go for a promotion or a better place to work, and build your personal brand."],
    day: ["a steady hand with decisions at home", "Take responsibility for one shared matter, and keep others informed."],
    hour: ["building a brand for your business or project", "If you run a business, strengthen the brand of your company and products. If not, build a name for a project."],
  },
  guo_yin: {
    year: ["a wider influence and a good name", "Use your influence to bring people together, and protect your good name."],
    month: ["leadership, standing and influence at work", "If you manage people or want a higher position, step up this year. Use your influence to get past obstacles."],
    day: ["a steady voice at home", "Help settle a decision at home, and listen before you lead."],
    hour: ["leading juniors and bigger projects", "Lead a team or project that stretches you, and make decisions you can explain."],
  },
  fei_ren: {
    year: ["safety in risky activities", "Take extra care in activities where people are easily hurt, and follow a professional coach."],
    month: ["sharp tools, driving and high-risk work", "Handle sharp tools with care, stay alert when you drive, and don't take chances in a high-risk job."],
    day: ["sharp tools at home", "Take care with knives and tools, leave difficult repairs to someone trained, and have a blood test with your routine check-up, the traditional remedy."],
    hour: ["cutting corners on projects", "Give practical work enough time, and teach juniors to do it safely."],
  },
  // Further stars (VERIFICATION V6.12).
  jian_feng: {
    year: ["risky outings", "Skip thrill activities such as bungee jumping, and choose calmer ways to meet."],
    month: ["pushing your body too hard for work", "Keep regular meals and sleep, and don't ignore signs that you need rest."],
    day: ["health and safety at home", "Go for a routine check-up, and deal with any old complaint early. A blood test is the traditional remedy."],
    hour: ["losses on investments or projects", "Turn down any investment you have not looked into, and put safety first on practical projects."],
  },
  san_xing: {
    year: ["safety on outings", "Skip extreme activities, and take care on the road when you go out."],
    month: ["injuries through tiredness", "Don't drive when your eyes are tired. Let a colleague drive, or book a ride."],
    day: ["avoidable injuries", "Slow down in daily tasks, and have old complaints seen to. A blood test is the traditional remedy."],
    hour: ["accidents through haste", "Take care on the road with children, and don't rush practical work."],
  },
  tian_kong: {
    year: ["pointless arguments", "Stay out of quarrels that are not worth having, and relax with good friends."],
    month: ["stress and obstacles at work", "Break a long-term goal into small steps, give it an hour a day, and take real breaks."],
    day: ["tension brought home", "Leave work stress at the door, and don't argue over small things."],
    hour: ["sudden spending", "Don't invest just because you have money in hand. Look into a project fully first."],
  },
  di_ci: {
    year: ["older relatives' health", "Visit older relatives, and go with them to a check-up if they would like company."],
    month: ["overwork, and your parents' health", "Don't overwork, and remind parents and siblings about their yearly check-up."],
    day: ["health at home", "Book yearly check-ups together, eat well and get enough sleep. Women are traditionally told to take extra care."],
    hour: ["children's diet and health", "Watch that children eat well, and keep up with their routine health checks."],
  },
  guan_suo: {
    year: ["old grievances", "Let an old quarrel go, so that it stops holding you back."],
    month: ["putting off decisions at work", "Set a date for a decision, then act on it. It does not have to be perfect."],
    day: ["dwelling on the past at home", "Talk about what still bothers you, then agree to move on."],
    hour: ["projects that never get finished", "Manage your time, and finish what must be done before you polish it."],
  },
  san_tai: {
    year: ["popularity and a wider circle", "Join more activities and get to know new people."],
    month: ["steps up in your career", "Go for a promotion, a raise or a wider role, and drop old ways of working that hold you back."],
    day: ["popularity in love", "If you are single, go to more events, as this is a good year to meet someone. If not, enjoy a fuller social life together."],
    hour: ["projects that reach the next level", "Use fresh ideas to take a project one step higher."],
  },
  bao_bai: {
    year: ["careless words when things go well", "Be modest about your successes, and think of other people's feelings."],
    month: ["overwork in a busy year", "Many chances may come at once. Pace yourself, and make time for a health check."],
    day: ["neglecting home when you are busy", "Don't let a good run at work crowd out rest and time at home."],
    hour: ["greed and gambling on investments", "Don't bet small sums on a big win. Learn the background of a project before you put money in."],
  },
  tian_xiong: {
    year: ["misunderstandings when moods swing", "Wait until you are calm before you reply to friends."],
    month: ["rivals at work", "Expect competition for a raise or promotion. Stay kind, and let your work speak."],
    day: ["mood swings at home", "Exercise or take a short trip to release stress, so that it does not land on people at home."],
    hour: ["impatience with children or projects", "Steady your mood first, then make decisions."],
  },
  juan_she: {
    year: ["idle gossip", "Keep out of idle talk, and choose friends carefully."],
    month: ["talk behind people's backs at work", "Ignore rumours, and focus on your own and your team's skills."],
    day: ["careless words and skipped meals at home", "Listen as much as you speak, and keep regular meals and exercise."],
    hour: ["small, unplanned costs", "Keep a little money aside for surprises on projects or for children."],
  },
  mo_yue: {
    year: ["feeling like a stranger in new company", "Give new groups time, and get to know people with more experience."],
    month: ["a new job or an unfamiliar field", "It may feel awkward at first. Learn the new skills, and ask someone senior for advice."],
    day: ["new surroundings at home", "Give everyone time to settle into changes, and explore the new place together."],
    hour: ["projects in a field you do not know", "Learn the basics first, and ask an expert before you expand."],
  },
  xue_ren: {
    year: ["dangerous activities", "Say no to extreme sports and risky outings."],
    month: ["ups and downs at work", "Hold off on big decisions, and go ahead with small plans."],
    day: ["safety at home and sudden changes", "Take care with blades and tools, and don't make a big change at home in a hurry. A blood test is the traditional remedy."],
    hour: ["unstable projects and investments", "Don't invest casually. Keep projects small until things settle."],
  },
  tian_jie: {
    year: ["friends who help you out of trouble", "Ask for help calmly when someone causes you trouble."],
    month: ["solutions to problems at work", "Stay calm when something goes wrong, and deal with it early."],
    day: ["quarrels that can be mended", "Stay calm in a disagreement, as it can turn out well."],
    hour: ["a way out for stuck projects", "Look again at a stuck project with a clear head."],
  },
  di_jie: {
    year: ["troubles that pass", "Keep your attention on what matters, and trouble with other people loses its force."],
    month: ["setbacks that turn into progress", "Keep your attention on your main work, and let a setback teach you something."],
    day: ["problems at home that settle", "Be steady and patient, and let small troubles pass."],
    hour: ["progress with projects and income", "Put your attention on building projects and income, and the harder influences weaken."],
  },
  pi_tou: {
    year: ["looking worn out by errands", "Take care of how you look when you meet people, and say no to some favours."],
    month: ["small tasks that break your focus", "Work on one thing for an hour without your phone, and hand over minor tasks where you can."],
    day: ["household chores piling up", "Share out the chores, or pay for a little help, and take a quiet moment each day."],
    hour: ["details that distract you from a project", "Make a plan, and pass small jobs to juniors or a service."],
  },
  da_sha: {
    year: ["gossip and quarrels", "Spend time with people you can learn from, and turn gossip into useful talk."],
    month: ["disputes and sudden changes at work", "Weigh your words, have a second plan, and take care with machines or driving."],
    day: ["accidents with tools, and harsh words", "Take care with sharp tools at home, keep it clean, and speak kindly."],
    hour: ["sudden changes to plans", "Have a second plan for every project, and keep children away from sharp tools."],
  },
  po_sui: {
    year: ["strained friendships", "Reach out when you feel stuck. A smile and a sincere word help."],
    month: ["unexpected obstacles to a plan", "Prepare well before you start, and stay ready to change course."],
    day: ["wavering feelings", "Talk openly about your doubts instead of turning them over on your own."],
    hour: ["second thoughts about decisions", "Set out the facts, decide, and allow for surprises."],
  },
  huang_fan: {
    year: ["larger spending on friends", "Spend it well: treat friends to a meal, and share your good luck with people who help you."],
    month: ["large work expenses", "Plan big costs in advance, and put money into a course that makes you more capable."],
    day: ["big household purchases", "Agree on what you really need, and buy things that last."],
    hour: ["a large cost for children or projects", "Budget early, and spend on things with lasting value."],
  },
  yue_sha: {
    year: ["friction with women you know", "Be considerate, and avoid a hard or emotional reply."],
    month: ["friction with women at work", "Be tactful with female colleagues and clients, and look after the partners you work with closely."],
    day: ["tension with a woman in the family", "Listen first, and show that you understand."],
    hour: ["money slipping away", "Be cautious with investments. Money spent on learning is well spent."],
  },
  pan_an: {
    year: ["distance from your usual circle", "Keep in touch with old friends if you move, and make new ones."],
    month: ["transfers and old problems at work", "Consider a chance to work further away, and tie up loose ends and details."],
    day: ["a move, or old issues at home", "Talk about a problem you have both avoided, and plan any move well ahead."],
    hour: ["loose ends on projects", "Go back over the details, and finish old work before you start something new."],
  },
  zhi_bei: {
    year: ["people who talk behind your back", "Stay polite, give people a little credit, and keep away from gossip."],
    month: ["criticism and obstacles at work", "Use criticism to improve, choose partners carefully, and put agreements in writing."],
    day: ["outside opinions, and hygiene at home", "Stay on good terms with your partner's or family's close friends, and keep the home clean."],
    hour: ["critics of your projects", "Don't be discouraged by comments. Overcoming one obstacle at a time builds the project."],
  },
  wang_shen: {
    year: ["getting pulled into disputes", "Think before you speak when you are tired, and do a good deed for someone in need."],
    month: ["rules, complaints and legal matters", "Stay well within the rules, avoid grey areas, and don't quarrel with colleagues."],
    day: ["absent-minded words", "Rest when your mind is foggy, so that you don't say the wrong thing at home."],
    hour: ["forgotten details on projects", "Keep a timetable and reminders for important tasks, and keep every project within the law."],
  },
  jin_kui: {
    year: ["useful contacts for your finances", "Learn about money from friends who manage it well."],
    month: ["a raise or more business", "Ask for a raise, or expand with care, and build your management skills."],
    day: ["a stronger household budget", "Manage money together, and set a savings goal you both believe in."],
    hour: ["savings and income from projects", "Manage savings and resources well, and learn more about handling money."],
  },
  yang_ren: {
    year: ["a quick temper with friends", "Step away before you snap, and come back when you are calm."],
    month: ["hasty decisions at work", "Look at an attractive offer calmly, decide on facts, and stay on good terms with colleagues."],
    day: ["impatience in love", "Let feelings grow slowly, and talk with patience."],
    hour: ["losses from acting in a temper", "Wait a day before you act on a strong feeling about money or children."],
  },
  tian_yi: {
    year: ["influential people who help you", "Go out more, as your helper may be among the people you meet."],
    month: ["senior people who open doors", "Ask experienced people for advice, and join a professional group or course."],
    day: ["help and good advice for home life", "Be grateful for small favours, and take good advice about home matters."],
    hour: ["backing for projects or finances", "Look for an experienced person who can support your project with advice or resources."],
  },
  yu_tang: {
    year: ["helpers all around you", "Widen your network, and do small favours for others first."],
    month: ["wise people to learn from", "Find someone whose skill you admire, and learn from them directly."],
    day: ["kindness given and returned", "Thank the people who support you at home, perhaps with a meal."],
    hour: ["helpers who add to your resources", "Learn from people with experience, and let good contacts support your projects and savings."],
  },
  // Added stars (VERIFICATION V2.21). This app's own wording.
  jin_yu: {
    year: ["good company and shared comforts", "Spend time with people who enrich your life, and be generous in return."],
    month: ["openings to lead a team", "Be clear about your vision, and work with others to build or guide a team."],
    day: ["comfort and goodwill at home", "Enjoy better time together, and show that you value each other."],
    hour: ["useful openings for your assets", "Study trends and learn how a market works, so that you can recognise a sound opening."],
  },
  yue_kong: {
    year: ["old disputes that can be settled", "Be the first to settle a long-running disagreement."],
    month: ["a smoother change of job or role", "If you are planning a move at work, raise it with the right person, and prepare the handover."],
    day: ["an easier move or change at home", "If you plan to move or change something at home, agree on the steps together."],
    hour: ["project problems that shrink", "Break a large problem into small ones, and ask for help early."],
  },
  tai_ji: {
    year: ["friends with deeper interests", "Join a group that studies a subject you are curious about."],
    month: ["insight and new qualifications", "Learn a specialist skill, or work towards a qualification."],
    day: ["personal and spiritual growth", "Make quiet time for reflection, and share what you learn with someone close."],
    hour: ["insight into long-term plans", "Use your insight to ask better questions about a project, then check the facts."],
  },
  liu_xia: {
    year: ["people from your past", "If someone from your past returns, be polite and keep clear boundaries."],
    month: ["old work matters that come back", "Settle unfinished business professionally, and keep a record of it."],
    day: ["past relationships resurfacing", "Be kind, own your part, and have a calm, mature conversation."],
    hour: ["loose ends and careless moments", "Close an old project properly, and teach children or juniors safe habits."],
  },
};

const isMain = (s: YearStar): s is YearCycleStar => (YEAR_CYCLE_STARS as readonly string[]).includes(s);

export const starTheme = (star: YearStar, area: Slot): string => (isMain(star) ? MAIN_STARS[star].theme : OTHER_STARS[star][area][0]);
export const starAdvice = (star: YearStar, area: Slot): string => (isMain(star) ? MAIN_STARS[star][area] : OTHER_STARS[star][area][1]);
