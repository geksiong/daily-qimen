/** Fei Pan (飞盘) heaven plate (DOMAIN §4.6). VERIFY: V3.1 (flight direction, empty door slot, 9-deity sequences). */
import { QIMEN_DOOR_INFO, QIMEN_STAR_INFO, type PalaceNumber, type QimenDeity } from "./glossary";
import {
  doorWithHome, earthPlate, emptyRecord, fly, hourFacts, palaceOfEarthStem, starWithHome,
  type PlateParams, type Placement,
} from "./qimenCommon";
import { borrowPalaceFor } from "./qimenZhuanPan";

const DEITIES9_YANG: readonly QimenDeity[] = ["zhi_fu_deity", "teng_she", "tai_yin", "liu_he", "gou_chen_deity", "tai_chang", "zhu_que_deity", "jiu_di", "jiu_tian"];
const DEITIES9_YIN: readonly QimenDeity[] = ["zhi_fu_deity", "teng_she", "tai_yin", "liu_he", "bai_hu", "tai_chang", "xuan_wu", "jiu_di", "jiu_tian"];

export function feiPan(params: PlateParams): Placement {
  const { dun, ju, hourIndex, config } = params;
  const earth = earthPlate(dun, ju);
  const dir = config.qimen_fei_pan_direction === "always_forward" || dun === "yang" ? 1 : -1;
  const { hiddenYi, targetStem, steps } = hourFacts(hourIndex);

  const L = palaceOfEarthStem(earth, hiddenYi);
  const T = palaceOfEarthStem(earth, targetStem); // no borrowing for stars
  const zhiFuStar = starWithHome(L);

  // Stars (all nine) fly from T by home-number offset; each carries its home earth stem.
  const stars = emptyRecord<Placement["stars"][PalaceNumber]>(() => []);
  const heavenStems = emptyRecord<Placement["heavenStems"][PalaceNumber]>(() => []);
  for (const s of Object.values(QIMEN_STAR_INFO)) {
    const to = fly(T, (s.home - L) * dir);
    stars[to].push(s.id);
    heavenStems[to].push(earth[s.home]);
  }

  // Doors: Zhi Shi door from home r(L) (center borrowing applies here only), landing D = fly(L, steps).
  const zhiShiHome: PalaceNumber = L === 5 ? borrowPalaceFor(params) : L;
  const zhiShiDoor = doorWithHome(zhiShiHome);
  const D = fly(L, steps * dir);
  const doors = emptyRecord<Placement["doors"][PalaceNumber]>(() => null);
  for (const d of Object.values(QIMEN_DOOR_INFO)) doors[fly(D, (d.home - zhiShiHome) * dir)] = d.id;

  const seq = dun === "yang" ? DEITIES9_YANG : DEITIES9_YIN;
  const deities = emptyRecord<Placement["deities"][PalaceNumber]>(() => null);
  seq.forEach((deity, n) => { deities[fly(T, n * dir)] = deity; });

  const notCenter = T !== 5 && L !== 5;
  return {
    stars, heavenStems, doors, deities,
    zhiFuStar, zhiShiDoor, zhiFuPalace: T, zhiShiPalace: D, leadPalace: L, borrowPalace: L === 5 ? zhiShiHome : null,
    starFuYin: T === L,
    starFanYin: notCenter && T + L === 10,
    doorFuYin: D === zhiShiHome,
    doorFanYin: D !== 5 && D + zhiShiHome === 10,
  };
}
