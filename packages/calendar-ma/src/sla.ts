/**
 * Moroccan business-day SLA engine, working-week checks, and e-commerce COD payout scheduler.
 */

import { formatIsoDate, gregorianToJdn, jdnToGregorian, parseIsoDate } from "./hijri.js";
import { getHolidayDateSet, isRamadanDate } from "./holidays.js";

export interface WorkingDayOptions {
  /** Include Saturday as a working day (common for Moroccan logistics & retail couriers). Default: false (Mon–Fri). */
  readonly includeSaturday?: boolean;
  /** Exclude Moroccan national & estimated religious holidays. Default: true. */
  readonly excludeHolidays?: boolean;
}

/** Day of week where 0=Mon, 1=Tue, ..., 5=Sat, 6=Sun (derived cleanly from JDN). */
export function isoWeekdayFromJdn(jdn: number): number {
  return ((Math.floor(jdn) % 7) + 7) % 7;
}

export function isMoroccanWorkingDay(isoDate: string, options: WorkingDayOptions = {}): boolean {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) throw new Error(`Invalid ISO date: ${isoDate}`);
  const jdn = gregorianToJdn(parsed.year, parsed.month, parsed.day);
  const dow = isoWeekdayFromJdn(jdn); // 0=Mon .. 5=Sat, 6=Sun
  if (dow === 6) return false;
  if (dow === 5 && !options.includeSaturday) return false;
  if (options.excludeHolidays !== false) {
    if (getHolidayDateSet(parsed.year).has(isoDate)) return false;
  }
  return true;
}

export function nextMoroccanWorkingDay(isoDate: string, options: WorkingDayOptions = {}): string {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) throw new Error(`Invalid ISO date: ${isoDate}`);
  let jdn = gregorianToJdn(parsed.year, parsed.month, parsed.day);
  for (let i = 0; i < 30; i++) {
    const cur = formatIsoDate(jdnToGregorian(jdn));
    if (isMoroccanWorkingDay(cur, options)) return cur;
    jdn++;
  }
  return isoDate;
}

export function addMoroccanBusinessDays(
  startIso: string,
  days: number,
  options: WorkingDayOptions = {}
): string {
  const parsed = parseIsoDate(startIso);
  if (!parsed) throw new Error(`Invalid ISO date: ${startIso}`);
  const step = days >= 0 ? 1 : -1;
  let remaining = Math.abs(Math.floor(days));
  let jdn = gregorianToJdn(parsed.year, parsed.month, parsed.day);
  while (remaining > 0) {
    jdn += step;
    const candidate = formatIsoDate(jdnToGregorian(jdn));
    if (isMoroccanWorkingDay(candidate, options)) {
      remaining--;
    }
  }
  return formatIsoDate(jdnToGregorian(jdn));
}

export function countMoroccanBusinessDaysBetween(
  startIso: string,
  endIso: string,
  options: WorkingDayOptions = {}
): number {
  const a = parseIsoDate(startIso);
  const b = parseIsoDate(endIso);
  if (!a || !b) throw new Error("Invalid ISO date range.");
  let jdnA = gregorianToJdn(a.year, a.month, a.day);
  let jdnB = gregorianToJdn(b.year, b.month, b.day);
  const sign = jdnB >= jdnA ? 1 : -1;
  if (sign < 0) [jdnA, jdnB] = [jdnB, jdnA];
  let count = 0;
  for (let jdn = jdnA + 1; jdn <= jdnB; jdn++) {
    if (isMoroccanWorkingDay(formatIsoDate(jdnToGregorian(jdn)), options)) count++;
  }
  return sign * count;
}

export interface CodSettlementEstimate {
  readonly deliveryDate: string;
  readonly settlementDate: string;
  readonly policy: "t_plus_2" | "t_plus_3" | "weekly_friday" | "weekly_monday";
  readonly ramadanHoursNote: string | null;
  readonly businessDaysElapsed: number;
}

/** Compute expected Moroccan Cash-on-Delivery carrier remittance date. */
export function estimateCodSettlement(
  deliveryIso: string,
  policy: CodSettlementEstimate["policy"] = "t_plus_2",
  options: WorkingDayOptions = {}
): CodSettlementEstimate {
  const parsed = parseIsoDate(deliveryIso);
  if (!parsed) throw new Error(`Invalid delivery ISO date: ${deliveryIso}`);

  let settlementDate: string;
  if (policy === "t_plus_2") {
    settlementDate = addMoroccanBusinessDays(deliveryIso, 2, options);
  } else if (policy === "t_plus_3") {
    settlementDate = addMoroccanBusinessDays(deliveryIso, 3, options);
  } else {
    const targetDow = policy === "weekly_monday" ? 0 : 4; // Monday=0, Friday=4
    let jdn = gregorianToJdn(parsed.year, parsed.month, parsed.day) + 1;
    for (let i = 0; i < 14; i++) {
      if (isoWeekdayFromJdn(jdn) === targetDow) break;
      jdn++;
    }
    settlementDate = nextMoroccanWorkingDay(formatIsoDate(jdnToGregorian(jdn)), options);
  }

  return {
    deliveryDate: deliveryIso,
    settlementDate,
    policy,
    ramadanHoursNote: isRamadanDate(deliveryIso)
      ? "Delivery falls in approximate Ramadan period (GMT / 09:00–15:00 public admin hours apply)."
      : null,
    businessDaysElapsed: countMoroccanBusinessDaysBetween(deliveryIso, settlementDate, options),
  };
}

/** Standard Moroccan banking/government daily operating schedule note. */
export function getMoroccanWorkingHoursNote(isoDate: string): {
  readonly isWorkingDay: boolean;
  readonly isRamadanApprox: boolean;
  readonly adminHours: string;
  readonly bankHours: string;
} {
  const working = isMoroccanWorkingDay(isoDate);
  const ramadan = isRamadanDate(isoDate);
  return {
    isWorkingDay: working,
    isRamadanApprox: ramadan,
    adminHours: working ? (ramadan ? "09:00–15:00 (GMT)" : "08:30–16:30 (UTC+1)") : "Closed",
    bankHours: working ? (ramadan ? "09:00–14:30 (GMT)" : "08:15–15:45 (UTC+1)") : "Closed",
  };
}
