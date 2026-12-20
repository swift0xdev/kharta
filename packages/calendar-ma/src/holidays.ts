/**
 * Official Moroccan national (fixed) and religious (Hijri-lunar) public holidays.
 * Includes Yennayer / Amazigh New Year (14 January, official paid holiday since 2024).
 */

import { formatIsoDate, gregorianToHijri, gregorianToJdn, hijriToGregorian, jdnToGregorian } from "./hijri.js";

export type HolidayCategory = "national" | "religious";

export interface MoroccanHoliday {
  readonly id: string;
  readonly date: string; // YYYY-MM-DD
  readonly nameFr: string;
  readonly nameAr: string;
  readonly nameEn: string;
  readonly category: HolidayCategory;
  readonly durationDays: number;
  readonly isEstimatedLunar: boolean;
  readonly notes?: string;
}

interface FixedHolidayDef {
  readonly id: string;
  readonly month: number;
  readonly day: number;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly nameEn: string;
  readonly sinceYear?: number;
  readonly notes?: string;
}

export const FIXED_MOROCCAN_HOLIDAYS: readonly FixedHolidayDef[] = [
  { id: "new-year", month: 1, day: 1, nameFr: "Jour de l'An", nameAr: "رأس السنة الميلادية", nameEn: "New Year's Day" },
  { id: "manifesto", month: 1, day: 11, nameFr: "Manifeste de l'Indépendance", nameAr: "ذكرى تقديم وثيقة الاستقلال", nameEn: "Proclamation of Independence" },
  { id: "yennayer", month: 1, day: 14, nameFr: "Nouvel An Amazigh (Id Yennayer)", nameAr: "رأس السنة الأمازيغية (إيض يناير)", nameEn: "Amazigh New Year (Yennayer)", sinceYear: 2024, notes: "Official paid national holiday since January 2024." },
  { id: "labour-day", month: 5, day: 1, nameFr: "Fête du Travail", nameAr: "عيد الشغل", nameEn: "Labour Day" },
  { id: "throne-day", month: 7, day: 30, nameFr: "Fête du Trône", nameAr: "عيد العرش", nameEn: "Throne Day" },
  { id: "oued-ed-dahab", month: 8, day: 14, nameFr: "Allégeance Oued Ed-Dahab", nameAr: "ذكرى استرجاع وادي الذهب", nameEn: "Oued Ed-Dahab Day" },
  { id: "revolution-day", month: 8, day: 20, nameFr: "Révolution du Roi et du Peuple", nameAr: "ذكرى ثورة الملك والشعب", nameEn: "Revolution of the King and the People" },
  { id: "youth-day", month: 8, day: 21, nameFr: "Fête de la Jeunesse", nameAr: "عيد الشباب", nameEn: "Youth Day" },
  { id: "green-march", month: 11, day: 6, nameFr: "Marche Verte", nameAr: "ذكرى المسيرة الخضراء", nameEn: "Green March Day" },
  { id: "independence", month: 11, day: 18, nameFr: "Fête de l'Indépendance", nameAr: "عيد الاستقلال", nameEn: "Independence Day" },
];

interface LunarHolidayDef {
  readonly id: string;
  readonly hMonth: number;
  readonly hDay: number;
  readonly durationDays: number;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly nameEn: string;
}

const LUNAR_HOLIDAYS: readonly LunarHolidayDef[] = [
  { id: "muharram-1", hMonth: 1, hDay: 1, durationDays: 1, nameFr: "1er Mouharram (Nouvel An Hégirien)", nameAr: "فاتح محرم (رأس السنة الهجرية)", nameEn: "Islamic New Year (1st Muharram)" },
  { id: "mawlid", hMonth: 3, hDay: 12, durationDays: 2, nameFr: "Aïd Al-Mawlid Annabawi", nameAr: "عيد المولد النبوي الشريف", nameEn: "Mawlid al-Nabi (Prophet's Birthday)" },
  { id: "eid-al-fitr", hMonth: 10, hDay: 1, durationDays: 2, nameFr: "Aïd Al-Fitr", nameAr: "عيد الفطر", nameEn: "Eid al-Fitr" },
  { id: "eid-al-adha", hMonth: 12, hDay: 10, durationDays: 2, nameFr: "Aïd Al-Adha", nameAr: "عيد الأضحى", nameEn: "Eid al-Adha" },
];

