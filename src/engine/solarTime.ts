/**
 * Time handling (docs/DOMAIN_ENGINE_SPEC.md §1).
 * Wall time + IANA zone → UTC instant (Luxon, historical rules) → True Solar Time / Beijing wall time.
 * Pure: never reads the clock.
 */
import { DateTime } from "luxon";

export interface WallTime {
  year: number;
  month: number; // 1–12
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export interface InstantResult {
  /** Milliseconds since epoch (UTC). */
  epochMs: number;
  /** Offset in minutes that applied at this instant in `zone` (includes DST). */
  offsetMinutes: number;
  /** True when the wall time does not exist (DST spring-forward gap) and was shifted forward. */
  shiftedFromGap: boolean;
}

/**
 * Fixed UTC+8, the frame tyme4ts computes solar terms in (DOMAIN §0).
 * Deliberately NOT "Asia/Shanghai": that zone observed DST in 1986–1991.
 */
export const BEIJING_ZONE = "UTC+8";

function assertZone(zone: string): void {
  if (!DateTime.local().setZone(zone).isValid) throw new Error(`Invalid IANA zone: ${zone}`);
}

/** Convert a local wall time in `zone` to a UTC instant. */
export function wallToInstant(wall: WallTime, zone: string): InstantResult {
  assertZone(zone);
  const dt = DateTime.fromObject(
    { year: wall.year, month: wall.month, day: wall.day, hour: wall.hour, minute: wall.minute, second: wall.second },
    { zone },
  );
  if (!dt.isValid) throw new Error(`Invalid wall time: ${dt.invalidExplanation ?? dt.invalidReason}`);
  // Luxon moves non-existent times forward; detect by round-tripping the wall fields.
  const shiftedFromGap = dt.hour !== wall.hour || dt.minute !== wall.minute || dt.day !== wall.day;
  return { epochMs: dt.toMillis(), offsetMinutes: dt.offset, shiftedFromGap };
}

/** Wall time of an instant in a zone. */
export function instantToWall(epochMs: number, zone: string): WallTime {
  assertZone(zone);
  const dt = DateTime.fromMillis(epochMs, { zone });
  return { year: dt.year, month: dt.month, day: dt.day, hour: dt.hour, minute: dt.minute, second: dt.second };
}

export function offsetMinutesAt(epochMs: number, zone: string): number {
  assertZone(zone);
  return DateTime.fromMillis(epochMs, { zone }).offset;
}

/** Equation of Time in minutes for a day of the year (1–366). Spec §1.2 approximation (±~1 min). */
export function equationOfTimeMinutes(dayOfYear: number): number {
  const B = ((360 / 365) * (dayOfYear - 81) * Math.PI) / 180;
  return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
}

export interface TrueSolarTimeResult {
  wall: WallTime;
  /** Longitude correction + EoT, in minutes (the offset badge value). */
  offsetMinutes: number;
  longitudeCorrectionMinutes: number;
  eotMinutes: number;
}

/**
 * True Solar Time wall clock for an instant at a longitude.
 * Uses the zone's offset at that instant (DST included) as the reference meridian, per spec §1.2.
 */
export function trueSolarTime(epochMs: number, zone: string, longitude: number): TrueSolarTimeResult {
  const local = DateTime.fromMillis(epochMs, { zone });
  const standardMeridian = (local.offset / 60) * 15;
  const longitudeCorrectionMinutes = (longitude - standardMeridian) * 4;
  const eotMinutes = equationOfTimeMinutes(local.ordinal);
  const offsetMinutes = longitudeCorrectionMinutes + eotMinutes;
  const shifted = local.plus({ milliseconds: Math.round(offsetMinutes * 60_000) });
  return {
    wall: { year: shifted.year, month: shifted.month, day: shifted.day, hour: shifted.hour, minute: shifted.minute, second: shifted.second },
    offsetMinutes,
    longitudeCorrectionMinutes,
    eotMinutes,
  };
}

/** Fixed UTC+8 wall time: what tyme4ts expects for solar-term comparisons. */
export function beijingWall(epochMs: number): WallTime {
  return instantToWall(epochMs, BEIJING_ZONE);
}

/** "+12 min" / "−3 min" style badge text. */
export function formatOffsetBadge(minutes: number): string {
  const m = Math.round(minutes);
  if (m === 0) return "±0 min";
  return `${m > 0 ? "+" : "−"}${Math.abs(m)} min`;
}
