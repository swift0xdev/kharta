/**
 * Moroccan vehicle registration plate decoder (prefecture/province codes 1..89),
 * Arabic registration series letters, and special diplomatic/state/WW formats.
 */

export interface PlatePrefectureEntry {
  readonly code: number;
  readonly cityFr: string;
  readonly cityAr: string;
  readonly cityZgh: string;
  readonly regionCode: string;
}

export const MOROCCO_PLATE_CODES: readonly PlatePrefectureEntry[] = [
  { code: 1, cityFr: "Rabat", cityAr: "الرباط", cityZgh: "ⵕⵕⴱⴰⵟ", regionCode: "04" },
  { code: 2, cityFr: "Salé", cityAr: "سلا", cityZgh: "ⵙⵍⴰ", regionCode: "04" },
  { code: 3, cityFr: "Salé-Al Jadida / Sala El Jadida", cityAr: "سلا الجديدة", cityZgh: "ⵙⵍⴰ", regionCode: "04" },
  { code: 4, cityFr: "Skhirate-Témara", cityAr: "الصخيرات تمارة", cityZgh: "ⵜⵎⴰⵔⴰ", regionCode: "04" },
  { code: 5, cityFr: "Khémisset", cityAr: "الخميسات", cityZgh: "ⵅⵎⵉⵙⴰⵜ", regionCode: "04" },
  { code: 6, cityFr: "Casablanca-Anfa", cityAr: "الدار البيضاء أنفا", cityZgh: "ⴰⵏⴼⴰ", regionCode: "06" },
  { code: 7, cityFr: "Casablanca (Hay Mohammadi / Aïn Sebaâ)", cityAr: "الدار البيضاء عين السبع", cityZgh: "ⴰⵏⴼⴰ", regionCode: "06" },
  { code: 8, cityFr: "Casablanca (Hay Hassani / Aïn Chock)", cityAr: "الدار البيضاء الحي الحسني", cityZgh: "ⴰⵏⴼⴰ", regionCode: "06" },
  { code: 9, cityFr: "Casablanca (Ben M'sick)", cityAr: "الدار البيضاء بن مسيك", cityZgh: "ⴰⵏⴼⴰ", regionCode: "06" },
  { code: 10, cityFr: "Casablanca (Moulay Rachid)", cityAr: "الدار البيضاء مولاي رشيد", cityZgh: "ⴰⵏⴼⴰ", regionCode: "06" },
  { code: 11, cityFr: "Casablanca (Al Fida / Mers Sultan)", cityAr: "الدار البيضاء الفداء مرس السلطان", cityZgh: "ⴰⵏⴼⴰ", regionCode: "06" },
  { code: 12, cityFr: "Casablanca (Sidi Bernoussi)", cityAr: "الدار البيضاء سيدي البرنوصي", cityZgh: "ⴰⵏⴼⴰ", regionCode: "06" },
  { code: 13, cityFr: "Mohammedia", cityAr: "المحمدية", cityZgh: "ⵎⵓⵃⵎⵎⴰⴷⵉⵢⴰ", regionCode: "06" },
  { code: 14, cityFr: "Casablanca (Médiouna / Nouaceur)", cityAr: "مديونة / النواصر", cityZgh: "ⴰⵏⴼⴰ", regionCode: "06" },
  { code: 15, cityFr: "Fès (Jdid / Dar Dbibagh)", cityAr: "فاس الجديد", cityZgh: "ⴼⴰⵙ", regionCode: "03" },
  { code: 16, cityFr: "Fès (Médina)", cityAr: "فاس المدينة", cityZgh: "ⴼⴰⵙ", regionCode: "03" },
  { code: 17, cityFr: "Fès (Zouagha / Moulay Yaâcoub)", cityAr: "زواغة مولاي يعقوب", cityZgh: "ⴼⴰⵙ", regionCode: "03" },
  { code: 18, cityFr: "Sefrou", cityAr: "صفرو", cityZgh: "ⵚⴼⵕⵓ", regionCode: "03" },
  { code: 19, cityFr: "Boulemane", cityAr: "بولمان", cityZgh: "ⴱⵓⵍⵎⴰⵏ", regionCode: "03" },
  { code: 20, cityFr: "Meknès (Al Menzeh)", cityAr: "مكناس المنزه", cityZgh: "ⵎⴽⵏⴰⵙ", regionCode: "03" },
  { code: 21, cityFr: "Meknès (Al Ismaïlia)", cityAr: "مكناس الإسماعيلية", cityZgh: "ⵎⴽⵏⴰⵙ", regionCode: "03" },
  { code: 22, cityFr: "El Hajeb", cityAr: "الحاجب", cityZgh: "ⵍⵃⴰⵊⴱ", regionCode: "03" },
  { code: 23, cityFr: "Ifrane", cityAr: "إفران", cityZgh: "ⵉⴼⵔⴰⵏ", regionCode: "03" },
  { code: 24, cityFr: "Khénifra", cityAr: "خنيفرة", cityZgh: "ⵅⵏⵉⴼⵔⴰ", regionCode: "05" },
  { code: 25, cityFr: "Errachidia", cityAr: "الرشيدية", cityZgh: "ⵉⵎⵜⵖⵔⵏ", regionCode: "08" },
  { code: 26, cityFr: "Marrakech (Ménara)", cityAr: "مراكش المنارة", cityZgh: "ⵎⵕⵕⴰⴽⵛ", regionCode: "07" },
  { code: 27, cityFr: "Marrakech (Médina)", cityAr: "مراكش المدينة", cityZgh: "ⵎⵕⵕⴰⴽⵛ", regionCode: "07" },
  { code: 28, cityFr: "Marrakech (Sidi Youssef Ben Ali)", cityAr: "سيدي يوسف بن علي", cityZgh: "ⵎⵕⵕⴰⴽⵛ", regionCode: "07" },
  { code: 29, cityFr: "El Haouz", cityAr: "الحوز", cityZgh: "ⵍⵃⴰⵡⵣ", regionCode: "07" },
  { code: 30, cityFr: "Chichaoua", cityAr: "شيشاوة", cityZgh: "ⵛⵉⵛⴰⵡⴰ", regionCode: "07" },
  { code: 31, cityFr: "El Kelâa des Sraghna", cityAr: "قلعة السراغنة", cityZgh: "ⵇⵍⵄⴰ", regionCode: "07" },
  { code: 32, cityFr: "Essaouira", cityAr: "الصويرة", cityZgh: "ⵎⵓⴳⴰⴷⵓⵔ", regionCode: "07" },
  { code: 33, cityFr: "Agadir Ida-Outanane", cityAr: "أكادير إداوتنان", cityZgh: "ⴰⴳⴰⴷⵉⵔ", regionCode: "09" },
  { code: 34, cityFr: "Inezgane-Aït Melloul", cityAr: "إنزكان آيت ملول", cityZgh: "ⵉⵏⵣⴳⴳⴰⵏ", regionCode: "09" },
  { code: 35, cityFr: "Chtouka-Aït Baha", cityAr: "اشتوكة آيت باها", cityZgh: "ⴰⵢⵜ ⴱⴰⵀⴰ", regionCode: "09" },
  { code: 36, cityFr: "Taroudant", cityAr: "تارودانت", cityZgh: "ⵜⴰⵔⵓⴷⴰⵏⵜ", regionCode: "09" },
  { code: 37, cityFr: "Tiznit", cityAr: "تيزنيت", cityZgh: "ⵜⵉⵣⵏⵉⵜ", regionCode: "09" },
  { code: 38, cityFr: "Ouarzazate", cityAr: "ورزازات", cityZgh: "ⵡⴰⵔⵣⴰⵣⴰⵜ", regionCode: "08" },
  { code: 39, cityFr: "Zagora", cityAr: "زاكورة", cityZgh: "ⵣⴰⴳⵓⵔⴰ", regionCode: "08" },
  { code: 40, cityFr: "Tanger-Assilah", cityAr: "طنجة أصيلة", cityZgh: "ⵟⴰⵏⵊⴰ", regionCode: "01" },
  { code: 41, cityFr: "Fahs-Anjra", cityAr: "الفحص أنجرة", cityZgh: "ⵟⴰⵏⵊⴰ", regionCode: "01" },
  { code: 42, cityFr: "Larache", cityAr: "العرائش", cityZgh: "ⵍⵄⵔⴰⵢⵛ", regionCode: "01" },
  { code: 43, cityFr: "Chefchaouen", cityAr: "شفشاون", cityZgh: "ⵛⴰⵡⵏ", regionCode: "01" },
  { code: 44, cityFr: "Tétouan", cityAr: "تطوان", cityZgh: "ⵜⵉⵟⵟⴰⵡⵉⵏ", regionCode: "01" },
  { code: 45, cityFr: "Al Hoceima", cityAr: "الحسيمة", cityZgh: "ⵍⵃⵓⵙⵉⵎⴰ", regionCode: "01" },
  { code: 46, cityFr: "Taza", cityAr: "تازة", cityZgh: "ⵜⴰⵣⴰ", regionCode: "03" },
  { code: 47, cityFr: "Taounate", cityAr: "تاونات", cityZgh: "ⵜⴰⵡⵏⴰⵜ", regionCode: "03" },
  { code: 48, cityFr: "Oujda-Angad", cityAr: "وجدة أنكاد", cityZgh: "ⵡⵊⴷⴰ", regionCode: "02" },
  { code: 49, cityFr: "Berkane", cityAr: "بركان", cityZgh: "ⴱⵔⴽⴰⵏ", regionCode: "02" },
  { code: 50, cityFr: "Nador", cityAr: "الناظور", cityZgh: "ⵏⵏⴰⴹⵓⵔ", regionCode: "02" },
  { code: 51, cityFr: "Taourirt", cityAr: "تاوريرت", cityZgh: "ⵜⴰⵡⵔⵉⵔⵜ", regionCode: "02" },
  { code: 52, cityFr: "Jerada", cityAr: "جرادة", cityZgh: "ⵊⵔⴰⴷⴰ", regionCode: "02" },
  { code: 53, cityFr: "Figuig", cityAr: "فكيك", cityZgh: "ⴼⵉⴳⵉⴳ", regionCode: "02" },
  { code: 54, cityFr: "Safi", cityAr: "آسفي", cityZgh: "ⴰⵙⴼⵉ", regionCode: "07" },
  { code: 55, cityFr: "El Jadida", cityAr: "الجديدة", cityZgh: "ⵎⴰⵣⴰⴳⴰⵏ", regionCode: "06" },
  { code: 56, cityFr: "Settat", cityAr: "سطات", cityZgh: "ⵙⵟⵟⴰⵟ", regionCode: "06" },
  { code: 57, cityFr: "Khouribga", cityAr: "خريبكة", cityZgh: "ⵅⵓⵔⵉⴱⴳⴰ", regionCode: "05" },
  { code: 58, cityFr: "Benslimane", cityAr: "بن سليمان", cityZgh: "ⴱⵏ ⵙⵍⵉⵎⴰⵏ", regionCode: "06" },
  { code: 59, cityFr: "Kénitra", cityAr: "القنيطرة", cityZgh: "ⵇⵏⵉⵟⵔⴰ", regionCode: "04" },
  { code: 60, cityFr: "Sidi Kacem", cityAr: "سيدي قاسم", cityZgh: "ⵙⵉⴷⵉ ⵇⴰⵙⵎ", regionCode: "04" },
  { code: 61, cityFr: "Béni Mellal", cityAr: "بني ملال", cityZgh: "ⴰⵢⵜ ⵎⵍⵍⴰⵍ", regionCode: "05" },
  { code: 62, cityFr: "Azilal", cityAr: "أزيلال", cityZgh: "ⴰⵣⵉⵍⴰⵍ", regionCode: "05" },
  { code: 63, cityFr: "Es-Semara", cityAr: "السمارة", cityZgh: "ⵙⵎⴰⵔⴰ", regionCode: "11" },
  { code: 64, cityFr: "Guelmim", cityAr: "كلميم", cityZgh: "ⴳⵓⵍⵎⵉⵎ", regionCode: "10" },
  { code: 65, cityFr: "Tan-Tan", cityAr: "طانطان", cityZgh: "ⵟⴰⵏⵟⴰⵏ", regionCode: "10" },
  { code: 66, cityFr: "Tata", cityAr: "طاطا", cityZgh: "ⵟⴰⵟⴰ", regionCode: "09" },
  { code: 67, cityFr: "Assa-Zag", cityAr: "آسا الزاك", cityZgh: "ⴰⵙⵙⴰ", regionCode: "10" },
  { code: 68, cityFr: "Laâyoune", cityAr: "العيون", cityZgh: "ⵍⵄⵢⵓⵏ", regionCode: "11" },
  { code: 69, cityFr: "Boujdour", cityAr: "بوجدور", cityZgh: "ⴱⵓⵊⴷⵓⵔ", regionCode: "11" },
  { code: 70, cityFr: "Oued Ed-Dahab (Dakhla)", cityAr: "الداخلة وادي الذهب", cityZgh: "ⴷⴷⴰⵅⵍⴰ", regionCode: "12" },
  { code: 71, cityFr: "Aousserd", cityAr: "أوسرد", cityZgh: "ⴰⵡⵙⵔⴷ", regionCode: "12" },
  { code: 72, cityFr: "Casablanca (Aïn Chock)", cityAr: "الدار البيضاء عين الشق", cityZgh: "ⴰⵏⴼⴰ", regionCode: "06" },
  { code: 73, cityFr: "Nouaceur", cityAr: "النواصر", cityZgh: "ⵏⵡⴰⵚⵕ", regionCode: "06" },
  { code: 74, cityFr: "Médiouna", cityAr: "مديونة", cityZgh: "ⵎⴷⵢⵓⵏⴰ", regionCode: "06" },
  { code: 75, cityFr: "M'diq-Fnideq", cityAr: "المضيق الفنيدق", cityZgh: "ⵜⵉⵟⵟⴰⵡⵉⵏ", regionCode: "01" },
  { code: 76, cityFr: "Driouch", cityAr: "الدريوش", cityZgh: "ⴷⵔⵉⵡⵛ", regionCode: "02" },
  { code: 77, cityFr: "Guercif", cityAr: "جرسيف", cityZgh: "ⴳⵔⵙⵉⴼ", regionCode: "02" },
  { code: 78, cityFr: "Ouazzane", cityAr: "وزان", cityZgh: "ⵡⴰⵣⵣⴰⵏ", regionCode: "01" },
  { code: 79, cityFr: "Sidi Slimane", cityAr: "سيدي سليمان", cityZgh: "ⵙⵉⴷⵉ ⵙⵍⵉⵎⴰⵏ", regionCode: "04" },
  { code: 80, cityFr: "Midelt", cityAr: "ميدلت", cityZgh: "ⵎⵉⴷⵍⵜ", regionCode: "08" },
  { code: 81, cityFr: "Berrechid", cityAr: "برشيد", cityZgh: "ⴱⵔⵔⵛⵉⴷ", regionCode: "06" },
  { code: 82, cityFr: "Sidi Bennour", cityAr: "سيدي بنور", cityZgh: "ⵙⵉⴷⵉ ⴱⵏⵏⵓⵕ", regionCode: "06" },
  { code: 83, cityFr: "Rehamna (Benguérir)", cityAr: "الرحامنة بنجرير", cityZgh: "ⵕⵕⵃⴰⵎⵏⴰ", regionCode: "07" },
  { code: 84, cityFr: "Fquih Ben Salah", cityAr: "الفقيه بن صالح", cityZgh: "ⵍⴼⵇⵉⵀ", regionCode: "05" },
  { code: 85, cityFr: "Youssoufia", cityAr: "اليوسفية", cityZgh: "ⵢⵓⵙⵓⴼⵉⵢⴰ", regionCode: "07" },
  { code: 86, cityFr: "Tinghir", cityAr: "تنغير", cityZgh: "ⵜⵉⵏⵖⵉⵔ", regionCode: "08" },
  { code: 87, cityFr: "Sidi Ifni", cityAr: "سيدي إفني", cityZgh: "ⵉⴼⵏⵉ", regionCode: "10" },
  { code: 88, cityFr: "Tarfaya", cityAr: "طرفاية", cityZgh: "ⵟⵕⴼⴰⵢⴰ", regionCode: "11" },
  { code: 89, cityFr: "Moulay Yaâcoub", cityAr: "مولاي يعقوب", cityZgh: "ⵎⵓⵍⴰⵢ ⵢⵄⵇⵓⴱ", regionCode: "03" },
];