/**
 * Generate all fixed national and estimated lunar religious holidays occurring in a Gregorian year.
 * Religious dates include `isEstimatedLunar: true` since Morocco confirms moon sightings officially.
 * Note: For private-sector multi-day Eids, Morocco grants 2 days (public sector often observes 2–3 days).
 */
export function getMoroccanHolidays(year: number): MoroccanHoliday[] {
  const holidays: MoroccanHoliday[] = [];

  for (const def of FIXED_MOROCCAN_HOLIDAYS) {
    if (def.sinceYear && year < def.sinceYear) continue;
    holidays.push({
      id: def.id,
      date: formatIsoDate({ year, month: def.month, day: def.day }),
      nameFr: def.nameFr,
      nameAr: def.nameAr,
      nameEn: def.nameEn,
      category: "national",
      durationDays: 1,
      isEstimatedLunar: false,
      ...(def.notes ? { notes: def.notes } : {}),
    });
  }

  // Span possible Hijri years overlapping Gregorian `year`
  const hStart = gregorianToHijri(year, 1, 1).year;
  const hEnd = gregorianToHijri(year, 12, 31).year;
  for (let hy = hStart; hy <= hEnd; hy++) {
    for (const def of LUNAR_HOLIDAYS) {
      const g = hijriToGregorian(hy, def.hMonth, def.hDay);
      if (g.year === year) {
        holidays.push({
          id: `${def.id}-${hy}`,
          date: formatIsoDate(g),
          nameFr: def.nameFr,
          nameAr: def.nameAr,
          nameEn: def.nameEn,
          category: "religious",
          durationDays: def.durationDays,
          isEstimatedLunar: true,
          notes: "Tabular astronomical estimate (±1 day subject to official Ministry of Habous moon sighting).",
        });
      }
    }
  }

  holidays.sort((a, b) => a.date.localeCompare(b.date));
  return holidays;
}

/** Expand multi-day holidays (e.g. Eid al-Fitr / Eid al-Adha / Mawlid) into a set of ISO date keys. */
export function getHolidayDateSet(year: number): Set<string> {
  const set = new Set<string>();
  const list = [
    ...getMoroccanHolidays(year - 1),
    ...getMoroccanHolidays(year),
    ...getMoroccanHolidays(year + 1),
  ];
  for (const h of list) {
    const [y, m, d] = h.date.split("-").map(Number);
    if (!y || !m || !d) continue;
    const baseJdn = gregorianToJdn(y, m, d);
    for (let offset = 0; offset < h.durationDays; offset++) {
      const gd = jdnToGregorian(baseJdn + offset);
      if (gd.year === year) set.add(formatIsoDate(gd));
    }
  }
  return set;
}

/** Return the next Moroccan holiday on or after `isoDate`. */
export function nextMoroccanHoliday(isoDate: string): MoroccanHoliday | null {
  const year = Number(isoDate.slice(0, 4));
  if (!Number.isFinite(year)) return null;
  const candidates = [...getMoroccanHolidays(year), ...getMoroccanHolidays(year + 1)];
  return candidates.find((h) => h.date >= isoDate) ?? null;
}

/** Check whether a given ISO date falls approximately within Ramadan (Hijri month 9). */
export function isRamadanDate(isoDate: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!m?.[1] || !m[2] || !m[3]) return false;
  return gregorianToHijri(Number(m[1]), Number(m[2]), Number(m[3])).month === 9;
}
