/**
 * Comprehensive Moroccan CNIE / CIN issuing-prefecture/province series registry.
 * Reflects commonly documented DGSN prefix series with Arabic/French labels and region codes.
 * Note: Citizens retain their initial series prefix when moving; this indicates issuing office only.
 */

export interface CinSeriesEntry {
  readonly prefix: string;
  readonly cityFr: string;
  readonly cityAr: string;
  readonly regionCode: string;
  readonly note?: string;
}

export const MOROCCO_CIN_SERIES: readonly CinSeriesEntry[] = [
  { prefix: "A", cityFr: "Rabat", cityAr: "الرباط", regionCode: "04" },
  { prefix: "AA", cityFr: "Rabat", cityAr: "الرباط", regionCode: "04" },
  { prefix: "AB", cityFr: "Salé", cityAr: "سلا", regionCode: "04" },
  { prefix: "AC", cityFr: "Rabat", cityAr: "الرباط", regionCode: "04" },
  { prefix: "AD", cityFr: "Skhirate-Témara", cityAr: "الصخيرات تمارة", regionCode: "04" },
  { prefix: "AE", cityFr: "Salé", cityAr: "سلا", regionCode: "04" },
  { prefix: "AG", cityFr: "Rabat", cityAr: "الرباط", regionCode: "04" },
  { prefix: "AJ", cityFr: "Rabat", cityAr: "الرباط", regionCode: "04" },
  { prefix: "AS", cityFr: "Salé", cityAr: "سلا", regionCode: "04" },
  { prefix: "AY", cityFr: "Salé-Al Jadida", cityAr: "سلا الجديدة", regionCode: "04" },
  { prefix: "B", cityFr: "Casablanca", cityAr: "الدار البيضاء", regionCode: "06" },
  { prefix: "BA", cityFr: "Casablanca (Anfa)", cityAr: "الدار البيضاء أنفا", regionCode: "06" },
  { prefix: "BB", cityFr: "Casablanca (Hay Mohammadi)", cityAr: "الدار البيضاء الحي المحمدي", regionCode: "06" },
  { prefix: "BC", cityFr: "Casablanca (Al Fida)", cityAr: "الدار البيضاء الفداء", regionCode: "06" },
  { prefix: "BE", cityFr: "Casablanca (Anfa)", cityAr: "الدار البيضاء أنفا", regionCode: "06" },
  { prefix: "BF", cityFr: "Casablanca (Mers Sultan)", cityAr: "الدار البيضاء مرس السلطان", regionCode: "06" },
  { prefix: "BH", cityFr: "Casablanca (Aïn Sebaâ)", cityAr: "الدار البيضاء عين السبع", regionCode: "06" },
  { prefix: "BJ", cityFr: "Casablanca (Hay Hassani)", cityAr: "الدار البيضاء الحي الحسني", regionCode: "06" },
  { prefix: "BK", cityFr: "Casablanca (Aïn Chock)", cityAr: "الدار البيضاء عين الشق", regionCode: "06" },
  { prefix: "BL", cityFr: "Casablanca (Ben M'sick)", cityAr: "الدار البيضاء بن مسيك", regionCode: "06" },
  { prefix: "BM", cityFr: "Casablanca (Moulay Rachid)", cityAr: "الدار البيضاء مولاي رشيد", regionCode: "06" },
  { prefix: "BW", cityFr: "Casablanca (Sidi Bernoussi)", cityAr: "الدار البيضاء سيدي البرنوصي", regionCode: "06" },
  { prefix: "C", cityFr: "Fès", cityAr: "فاس", regionCode: "03" },
  { prefix: "CB", cityFr: "Sefrou", cityAr: "صفرو", regionCode: "03" },
  { prefix: "CD", cityFr: "Fès", cityAr: "فاس", regionCode: "03" },
  { prefix: "CN", cityFr: "Boulemane", cityAr: "بولمان", regionCode: "03" },
  { prefix: "D", cityFr: "Meknès", cityAr: "مكناس", regionCode: "03" },
  { prefix: "DA", cityFr: "Ifrane / Azrou", cityAr: "إفران / أزرو", regionCode: "03" },
  { prefix: "DB", cityFr: "Azrou", cityAr: "أزرو", regionCode: "03" },
  { prefix: "DC", cityFr: "Moulay Idriss Zerhoun", cityAr: "مولاي إدريس زرهون", regionCode: "03" },
  { prefix: "DJ", cityFr: "El Hajeb", cityAr: "الحاجب", regionCode: "03" },
  { prefix: "DN", cityFr: "Meknès (Al Menzeh)", cityAr: "مكناس المنزه", regionCode: "03" },
  { prefix: "DO", cityFr: "Meknès", cityAr: "مكناس", regionCode: "03" },
  { prefix: "E", cityFr: "Marrakech", cityAr: "مراكش", regionCode: "07" },
  { prefix: "EA", cityFr: "Ben Guerir / Rehamna", cityAr: "بنجرير / الرحامنة", regionCode: "07" },
  { prefix: "EC", cityFr: "Chichaoua", cityAr: "شيشاوة", regionCode: "07" },
  { prefix: "EE", cityFr: "Marrakech", cityAr: "مراكش", regionCode: "07" },
  { prefix: "EF", cityFr: "Marrakech (Guéliz)", cityAr: "مراكش جليز", regionCode: "07" },
  { prefix: "F", cityFr: "Oujda", cityAr: "وجدة", regionCode: "02" },
  { prefix: "FA", cityFr: "Berkane", cityAr: "بركان", regionCode: "02" },
  { prefix: "FB", cityFr: "Taourirt", cityAr: "تاوريرت", regionCode: "02" },
  { prefix: "FC", cityFr: "El Aïoun Sidi Mellouk", cityAr: "العيون سيدي ملوك", regionCode: "02" },
  { prefix: "FH", cityFr: "Jerada", cityAr: "جرادة", regionCode: "02" },
  { prefix: "FL", cityFr: "Bouarfa / Figuig", cityAr: "بوعرفة / فكيك", regionCode: "02" },
  { prefix: "G", cityFr: "Kénitra", cityAr: "القنيطرة", regionCode: "04" },
  { prefix: "GA", cityFr: "Sidi Slimane", cityAr: "سيدي سليمان", regionCode: "04" },
  { prefix: "GB", cityFr: "Souk El Arbaa", cityAr: "سوق الأربعاء", regionCode: "04" },
  { prefix: "GK", cityFr: "Sidi Kacem", cityAr: "سيدي قاسم", regionCode: "04" },
  { prefix: "GM", cityFr: "Ouazzane", cityAr: "وزان", regionCode: "01" },
  { prefix: "GN", cityFr: "Kénitra", cityAr: "القنيطرة", regionCode: "04" },
  { prefix: "GY", cityFr: "Kénitra", cityAr: "القنيطرة", regionCode: "04" },
  { prefix: "H", cityFr: "Safi", cityAr: "آسفي", regionCode: "07" },
  { prefix: "HA", cityFr: "Youssoufia", cityAr: "اليوسفية", regionCode: "07" },
  { prefix: "HH", cityFr: "Safi", cityAr: "آسفي", regionCode: "07" },
  { prefix: "I", cityFr: "Béni Mellal", cityAr: "بني ملال", regionCode: "05" },
  { prefix: "IA", cityFr: "Azilal", cityAr: "أزيلال", regionCode: "05" },
  { prefix: "IB", cityFr: "Fquih Ben Salah", cityAr: "الفقيه بن صالح", regionCode: "05" },
  { prefix: "IC", cityFr: "Kasba Tadla", cityAr: "قصبة تادلة", regionCode: "05" },
  { prefix: "ID", cityFr: "Souk Sebt", cityAr: "سوق السبت", regionCode: "05" },
  { prefix: "IE", cityFr: "Demnate", cityAr: "دمنات", regionCode: "05" },
  { prefix: "J", cityFr: "Agadir", cityAr: "أكادير", regionCode: "09" },
  { prefix: "JA", cityFr: "Guelmim", cityAr: "كلميم", regionCode: "10" },
  { prefix: "JB", cityFr: "Inezgane-Aït Melloul", cityAr: "إنزكان آيت ملول", regionCode: "09" },
  { prefix: "JC", cityFr: "Taroudant", cityAr: "تارودانت", regionCode: "09" },
  { prefix: "JD", cityFr: "Tiznit", cityAr: "تيزنيت", regionCode: "09" },
  { prefix: "JE", cityFr: "Sidi Ifni", cityAr: "سيدي إفني", regionCode: "10" },
  { prefix: "JF", cityFr: "Tan-Tan", cityAr: "طانطان", regionCode: "10" },
  { prefix: "JH", cityFr: "Chtouka-Aït Baha", cityAr: "اشتوكة آيت باها", regionCode: "09" },
  { prefix: "JK", cityFr: "Agadir Ida-Outanane", cityAr: "أكادير إداوتنان", regionCode: "09" },
  { prefix: "JM", cityFr: "Aït Baha", cityAr: "آيت باها", regionCode: "09" },
  { prefix: "JT", cityFr: "Agadir", cityAr: "أكادير", regionCode: "09" },
  { prefix: "K", cityFr: "Tanger", cityAr: "طنجة", regionCode: "01" },
  { prefix: "KA", cityFr: "Assilah", cityAr: "أصيلة", regionCode: "01" },
  { prefix: "KB", cityFr: "Tanger", cityAr: "طنجة", regionCode: "01" },
  { prefix: "L", cityFr: "Tétouan", cityAr: "تطوان", regionCode: "01" },
  { prefix: "LA", cityFr: "Larache", cityAr: "العرائش", regionCode: "01" },
  { prefix: "LB", cityFr: "Ksar El Kebir", cityAr: "القصر الكبير", regionCode: "01" },
  { prefix: "LC", cityFr: "Chefchaouen", cityAr: "شفشاون", regionCode: "01" },
  { prefix: "LE", cityFr: "Martil / M'diq-Fnideq", cityAr: "المضيق الفنيدق", regionCode: "01" },
  { prefix: "M", cityFr: "El Jadida", cityAr: "الجديدة", regionCode: "06" },
  { prefix: "MA", cityFr: "Azemmour / El Jadida", cityAr: "أزمور / الجديدة", regionCode: "06" },
  { prefix: "MC", cityFr: "Sidi Bennour", cityAr: "سيدي بنور", regionCode: "06" },
  { prefix: "MD", cityFr: "Zemamra", cityAr: "الزمامرة", regionCode: "06" },
  { prefix: "ME", cityFr: "El Jadida", cityAr: "الجديدة", regionCode: "06" },
  { prefix: "N", cityFr: "Essaouira", cityAr: "الصويرة", regionCode: "07" },
  { prefix: "O", cityFr: "Dakhla / Oued Ed-Dahab", cityAr: "الداخلة", regionCode: "12" },
  { prefix: "OD", cityFr: "Dakhla", cityAr: "الداخلة", regionCode: "12" },
  { prefix: "P", cityFr: "Ouarzazate", cityAr: "ورزازات", regionCode: "08" },
  { prefix: "PA", cityFr: "Tinghir", cityAr: "تنغير", regionCode: "08" },
  { prefix: "PB", cityFr: "Zagora", cityAr: "زاكورة", regionCode: "08" },
  { prefix: "Q", cityFr: "Khouribga", cityAr: "خريبكة", regionCode: "05" },
  { prefix: "QA", cityFr: "Oued Zem", cityAr: "وادي زم", regionCode: "05" },
  { prefix: "R", cityFr: "Al Hoceima", cityAr: "الحسيمة", regionCode: "01" },
  { prefix: "S", cityFr: "Nador", cityAr: "الناظور", regionCode: "02" },
  { prefix: "SA", cityFr: "Driouch / Nador", cityAr: "الدريوش / الناظور", regionCode: "02" },
  { prefix: "SB", cityFr: "Zaio", cityAr: "زايو", regionCode: "02" },
  { prefix: "SH", cityFr: "Laâyoune", cityAr: "العيون", regionCode: "11" },
  { prefix: "SJ", cityFr: "Es-Semara", cityAr: "السمارة", regionCode: "11" },
  { prefix: "SL", cityFr: "Boujdour", cityAr: "بوجدور", regionCode: "11" },
  { prefix: "T", cityFr: "Mohammedia", cityAr: "المحمدية", regionCode: "06" },
  { prefix: "TA", cityFr: "Benslimane", cityAr: "بن سليمان", regionCode: "06" },
  { prefix: "TC", cityFr: "Benslimane / Bouznika", cityAr: "بوزنيقة / بن سليمان", regionCode: "06" },
  { prefix: "TK", cityFr: "Nouaceur / Bouskoura", cityAr: "النواصر / بوسكورة", regionCode: "06" },
  { prefix: "U", cityFr: "Errachidia", cityAr: "الرشيدية", regionCode: "08" },
  { prefix: "UA", cityFr: "Midelt", cityAr: "ميدلت", regionCode: "08" },
  { prefix: "UB", cityFr: "Rissani", cityAr: "الريصاني", regionCode: "08" },
  { prefix: "UC", cityFr: "Erfoud", cityAr: "أرفود", regionCode: "08" },
  { prefix: "V", cityFr: "Khénifra", cityAr: "خنيفرة", regionCode: "05" },
  { prefix: "VA", cityFr: "M'rirt", cityAr: "مريرت", regionCode: "05" },
  { prefix: "VM", cityFr: "Khénifra", cityAr: "خنيفرة", regionCode: "05" },
  { prefix: "W", cityFr: "Settat", cityAr: "سطات", regionCode: "06" },
  { prefix: "WA", cityFr: "Berrechid", cityAr: "برشيد", regionCode: "06" },
  { prefix: "WB", cityFr: "Ben Ahmed", cityAr: "ابن أحمد", regionCode: "06" },
  { prefix: "X", cityFr: "Khémisset", cityAr: "الخميسات", regionCode: "04" },
  { prefix: "XA", cityFr: "Tiflet", cityAr: "تيفلت", regionCode: "04" },
  { prefix: "Y", cityFr: "El Kelâa des Sraghna", cityAr: "قلعة السراغنة", regionCode: "07" },
  { prefix: "Z", cityFr: "Taza", cityAr: "تازة", regionCode: "03" },
  { prefix: "ZG", cityFr: "Guercif", cityAr: "جرسيف", regionCode: "02" },
  { prefix: "ZH", cityFr: "Taounate", cityAr: "تاونات", regionCode: "03" },
  { prefix: "ZT", cityFr: "Taounate", cityAr: "تاونات", regionCode: "03" },
];

const CIN_MAP: ReadonlyMap<string, CinSeriesEntry> = new Map(
  MOROCCO_CIN_SERIES.map((e) => [e.prefix, e])
);

export function lookupCinSeries(prefixOrCin: string): CinSeriesEntry | null {
  const clean = prefixOrCin.toUpperCase().replace(/[^A-Z]/g, "");
  if (!clean) return null;
  if (clean.length >= 2 && CIN_MAP.has(clean.slice(0, 2))) {
    return CIN_MAP.get(clean.slice(0, 2))!;
  }
  return CIN_MAP.get(clean.slice(0, 1)) ?? null;
}
