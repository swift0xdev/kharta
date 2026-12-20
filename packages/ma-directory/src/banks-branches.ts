/**
 * Common Bank Al-Maghrib 3-digit RIB locality/clearing-place codes (`code ville`, digits 4–6 of a 24-digit RIB).
 * Caveat: Some banks assign internal clearing codes or centralize digital accounts (e.g. online-only branches),
 * so treat locality resolution as an informational hint rather than proof of physical branch address.
 */

export interface RibLocalityEntry {
  readonly code: string;
  readonly cityFr: string;
  readonly cityAr: string;
  readonly regionCode: string;
}

export const MOROCCO_RIB_LOCALITIES: readonly RibLocalityEntry[] = [
  { code: "010", cityFr: "Agadir", cityAr: "أكادير", regionCode: "09" },
  { code: "050", cityFr: "Al Hoceima", cityAr: "الحسيمة", regionCode: "01" },
  { code: "110", cityFr: "Azilal", cityAr: "أزيلال", regionCode: "05" },
  { code: "130", cityFr: "Béni Mellal", cityAr: "بني ملال", regionCode: "05" },
  { code: "145", cityFr: "Ben Guerir", cityAr: "بنجرير", regionCode: "07" },
  { code: "150", cityFr: "Benslimane", cityAr: "بن سليمان", regionCode: "06" },
  { code: "160", cityFr: "Berkane", cityAr: "بركان", regionCode: "02" },
  { code: "165", cityFr: "Berrechid", cityAr: "برشيد", regionCode: "06" },
  { code: "180", cityFr: "Dakhla", cityAr: "الداخلة", regionCode: "12" },
  { code: "190", cityFr: "Chefchaouen", cityAr: "شفشاون", regionCode: "01" },
  { code: "210", cityFr: "Errachidia", cityAr: "الرشيدية", regionCode: "08" },
  { code: "230", cityFr: "El Jadida", cityAr: "الجديدة", regionCode: "06" },
  { code: "240", cityFr: "El Kelâa des Sraghna", cityAr: "قلعة السراغنة", regionCode: "07" },
  { code: "250", cityFr: "Essaouira", cityAr: "الصويرة", regionCode: "07" },
  { code: "270", cityFr: "Fès", cityAr: "فاس", regionCode: "03" },
  { code: "290", cityFr: "Guelmim", cityAr: "كلميم", regionCode: "10" },
  { code: "305", cityFr: "Ifrane", cityAr: "إفران", regionCode: "03" },
  { code: "310", cityFr: "Inezgane", cityAr: "إنزكان", regionCode: "09" },
  { code: "330", cityFr: "Kénitra", cityAr: "القنيطرة", regionCode: "04" },
  { code: "340", cityFr: "Khémisset", cityAr: "الخميسات", regionCode: "04" },
  { code: "345", cityFr: "Khénifra", cityAr: "خنيفرة", regionCode: "05" },
  { code: "350", cityFr: "Khouribga", cityAr: "خريبكة", regionCode: "05" },
  { code: "400", cityFr: "Laâyoune", cityAr: "العيون", regionCode: "11" },
  { code: "410", cityFr: "Larache", cityAr: "العرائش", regionCode: "01" },
  { code: "450", cityFr: "Marrakech", cityAr: "مراكش", regionCode: "07" },
  { code: "480", cityFr: "Meknès", cityAr: "مكناس", regionCode: "03" },
  { code: "510", cityFr: "Mohammedia", cityAr: "المحمدية", regionCode: "06" },
  { code: "530", cityFr: "Nador", cityAr: "الناظور", regionCode: "02" },
  { code: "550", cityFr: "Ouarzazate", cityAr: "ورزازات", regionCode: "08" },
  { code: "570", cityFr: "Oujda", cityAr: "وجدة", regionCode: "02" },
  { code: "610", cityFr: "Safi", cityAr: "آسفي", regionCode: "07" },
  { code: "620", cityFr: "Salé", cityAr: "سلا", regionCode: "04" },
  { code: "630", cityFr: "Sefrou", cityAr: "صفرو", regionCode: "03" },
  { code: "640", cityFr: "Tanger", cityAr: "طنجة", regionCode: "01" },
  { code: "650", cityFr: "Settat", cityAr: "سطات", regionCode: "06" },
  { code: "680", cityFr: "Tan-Tan", cityAr: "طانطان", regionCode: "10" },
  { code: "690", cityFr: "Taroudant", cityAr: "تارودانت", regionCode: "09" },
  { code: "700", cityFr: "Taza", cityAr: "تازة", regionCode: "03" },
  { code: "710", cityFr: "Témara", cityAr: "تمارة", regionCode: "04" },
  { code: "720", cityFr: "Tétouan", cityAr: "تطوان", regionCode: "01" },
  { code: "750", cityFr: "Tiznit", cityAr: "تيزنيت", regionCode: "09" },
  { code: "780", cityFr: "Casablanca", cityAr: "الدار البيضاء", regionCode: "06" },
  { code: "810", cityFr: "Rabat", cityAr: "الرباط", regionCode: "04" },
];

const LOCALITY_MAP = new Map(MOROCCO_RIB_LOCALITIES.map((l) => [l.code, l]));

export function lookupRibLocality(branchCode: string): RibLocalityEntry | null {
  const clean = branchCode.replace(/\D/g, "").padStart(3, "0").slice(-3);
  return LOCALITY_MAP.get(clean) ?? null;
}