export const SPECIAL_PLATE_SERIES: Readonly<Record<string, { readonly labelFr: string; readonly labelAr: string; readonly category: string }>> = {
  WW: { labelFr: "Immatriculation provisoire (neuf)", labelAr: "ترقيم مؤقت (سيارة جديدة)", category: "provisional" },
  W18: { labelFr: "Véhicule de garage / concessionnaire", labelAr: "مركبة مرآب / وكالة بيع", category: "dealer" },
  CD: { labelFr: "Corps Diplomatique", labelAr: "السلك الدبلوماسي", category: "diplomatic" },
  CMD: { labelFr: "Chef de Mission Diplomatique", labelAr: "رئيس بعثة دبلوماسية", category: "diplomatic" },
  CC: { labelFr: "Corps Consulaire", labelAr: "السلك القنصلي", category: "diplomatic" },
  OI: { labelFr: "Organisation Internationale", labelAr: "منظمة دولية", category: "diplomatic" },
  PAT: { labelFr: "Personnel Administratif et Technique", labelAr: "موظفو السلك الدبلوماسي", category: "diplomatic" },
  M: { labelFr: "Véhicule de l'État / Administration", labelAr: "مركبة الدولة / الإدارة", category: "state" },
  J: { labelFr: "Collectivités locales / Communes", labelAr: "الجماعات الترابية", category: "local_gov" },
  P: { labelFr: "Sûreté Nationale (Police)", labelAr: "الأمن الوطني", category: "security" },
  FAR: { labelFr: "Forces Armées Royales", labelAr: "القوات المسلحة الملكية", category: "military" },
  Q: { labelFr: "Forces Auxiliaires", labelAr: "القوات المساعدة", category: "security" },
};

