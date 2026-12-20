/**
 * Tabular Islamic (Hijri) ↔ Gregorian calendar converter (arithmetic civil Kuwaiti/Umm al-Qura style).
 * Note: Official Moroccan religious dates (Ramadan, Eid al-Fitr, Eid al-Adha, 1st Muharram, Mawlid)
 * are announced by the Ministry of Habous and Islamic Affairs following local moon sighting,
 * so calculated dates may differ by ±1 day.
 */

export interface HijriDate {
  readonly year: number;
  readonly month: number; // 1..12
  readonly day: number; // 1..30
  readonly monthNameFr: string;
  readonly monthNameEn: string;
  readonly monthNameAr: string;
}

export interface GregorianDate {
  readonly year: number;
  readonly month: number; // 1..12
  readonly day: number; // 1..31
}

export const HIJRI_MONTHS: readonly { readonly fr: string; readonly en: string; readonly ar: string }[] = [
  { fr: "Mouharram", en: "Muharram", ar: "محرم" },
  { fr: "Safar", en: "Safar", ar: "صفر" },
  { fr: "Rabia al-Awwal", en: "Rabi' al-Awwal", ar: "ربيع الأول" },
  { fr: "Rabia ath-Thani", en: "Rabi' al-Thani", ar: "ربيع الثاني" },
  { fr: "Joumada al-Oula", en: "Jumada al-Ula", ar: "جمادى الأولى" },
  { fr: "Joumada ath-Thania", en: "Jumada al-Thani", ar: "جمادى الثانية" },
  { fr: "Rajab", en: "Rajab", ar: "رجب" },
  { fr: "Chaâbane", en: "Sha'ban", ar: "شعبان" },
  { fr: "Ramadan", en: "Ramadan", ar: "رمضان" },
  { fr: "Chawwal", en: "Shawwal", ar: "شوال" },
  { fr: "Dhou al-Qi'da", en: "Dhu al-Qi'dah", ar: "ذو القعدة" },
  { fr: "Dhou al-Hijja", en: "Dhu al-Hijjah", ar: "ذو الحجة" },
];

export const MOROCCAN_GREGORIAN_MONTHS_FR = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
] as const;

export const MOROCCAN_GREGORIAN_MONTHS_AR = [
  "يناير", "فبراير", "مارس", "أبريل", "ماي", "يونيو",
  "يوليوز", "غشت", "شتنبر", "أكتوبر", "نونبر", "دجنبر",
] as const;

/** Fliegel–Van Flandern Gregorian date to integer Julian Day Number (JDN). */
export function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/** Integer Julian Day Number (JDN) to Gregorian calendar date. */
export function jdnToGregorian(jdn: number): GregorianDate {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  return { year, month, day };
}

/** Tabular Islamic calendar leap year (11 leap years in 30-year cycle). */
export function isHijriLeapYear(hYear: number): boolean {
  return ((11 * hYear + 14) % 30) < 11;
}

export function hijriDaysInMonth(hYear: number, hMonth: number): number {
  if (hMonth % 2 === 1) return 30;
  if (hMonth === 12 && isHijriLeapYear(hYear)) return 30;
  return 29;
}

/** Civil tabular Hijri date to JDN (epoch: 1 Muharram 1 AH = JDN 1948440, July 16 622 CE Julian). */
export function hijriToJdn(year: number, month: number, day: number): number {
  return (
    day +
    Math.ceil(29.5 * (month - 1)) +
    (year - 1) * 354 +
    Math.floor((3 + 11 * year) / 30) +
    1948440 -
    1
  );
}

/** JDN to civil tabular Hijri date. */
export function jdnToHijri(jdn: number): HijriDate {
  const jd = Math.floor(jdn);
  const l0 = jd - 1948440 + 10632;
  const n = Math.floor((l0 - 1) / 10631);
  const l1 = l0 - 10631 * n + 354;
  const j =
    Math.floor((10985 - l1) / 5316) * Math.floor((50 * l1) / 17719) +
    Math.floor(l1 / 5670) * Math.floor((43 * l1) / 15238);
  const l2 =
    l1 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l2) / 709);
  const day = l2 - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  const meta = HIJRI_MONTHS[month - 1] ?? HIJRI_MONTHS[0]!;
  return {
    year,
    month,
    day,
    monthNameFr: meta.fr,
    monthNameEn: meta.en,
    monthNameAr: meta.ar,
  };
}

export function gregorianToHijri(year: number, month: number, day: number): HijriDate {
  return jdnToHijri(gregorianToJdn(year, month, day));
}

export function hijriToGregorian(year: number, month: number, day: number): GregorianDate {
  return jdnToGregorian(hijriToJdn(year, month, day));
}

export function formatIsoDate(d: GregorianDate): string {
  return `${String(d.year).padStart(4, "0")}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;
}

export function parseIsoDate(iso: string): GregorianDate | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m?.[1] || !m[2] || !m[3]) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const check = jdnToGregorian(gregorianToJdn(year, month, day));
  if (check.year !== year || check.month !== month || check.day !== day) return null;
  return { year, month, day };
}

export function formatHijriLabel(h: HijriDate, lang: "fr" | "en" | "ar" = "fr"): string {
  if (lang === "ar") return `${h.day} ${h.monthNameAr} ${h.year} هـ`;
  if (lang === "en") return `${h.day} ${h.monthNameEn} ${h.year} AH`;
  return `${h.day} ${h.monthNameFr} ${h.year}`;
}

export function formatMoroccanGregorian(d: GregorianDate, lang: "fr" | "ar" = "fr"): string {
  if (lang === "ar") {
    return `${d.day} ${MOROCCAN_GREGORIAN_MONTHS_AR[d.month - 1] ?? ""} ${d.year}`;
  }
  return `${d.day} ${MOROCCAN_GREGORIAN_MONTHS_FR[d.month - 1] ?? ""} ${d.year}`;
}
