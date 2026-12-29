import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LEARN_SLUGS } from "@/components/learn/LearnBody";
import { extrasExample } from "@/components/learn/topics/QimenExtras";
import { buildPlate } from "@/engine/qimenEngine";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { juExample } from "@/lib/juExample";
import { solarTermsInYear } from "@/engine/tymeAdapter";
import { GLOSSARY, foldPinyin, searchGlossary } from "../glossaryIndex";
import { TOPICS, topicBySlug } from "../topics";

describe("Learn topics", () => {
  it("every topic has a body and every body has a topic", () => {
    expect([...LEARN_SLUGS].sort()).toEqual(TOPICS.map((t) => t.slug).sort());
  });
  it("section ids are unique within each topic", () => {
    for (const t of TOPICS) expect(new Set(t.sections.map((s) => s.id)).size).toBe(t.sections.length);
  });
  it("every section listed in a topic exists as a LearnSection id in its component", () => {
    const dir = "src/components/learn/topics";
    const files: Record<string, string> = { foundations: "Foundations", calendar: "Calendar", bazi: "Bazi", "bone-weight": "BoneWeight", "tong-shu": "TongShu", qimen: "Qimen", "qimen-extras": "QimenExtras", "daily-guide": "DailyGuide" };
    for (const [slug, file] of Object.entries(files)) {
      const src = readFileSync(join(dir, `${file}.tsx`), "utf8");
      for (const s of topicBySlug(slug)!.sections) expect(src, `${slug}#${s.id}`).toContain(`id="${s.id}"`);
    }
  });
  it("every cross-link ../<topic>/#<section> points at a real section", () => {
    const sources = [
      ...readdirSync("src/components/learn/topics").map((f) => readFileSync(join("src/components/learn/topics", f), "utf8")),
      readFileSync("src/content/learn/glossaryIndex.ts", "utf8"),
      readFileSync("src/components/today/TodayBanner.tsx", "utf8"),
      readFileSync("src/components/today/TopicOverview.tsx", "utf8"),
      readFileSync("src/components/qimen/QimenView.tsx", "utf8"),
      readFileSync("src/components/bazi/BaziView.tsx", "utf8"),
    ];
    const links = sources.flatMap((s) => [...s.matchAll(/(?:\.\.|\/learn)\/([a-z-]+)\/#([a-z-]+)/g)].map((m) => [m[1]!, m[2]!] as const));
    expect(links.length).toBeGreaterThan(10);
    for (const [slug, id] of links) expect(topicBySlug(slug)?.sections.map((s) => s.id), `${slug}#${id}`).toContain(id);
  });
});

describe("glossary search", () => {
  it("folds tones and spacing", () => {
    expect(foldPinyin("Kāi Mén")).toBe("kaimen");
  });
  it("finds a term by hanzi, toneless pinyin, toned pinyin or English", () => {
    for (const q of ["开门", "kaimen", "kāi mén", "Open Door"]) expect(searchGlossary(q).some((e) => e.hanzi === "开门"), q).toBe(true);
  });
  it("covers the core categories and has unique ids per category", () => {
    const cats = new Set(GLOSSARY.map((e) => e.category));
    for (const c of ["Heavenly Stems", "Earthly Branches", "Ten Gods", "Qimen doors", "Solar terms", "Day Officers"]) expect(cats).toContain(c);
    const keys = GLOSSARY.map((e) => `${e.category}:${e.id}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("worked example (Learn → Qimen) matches the engine", () => {
  const p = buildPlate({ dun: "yang", ju: 1, hourIndex: 1, dayIndex: 1, config: DEFAULT_SCHOOL_CONFIG });
  it("states the facts the prose claims", () => {
    expect(p.hourPillar.hanzi).toBe("乙丑");
    expect([p.zhiFuStar, p.zhiShiDoor, p.leadPalace, p.zhiFuPalace, p.zhiShiPalace]).toEqual(["peng", "xiu", 1, 9, 2]);
    expect(p.starFanYin).toBe(true);
    expect(p.palaces[7].door).toBe("sheng");
    expect([2, 7, 6, 1, 8, 3, 4].map((n) => p.palaces[n as 2].deity)).toEqual(["teng_she", "tai_yin", "liu_he", "gou_chen_deity", "zhu_que_deity", "jiu_di", "jiu_tian"]);
    expect(p.palaces[6].kongWang && p.palaces[6].yiMa).toBe(true);
  });
});

describe("Zhi Run and Chai Bu example (Learn → Qimen) matches the engine", () => {
  it("states the facts the prose claims", () => {
    expect(juExample().map(({ date, zhiRun: z, chaiBu: c }) => [date, z.termName, z.labelName, z.isIntercalary, z.zhiRunOffsetDays, z.dun, z.ju, c.dun, c.ju])).toEqual([
      ["2024-11-11", "立冬", "小雪", false, -11, "yin", 5, "yin", 6],
      ["2024-11-26", "小雪", "大雪", false, -10, "yin", 4, "yin", 5],
      ["2024-12-11", "大雪", "大雪", true, 5, "yin", 4, "yin", 4],
      ["2024-12-26", "冬至", "冬至", false, 5, "yang", 1, "yang", 1],
    ]);
    const solstice = solarTermsInYear(2024).at(-1)!;
    expect(new Date(solstice.startEpochMs + 8 * 3_600_000).toISOString().slice(0, 10)).toBe("2024-12-21");
  });
});

describe("borrowed centre table (Learn → Qimen) matches the engine", () => {
  it.each([["kun_2", "yang", "rui", "si_door"], ["kun_2", "yin", "rui", "si_door"], ["gen_8", "yang", "ren_star", "sheng"], ["gen_8", "yin", "ren_star", "sheng"],
    ["yang_2_yin_8", "yang", "rui", "si_door"], ["yang_2_yin_8", "yin", "ren_star", "sheng"],
    ["by_dun", "yang", "ren_star", "sheng"], ["by_dun", "yin", "rui", "si_door"]] as const)("%s in %s Dun", (borrow, dun, star, door) => {
    // Ju 5 puts 戊, the lead of the 甲子 xun, in the centre.
    const p = buildPlate({ dun, ju: 5, hourIndex: 1, config: { ...DEFAULT_SCHOOL_CONFIG, qimen_center_borrow: borrow } });
    expect([p.leadPalace, p.zhiFuStar, p.zhiShiDoor]).toEqual([5, "qin", door]);
    const shared = Object.values(p.palaces).find((c) => c.stars.includes("qin"))!;
    expect(shared.stars).toContain(star);
    expect(shared.heavenStems).toHaveLength(2);
  });
});

describe("worked example (Learn → Qimen extras) matches the engine", () => {
  it("states the facts the prose claims", () => {
    const ex = extrasExample();
    expect([ex.heaven, ex.earth, ex.star, ex.door, ex.monthBranch, ex.flyingStar]).toEqual(["ding", "ji", "ying", "kai", "yin", 8]);
    expect(ex.dun).toBe("yang");
    expect([ex.marker, ex.title.hanzi, ex.title.english]).toEqual(["cross", "斥战", "Scouting"]);
    expect(ex.starDots).toEqual({ dots: 3, state: "休" });
    expect(ex.stemDots).toEqual({ dots: 5, monthScore: 4, palaceScore: 4 });
    expect([ex.hexagram.name, ex.moving.line, ex.moving.changed.name]).toEqual(["大有", 6, "大壯"]);
  });
});

describe("solar-term table", () => {
  it("lists 24 terms within the year, in order, starting with 小寒", () => {
    const t = solarTermsInYear(2026);
    expect(t).toHaveLength(24);
    expect(t[0]!.name).toBe("小寒");
    expect(t.at(-1)!.name).toBe("冬至");
    for (let i = 1; i < 24; i++) expect(t[i]!.startEpochMs).toBeGreaterThan(t[i - 1]!.startEpochMs);
    expect(new Date(t[0]!.startEpochMs).getUTCFullYear()).toBe(2026);
    expect(new Date(t.at(-1)!.startEpochMs).getUTCFullYear()).toBe(2026);
  });
});