const ARABIC_SERIES_MAP: Readonly<Record<string, { readonly latin: string; readonly ar: string }>> = {
  أ: { latin: "A", ar: "أ" },
  ا: { latin: "A", ar: "أ" },
  A: { latin: "A", ar: "أ" },
  ب: { latin: "B", ar: "ب" },
  B: { latin: "B", ar: "ب" },
  د: { latin: "D", ar: "د" },
  D: { latin: "D", ar: "د" },
  ه: { latin: "H", ar: "ه" },
  H: { latin: "H", ar: "ه" },
  و: { latin: "W", ar: "و" },
  W: { latin: "W", ar: "و" },
  ط: { latin: "T", ar: "ط" },
  T: { latin: "T", ar: "ط" },
  ح: { latin: "H2", ar: "ح" },
  ي: { latin: "Y", ar: "ي" },
  Y: { latin: "Y", ar: "ي" },
};

export interface DecodedPlateResult {
  readonly valid: boolean;
  readonly kind: "civil" | "special" | "unknown";
  readonly formatted: string | null;
  readonly serialNumber: string | null;
  readonly seriesLetter: string | null;
  readonly prefectureCode: number | null;
  readonly prefecture: PlatePrefectureEntry | null;
  readonly specialInfo: { readonly code: string; readonly labelFr: string; readonly labelAr: string; readonly category: string } | null;
}

