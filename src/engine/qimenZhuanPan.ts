/** Zhuan Pan (转盘) heaven plate (DOMAIN §4.5). VERIFY: V3.7 for borrowing by Dun. */
import { PALACE_RING, QIMEN_DOOR_INFO, type PalaceNumber, type QimenDeity } from "./glossary";
import {
  doorWithHome, earthPlate, emptyRecord, fly, hourFacts, palaceOfEarthStem, ringAt, ringIndex, starWithHome,
  type PlateParams, type Placement,
} from "./qimenCommon";

const DEITIES_BAI_HU: readonly QimenDeity[] = ["zhi_fu_deity", "teng_she", "tai_yin", "liu_he", "bai_hu", "xuan_wu", "jiu_di", "jiu_tian"];
const DEITIES_GOU_CHEN: readonly QimenDeity[] = ["zhi_fu_deity", "teng_she", "tai_yin", "liu_he", "gou_chen_deity", "zhu_que_deity", "jiu_di", "jiu_tian"];

export function borrowPalaceFor(params: PlateParams): PalaceNumber {
  switch (params.config.qimen_center_borrow) {
    case "gen_8": return 8;
    case "yang_2_yin_8": return params.dun === "yang" ? 2 : 8;
    case "by_dun": return params.dun === "yang" ? 8 : 2;
    default: return 2;
  }
}

export function zhuanPan(params: PlateParams): Placement {
  const { dun, ju, hourIndex, config } = params;
  const earth = earthPlate(dun, ju);
  const B = borrowPalaceFor(params);
  const r = (p: PalaceNumber): PalaceNumber => (p === 5 ? B : p);
  const { hiddenYi, targetStem, steps } = hourFacts(hourIndex);

  const L = palaceOfEarthStem(earth, hiddenYi);
  const Lr = r(L);
  const zhiFuStar = starWithHome(L); // 天禽 when L = 5
  const zhiShiDoor = doorWithHome(Lr);
  const T = r(palaceOfEarthStem(earth, targetStem));

  // Stars rotate as a ring; 天禽 travels with the star whose home is B.
  const k = ringIndex(T) - ringIndex(Lr);
  const stars = emptyRecord<Placement["stars"][PalaceNumber]>(() => []);
  const heavenStems = emptyRecord<Placement["heavenStems"][PalaceNumber]>(() => []);
  for (const home of PALACE_RING) {
    const to = ringAt(ringIndex(home) + k);
    stars[to].push(starWithHome(home));
    heavenStems[to].push(earth[home]);
    if (home === B) {
      stars[to].push("qin");
      heavenStems[to].push(earth[5]);
    }
  }

  // Doors: count `steps` palaces numerically from L (through 5), then rotate the ring.
  const landing = fly(L, dun === "yang" ? steps : -steps);
  const D = r(landing);
  const kd = ringIndex(D) - ringIndex(Lr);
  const doors = emptyRecord<Placement["doors"][PalaceNumber]>(() => null);
  for (const d of Object.values(QIMEN_DOOR_INFO)) doors[ringAt(ringIndex(d.home) + kd)] = d.id;

  // Deities: Zhi Fu at T, then clockwise (Yang) or counter-clockwise (Yin).
  const seq = config.qimen_deity_pair === `${dun}_gou_chen_zhu_que` ? DEITIES_GOU_CHEN : DEITIES_BAI_HU;
  const dir = dun === "yang" ? 1 : -1;
  const deities = emptyRecord<Placement["deities"][PalaceNumber]>(() => null);
  seq.forEach((deity, n) => { deities[ringAt(ringIndex(T) + n * dir)] = deity; });

  const kNorm = ((k % 8) + 8) % 8;
  const kdNorm = ((kd % 8) + 8) % 8;
  return {
    stars, heavenStems, doors, deities,
    zhiFuStar, zhiShiDoor, zhiFuPalace: T, zhiShiPalace: D, leadPalace: L, borrowPalace: B,
    starFuYin: kNorm === 0, starFanYin: kNorm === 4, doorFuYin: kdNorm === 0, doorFanYin: kdNorm === 4,
  };
}
