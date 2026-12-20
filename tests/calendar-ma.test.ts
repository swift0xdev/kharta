import { describe, expect, test } from "bun:test";
import {
  addMoroccanBusinessDays,
  countMoroccanBusinessDaysBetween,
  estimateCodSettlement,
  formatHijriLabel,
  formatIsoDate,
  formatMoroccanGregorian,
  getMoroccanHolidays,
  getMoroccanWorkingHoursNote,
  gregorianToHijri,
  gregorianToJdn,
  hijriToGregorian,
  isHijriLeapYear,
  isMoroccanWorkingDay,
  isoWeekdayFromJdn,
  jdnToGregorian,
  nextMoroccanHoliday,
  nextMoroccanWorkingDay,
  parseIsoDate,
} from "../packages/calendar-ma/src/index.js";

describe("@kharta/calendar-ma — Hijri ↔ Gregorian", () => {
  test("JDN and Gregorian conversions round-trip cleanly", () => {
    const jdn = gregorianToJdn(2024, 1, 1);
    expect(isoWeekdayFromJdn(jdn)).toBe(0); // Monday
    expect(jdnToGregorian(jdn)).toEqual({ year: 2024, month: 1, day: 1 });
    expect(formatIsoDate({ year: 2026, month: 12, day: 20 })).toBe("2026-12-20");
    expect(parseIsoDate("2026-02-30")).toBeNull();
    expect(parseIsoDate("2024-02-29")).toEqual({ year: 2024, month: 2, day: 29 });
  });

  test("Hijri round-trips across multiple years and labels in FR/EN/AR", () => {
    const samples = [
      { year: 2024, month: 1, day: 14 },
      { year: 2025, month: 6, day: 15 },
      { year: 2026, month: 12, day: 20 },
    ];
    for (const d of samples) {
      const h = gregorianToHijri(d.year, d.month, d.day);
      const back = hijriToGregorian(h.year, h.month, h.day);
      expect(back).toEqual(d);
    }
    const h = gregorianToHijri(2026, 12, 20);
    expect(formatHijriLabel(h, "fr").length).toBeGreaterThan(5);
    expect(formatHijriLabel(h, "ar")).toContain("هـ");
    expect(formatHijriLabel(h, "en")).toContain("AH");
    expect(formatMoroccanGregorian({ year: 2026, month: 8, day: 20 }, "ar")).toContain("غشت");
    expect(typeof isHijriLeapYear(1447)).toBe("boolean");
  });
});

describe("@kharta/calendar-ma — Moroccan Public Holidays & SLA", () => {
  test("includes Yennayer (14 Jan) from 2024 onwards and all national/religious holidays", () => {
    const h2023 = getMoroccanHolidays(2023);
    expect(h2023.some((h) => h.id === "yennayer")).toBe(false);

    const h2026 = getMoroccanHolidays(2026);
    expect(h2026.some((h) => h.id === "yennayer" && h.date === "2026-01-14")).toBe(true);
    expect(h2026.some((h) => h.id === "throne-day" && h.date === "2026-07-30")).toBe(true);
    expect(h2026.some((h) => h.id === "green-march" && h.date === "2026-11-06")).toBe(true);
    expect(h2026.some((h) => h.id === "independence" && h.date === "2026-11-18")).toBe(true);
    expect(h2026.filter((h) => h.category === "religious").length).toBeGreaterThanOrEqual(4);
    expect(h2026.filter((h) => h.category === "religious").every((h) => h.isEstimatedLunar)).toBe(true);
  });

  test("skips weekends and Moroccan holidays in business-day SLA calculations", () => {
    // 2026-01-14 is Wednesday (Yennayer)
    expect(isMoroccanWorkingDay("2026-01-14")).toBe(false);
    expect(nextMoroccanWorkingDay("2026-01-14")).toBe("2026-01-15");
    expect(addMoroccanBusinessDays("2026-01-13", 2)).toBe("2026-01-16");

    // Saturday handling (2026-12-19 is Saturday, 2026-12-20 is Sunday)
    expect(isMoroccanWorkingDay("2026-12-19", { includeSaturday: false })).toBe(false);
    expect(isMoroccanWorkingDay("2026-12-19", { includeSaturday: true })).toBe(true);
    expect(isMoroccanWorkingDay("2026-12-20", { includeSaturday: true })).toBe(false);

    expect(countMoroccanBusinessDaysBetween("2026-01-12", "2026-01-16")).toBe(3); // Tue, Thu, Fri (skips Wed Yennayer)
    expect(nextMoroccanHoliday("2026-07-01")?.id).toBe("throne-day");
  });

  test("estimates COD payout schedules and working hours", () => {
    const t2 = estimateCodSettlement("2026-12-18", "t_plus_2"); // Fri -> skips Sat/Sun -> Tue
    expect(t2.settlementDate).toBe("2026-12-22");
    expect(t2.businessDaysElapsed).toBe(2);

    const fri = estimateCodSettlement("2026-12-14", "weekly_friday");
    expect(fri.settlementDate).toBe("2026-12-18");

    const hrs = getMoroccanWorkingHoursNote("2026-12-21");
    expect(hrs.isWorkingDay).toBe(true);
    expect(hrs.adminHours).toContain("08:30");

    const closed = getMoroccanWorkingHoursNote("2026-12-20");
    expect(closed.isWorkingDay).toBe(false);
    expect(closed.bankHours).toBe("Closed");
  });
});
