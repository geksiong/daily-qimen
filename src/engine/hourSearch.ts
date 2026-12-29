/**
 * Hour search (择时, DOMAIN §9a): double hours whose Qimen chart has one palace meeting every condition. Pure.
 * It filters; it does not score, and it uses neither the intent nor the birth chart.
 */
import type { PlaceOptions } from "./dateFinder";
import type { PalaceNumber, QimenDoor, Stem } from "./glossary";
import { PALACES } from "./qimenCommon";
import { castQimen, type QimenPalace, type QimenPlate } from "./qimenEngine";
import { shiChenWindows, type CivilDate, type ShiChenWindow } from "./shiChen";
import { instantToWall } from "./solarTime";
import type { Pillar } from "./tymeAdapter";

export const AVOIDABLE = ["kong_wang", "men_po", "ji_xing", "fu_fan_yin"] as const;
export type Avoidable = (typeof AVOIDABLE)[number];

export interface HourCriteria {
  /** The palace holds one of these doors. Empty: any door, or none. */
  doors: readonly QimenDoor[];
  /** The palace has one of these on the heaven plate, the center's borrowed stem included. Empty: any stem. */
  stems: readonly Stem[];
  /** The palace is this one. Null: any outer palace. */
  palace: PalaceNumber | null;
  /** `fu_fan_yin` rules out the whole chart; the others rule out a palace. */
  avoid: readonly Avoidable[];
}

export interface HourMatch {
  window: ShiChenWindow;
  /** Civil date the hour is listed under: that of the window's middle. */
  date: CivilDate;
  dayPillar: Pillar;
  hourPillar: Pillar;
  dun: QimenPlate["dun"];
  ju: number;
  palaces: QimenPalace[];
}

export interface HourSearchInput {
  start: CivilDate;
  days: number;
  criteria: HourCriteria;
  place: PlaceOptions;
  /** Keep only hours whose middle falls from 07:00 to 21:00 local time. */
  daytimeOnly?: boolean;
  /** Hours ending at or before this instant are dropped. */
  notBeforeEpochMs?: number;
}

/** Outer palaces that meet every condition. The center is never offered, because it has no direction. */
export function matchingPalaces(plate: QimenPlate, { doors, stems, palace, avoid }: HourCriteria): QimenPalace[] {
  if (avoid.includes("fu_fan_yin") && (plate.starFuYin || plate.starFanYin)) return [];
  return PALACES.filter((p) => p !== 5 && (palace === null || p === palace)).map((p) => plate.palaces[p]).filter((c) =>
    (!doors.length || (c.door !== null && doors.includes(c.door)))
    && (!stems.length || c.heavenStems.some((s) => stems.includes(s)))
    && !(avoid.includes("kong_wang") && c.kongWang)
    && !(avoid.includes("men_po") && c.menPo)
    && !(avoid.includes("ji_xing") && c.jiXing.length > 0));
}

export function searchHours({ start, days, criteria, place, daytimeOnly, notBeforeEpochMs }: HourSearchInput): HourMatch[] {
  const out: HourMatch[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(Date.UTC(start.year, start.month - 1, start.day + i));
    const windows = shiChenWindows({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }, {
      zone: place.zone, longitude: place.longitude, useTrueSolarTime: place.config.use_true_solar_time, dayStart: place.dayStart,
    });
    for (const window of windows) {
      if (notBeforeEpochMs !== undefined && window.endEpochMs <= notBeforeEpochMs) continue;
      const { year, month, day, hour } = instantToWall(window.midEpochMs, place.zone);
      if (daytimeOnly && (hour < 7 || hour >= 21)) continue;
      const { plate, pillars } = castQimen({ epochMs: window.midEpochMs, zone: place.zone, longitude: place.longitude, config: place.config });
      const palaces = matchingPalaces(plate, criteria);
      if (palaces.length) out.push({ window, date: { year, month, day }, dayPillar: pillars.day, hourPillar: pillars.hour, dun: plate.dun, ju: plate.ju, palaces });
    }
  }
  return out;
}
