/** The six steps of building a rotating-plate hour chart, in words, for Learn (UI_UX §3c). Facts come from the engine. */
import { BRANCH_INFO, PALACE_INFO, QIMEN_DEITY_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEM_INFO, type PalaceNumber } from "@/engine/glossary";
import { EARTH_PLATE_ORDER, type Dun } from "@/engine/lookupTables";
import { fly, hourFacts, palaceOfEarthStem, ringAt, ringIndex } from "@/engine/qimenCommon";
import { buildPlate, type QimenPlate } from "@/engine/qimenEngine";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";

export interface QimenStep {
  id: "earth" | "lead" | "stars" | "doors" | "deities" | "markers";
  hanzi: string;
  title: string;
  text: string[];
  /** Palaces this step is about. */
  focus: PalaceNumber[];
}

const palaces = (n: number) => `${n} palace${n === 1 ? "" : "s"}`;

export function qimenSteps(dun: Dun, ju: number, hourIndex: number): { plate: QimenPlate; steps: QimenStep[] } {
  const plate = buildPlate({ dun, ju, hourIndex, config: DEFAULT_SCHOOL_CONFIG });
  const { hiddenYi, hourStem, targetStem, steps: elapsed } = hourFacts(hourIndex);
  const earth = Object.fromEntries(Object.values(plate.palaces).map((c) => [c.palace, c.earthStem])) as Parameters<typeof palaceOfEarthStem>[0];
  const yang = dun === "yang";
  const hour = plate.hourPillar.hanzi, xun = plate.xunShou.hanzi, yi = STEM_INFO[hiddenYi].hanzi;
  const star = QIMEN_STAR_INFO[plate.zhiFuStar].hanzi, door = QIMEN_DOOR_INFO[plate.zhiShiDoor].hanzi;
  const L = plate.leadPalace, B = plate.borrowPalace!, from: PalaceNumber = L === 5 ? B : L;
  const T = plate.zhiFuPalace, D = plate.zhiShiPalace;
  const targetHome = palaceOfEarthStem(earth, targetStem), landing = fly(L, yang ? elapsed : -elapsed);
  const turn = (ringIndex(T) - ringIndex(from) + 8) % 8;

  const starText = [
    hourStem === "jia"
      ? `${hour} is the 甲 hour of its xun, so 甲’s hiding place ${yi} is used. It sits in palace ${targetHome}, where the lead already is.`
      : `The hour stem ${STEM_INFO[hourStem].hanzi} sits in palace ${targetHome} on the earth plate${targetHome === 5 ? `, the centre, which borrows palace ${B}` : ""}. ${star} moves there from ${from}.`,
    turn === 0
      ? "Nothing turns, so every star stays at home: Stagnation (伏吟)."
      : `That is ${turn} step${turn === 1 ? "" : "s"} clockwise round the ring, and every star turns by the same amount${turn === 4 ? ", landing opposite home: Reversal (反吟)" : ""}.`,
    `Each star carries the earth stem of its home palace, which makes the heaven plate. 天禽 travels with 天芮, so that palace has two heaven stems.`,
  ];

  const deityOrder = Array.from({ length: 7 }, (_, i) => ringAt(ringIndex(T) + (yang ? i + 1 : -(i + 1))));
  const voidPalaces = [...new Set(plate.kongWang.map((b) => BRANCH_INFO[b].palace))];

  return {
    plate,
    steps: [
      {
        id: "earth", hanzi: "布地盘", title: "Lay the earth plate", focus: [ju as PalaceNumber],
        text: [
          `${yang ? "Yang" : "Yin"} Dun Ju ${ju} puts 戊 in palace ${ju}. The other stems follow in number order, ${yang ? "forward" : "backward"}:`,
          EARTH_PLATE_ORDER.map((s) => `${STEM_INFO[s].hanzi} ${palaceOfEarthStem(earth, s)}`).join(", ") + ".",
        ],
      },
      {
        id: "lead", hanzi: "定符使", title: "Find the lead star and door", focus: [L],
        text: [
          `The ${hour} hour belongs to the ${xun} xun, whose 甲 hides behind ${yi}. ${yi} sits in palace ${L}, so that is the lead palace.`,
          L === 5
            ? `The star at home there, 天禽, is Zhi Fu (值符). The centre has no door, so it borrows palace ${B}: ${door} is Zhi Shi (值使).`
            : `The star at home there, ${star}, is Zhi Fu (值符), and the door at home there, ${door}, is Zhi Shi (值使).`,
        ],
      },
      { id: "stars", hanzi: "转九星", title: "Turn the stars and heaven stems", focus: [T], text: starText },
      {
        id: "doors", hanzi: "转八门", title: "Turn the doors", focus: [D],
        text: [
          elapsed === 0
            ? `${hour} opens its xun, so no hours have passed and ${door} stays in palace ${D}. All the doors are at home.`
            : `${hour} is ${elapsed} double hour${elapsed === 1 ? "" : "s"} after ${xun}, so ${door} counts ${palaces(elapsed)} ${yang ? "forward" : "backward"} from ${L} in number order and reaches ${landing}${landing === 5 ? `, the centre, which borrows palace ${B}` : ""}.`,
          ...(elapsed === 0 ? [] : ["The other doors keep their order round the ring and turn with it."]),
        ],
      },
      {
        id: "deities", hanzi: "布八神", title: "Place the deities", focus: [T],
        text: [
          `值符 sits with the lead star in palace ${T}. The rest follow round the ring, ${yang ? "clockwise in Yang Dun" : "counter-clockwise in Yin Dun"}:`,
          deityOrder.map((p) => `${QIMEN_DEITY_INFO[plate.palaces[p].deity!].hanzi} ${p}`).join(", ") + ".",
        ],
      },
      {
        id: "markers", hanzi: "定空马", title: "Mark Void and the Travelling Horse", focus: [...new Set([...voidPalaces, plate.horsePalace])],
        text: [
          `The ${xun} xun leaves out ${plate.kongWang.map((b) => BRANCH_INFO[b].hanzi).join("")}, so palace${voidPalaces.length > 1 ? "s" : ""} ${voidPalaces.join(" and ")} ${voidPalaces.length > 1 ? "are" : "is"} Void (空).`,
          `For a ${BRANCH_INFO[plate.hourPillar.branch].hanzi} hour the Travelling Horse (马) is ${BRANCH_INFO[plate.horse].hanzi}, in palace ${plate.horsePalace} (${PALACE_INFO[plate.horsePalace].direction}).`,
        ],
      },
    ],
  };
}