const PLATE_BY_CODE = new Map(MOROCCO_PLATE_CODES.map((p) => [p.code, p]));

export function lookupPlatePrefecture(code: number): PlatePrefectureEntry | null {
  return PLATE_BY_CODE.get(Math.floor(code)) ?? null;
}

/**
 * Decode a Moroccan vehicle registration plate (e.g. `12345-أ-26`, `4821 | ب | 6`, `WW 123456`, `CD 12-4`).
 */
export function decodeMoroccanPlate(raw: string): DecodedPlateResult {
  const clean = raw.trim().replace(/\s+/g, " ");
  if (!clean) {
    return { valid: false, kind: "unknown", formatted: null, serialNumber: null, seriesLetter: null, prefectureCode: null, prefecture: null, specialInfo: null };
  }

  // Special prefix plates (WW, W18, CD, CMD, CC, OI, PAT, FAR)
  const spMatch = /^\s*(WW|W18|CMD|CD|CC|OI|PAT|FAR)[\s|-]*(\d{1,6}(?:[\s|-]\d{1,4})?)\s*$/i.exec(clean);
  if (spMatch?.[1] && spMatch[2]) {
    const code = spMatch[1].toUpperCase();
    const info = SPECIAL_PLATE_SERIES[code];
    if (info) {
      return {
        valid: true,
        kind: "special",
        formatted: `${code} ${spMatch[2].replace(/\s+/g, "-")}`,
        serialNumber: spMatch[2],
        seriesLetter: code,
        prefectureCode: null,
        prefecture: null,
        specialInfo: { code, ...info },
      };
    }
  }

  // Standard civil plate: `<1..6 digits> <sep> <Arabic/Latin letter> <sep> <1..89>`
  const civilMatch = /^\s*(\d{1,6})[\s|/\\-]+([أابدهوحطيABDHTWY])[\s|/\\-]+(\d{1,2})\s*$/i.exec(clean);
  if (civilMatch?.[1] && civilMatch[2] && civilMatch[3]) {
    const serial = civilMatch[1];
    const letterKey = civilMatch[2].length === 1 ? civilMatch[2].toUpperCase() : civilMatch[2];
    const prefCode = Number(civilMatch[3]);
    const pref = PLATE_BY_CODE.get(prefCode) ?? null;
    const letterInfo = ARABIC_SERIES_MAP[letterKey] ?? ARABIC_SERIES_MAP[civilMatch[2]];
    if (pref && letterInfo) {
      return {
        valid: true,
        kind: "civil",
        formatted: `${serial} | ${letterInfo.ar} | ${prefCode}`,
        serialNumber: serial,
        seriesLetter: letterInfo.ar,
        prefectureCode: prefCode,
        prefecture: pref,
        specialInfo: null,
      };
    }
  }

  // Also accept reversed RTL paste `<prefCode> | <letter> | <serial>`
  const revMatch = /^\s*(\d{1,2})[\s|/\\-]+([أابدهوحطيABDHTWY])[\s|/\\-]+(\d{3,6})\s*$/i.exec(clean);
  if (revMatch?.[1] && revMatch[2] && revMatch[3]) {
    const prefCode = Number(revMatch[1]);
    const pref = PLATE_BY_CODE.get(prefCode) ?? null;
    const letterInfo = ARABIC_SERIES_MAP[revMatch[2].toUpperCase()] ?? ARABIC_SERIES_MAP[revMatch[2]];
    if (pref && letterInfo) {
      return {
        valid: true,
        kind: "civil",
        formatted: `${revMatch[3]} | ${letterInfo.ar} | ${prefCode}`,
        serialNumber: revMatch[3],
        seriesLetter: letterInfo.ar,
        prefectureCode: prefCode,
        prefecture: pref,
        specialInfo: null,
      };
    }
  }

  return { valid: false, kind: "unknown", formatted: null, serialNumber: null, seriesLetter: null, prefectureCode: null, prefecture: null, specialInfo: null };
}
