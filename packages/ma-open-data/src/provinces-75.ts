/**
 * Complete Verified 75-Province & Prefecture Master Crosswalk (RGPH 2024 aligned with `packages/data/data/provinces.geojson`).
 * Links every official province code -> region, Arabic/French names, type, chef-lieu, centroid,
 * RGPH 2024 population, plate code(s), CNIE prefix hint, postcode prefix, nearest airport/port/ONCF hub,
 * regional tribunal & CRI center.
 */

export interface ProvinceMasterRow {
  readonly code: string;
  readonly regionCode: string;
  readonly type: "prefecture" | "province";
  readonly nameFr: string;
  readonly nameAr: string;
  readonly chefLieu: string;
  readonly lon: number;
  readonly lat: number;
  readonly population2024: number;
  readonly plateCodes: readonly string[];
  readonly cniePrefix: string;
  readonly postcodePrefix: string;
  readonly nearestAirportIata: string;
  readonly nearestPortCode: string;
  readonly nearestRailCity: string;
  readonly commercialCourt: string;
  readonly terrainZone: "mediterranean" | "atlantic" | "rif" | "atlas" | "plain" | "oriental" | "oasis" | "sahara";
}

type P75Tuple = readonly [
  string, string, "prefecture" | "province", string, string, string,
  number, number, number, readonly string[], string, string,
  string, string, string, string, ProvinceMasterRow["terrainZone"]
];

const RAW_75: readonly P75Tuple[] = [
  // Region 01 — Tanger-Tétouan-Al Hoceïma (8)
  ["01.511", "01", "prefecture", "Tanger-Assilah", "طنجة-أصيلة", "Tanger", -5.888, 35.573, 1494413, ["40", "41"], "K", "90", "TNG", "MAPTM", "Tanger", "Tanger", "mediterranean"],
  ["01.573", "01", "prefecture", "M'diq-Fnideq", "المضيق-الفنيدق", "M'diq", -5.378, 35.746, 254064, ["44"], "LF", "93", "TTU", "MAPTM", "Tanger", "Tanger", "mediterranean"],
  ["01.571", "01", "province", "Tétouan", "تطوان", "Tétouan", -5.433, 35.457, 611928, ["44"], "L", "93", "TTU", "MAPTM", "Tanger", "Tanger", "rif"],
  ["01.227", "01", "province", "Fahs-Anjra", "الفحص-أنجرة", "Anjra", -5.581, 35.749, 100789, ["40"], "KB", "90", "TNG", "MAPTM", "Tanger", "Tanger", "mediterranean"],
  ["01.331", "01", "province", "Larache", "العرائش", "Larache", -5.830, 35.174, 510211, ["43"], "LA", "92", "TNG", "MAPTM", "Kénitra", "Tanger", "atlantic"],
  ["01.051", "01", "province", "Al Hoceima", "الحسيمة", "Al Hoceima", -4.257, 34.953, 371527, ["50"], "R", "32", "AHU", "MAAHU", "Taza", "Fès", "rif"],
  ["01.151", "01", "province", "Chefchaouen", "شفشاون", "Chefchaouen", -5.005, 35.085, 412713, ["45"], "LC", "91", "TTU", "MAPTM", "Tanger", "Tanger", "rif"],
  ["01.405", "01", "province", "Ouezzane", "وزان", "Ouezzane", -5.447, 34.796, 274577, ["79"], "GM", "16", "RBA", "MAPTM", "Sidi Kacem", "Tanger", "rif"],

  // Region 02 — Oriental (8)
  ["02.411", "02", "prefecture", "Oujda-Angad", "وجدة-أنجاد", "Oujda", -2.076, 34.672, 572454, ["48"], "F", "60", "OUD", "MANDR", "Oujda", "Oujda", "oriental"],
  ["02.381", "02", "province", "Nador", "الناضور", "Nador", -2.920, 34.990, 565987, ["51"], "S", "62", "NDR", "MANDR", "Nador", "Oujda", "mediterranean"],
  ["02.167", "02", "province", "Driouch", "الدريوش", "Driouch", -3.513, 34.972, 188191, ["80"], "SC", "62", "NDR", "MANDR", "Nador", "Oujda", "rif"],
  ["02.275", "02", "province", "Jerada", "جرادة", "Jerada", -2.113, 34.058, 103527, ["58"], "FD", "64", "OUD", "MANDR", "Oujda", "Oujda", "oriental"],
  ["02.113", "02", "province", "Berkane", "بركان", "Berkane", -2.401, 34.855, 284061, ["57"], "FA", "63", "OUD", "MANDR", "Oujda", "Oujda", "mediterranean"],
  ["02.533", "02", "province", "Taourirt", "تاوريرت", "Taourirt", -2.817, 34.158, 220157, ["59"], "FB", "65", "OUD", "MANDR", "Taourirt", "Oujda", "oriental"],
  ["02.265", "02", "province", "Guercif", "جرسيف", "Guercif", -3.509, 34.191, 215837, ["81"], "ZG", "35", "FEZ", "MANDR", "Taourirt", "Oujda", "oriental"],
  ["02.251", "02", "province", "Figuig", "فجيج", "Bouarfa", -2.510, 32.755, 144451, ["56"], "FC", "61", "OUD", "MANDR", "Oujda", "Oujda", "oasis"],

  // Region 03 — Fès-Meknès (9)
  ["03.231", "03", "prefecture", "Fès", "فاس", "Fès", -4.942, 33.989, 1256172, ["15", "16"], "C", "30", "FEZ", "MAPTM", "Fès", "Fès", "plain"],
  ["03.061", "03", "prefecture", "Meknès", "مكناس", "Meknès", -5.551, 34.002, 942945, ["20", "21"], "D", "50", "FEZ", "MAPTM", "Meknès", "Meknès", "plain"],
  ["03.171", "03", "province", "El Hajeb", "الحاجب", "El Hajeb", -5.467, 33.693, 267156, ["22"], "DB", "51", "FEZ", "MAPTM", "Meknès", "Meknès", "atlas"],
  ["03.271", "03", "province", "Ifrane", "إفران", "Ifrane", -5.202, 33.334, 160904, ["23"], "DA", "53", "FEZ", "MAPTM", "Meknès", "Meknès", "atlas"],
  ["03.591", "03", "province", "Moulay Yacoub", "مولاي يعقوب", "Moulay Yacoub", -5.080, 34.141, 216954, ["60"], "CD", "30", "FEZ", "MAPTM", "Fès", "Fès", "plain"],
  ["03.451", "03", "province", "Sefrou", "صفرو", "Sefrou", -4.634, 33.768, 304748, ["18"], "CB", "31", "FEZ", "MAPTM", "Fès", "Fès", "atlas"],
  ["03.131", "03", "province", "Boulemane", "بولمان", "Missour", -3.980, 33.275, 205411, ["19"], "CC", "33", "FEZ", "MANDR", "Fès", "Fès", "atlas"],
  ["03.531", "03", "province", "Taounate", "تاونات", "Taounate", -4.798, 34.471, 612650, ["17"], "Z", "34", "FEZ", "MAAHU", "Fès", "Fès", "rif"],
  ["03.561", "03", "province", "Taza", "تازة", "Taza", -4.087, 34.306, 500971, ["49"], "ZH", "35", "FEZ", "MANDR", "Taza", "Fès", "atlas"],

  // Region 04 — Rabat-Salé-Kénitra (7)
  ["04.421", "04", "prefecture", "Rabat", "الرباط", "Rabat", -6.839, 33.967, 515619, ["1", "2"], "A", "10", "RBA", "MACAS", "Rabat", "Rabat", "atlantic"],
  ["04.441", "04", "prefecture", "Salé", "سلا", "Salé", -6.655, 33.982, 1089554, ["3"], "AB", "11", "RBA", "MACAS", "Salé", "Rabat", "atlantic"],
  ["04.501", "04", "prefecture", "Skhirate-Témara", "الصخيرات-تمارة", "Témara", -6.887, 33.756, 783475, ["4"], "AS", "12", "RBA", "MACAS", "Rabat", "Rabat", "atlantic"],
  ["04.281", "04", "province", "Kénitra", "القنيطرة", "Kénitra", -6.260, 34.587, 1284247, ["36"], "G", "14", "RBA", "MAPTM", "Kénitra", "Rabat", "atlantic"],
  ["04.291", "04", "province", "Khémisset", "الخميسات", "Khémisset", -6.272, 33.677, 563036, ["5"], "AE", "15", "RBA", "MACAS", "Rabat", "Rabat", "plain"],
  ["04.481", "04", "province", "Sidi Kacem", "سيدي قاسم", "Sidi Kacem", -5.743, 34.472, 545509, ["37"], "GK", "16", "FEZ", "MAPTM", "Sidi Kacem", "Rabat", "plain"],
  ["04.491", "04", "province", "Sidi Slimane", "سيدي سليمان", "Sidi Slimane", -6.031, 34.279, 351199, ["82"], "GA", "14", "RBA", "MAPTM", "Sidi Kacem", "Rabat", "plain"],

  // Region 05 — Béni Mellal-Khénifra (5)
  ["05.091", "05", "province", "Béni Mellal", "بني ملال", "Béni Mellal", -6.045, 32.469, 580327, ["39"], "I", "23", "BEM", "MACAS", "Khouribga", "Casablanca", "atlas"],
  ["05.081", "05", "province", "Azilal", "أزيلال", "Azilal", -6.552, 31.871, 574112, ["53"], "IA", "22", "BEM", "MACAS", "Marrakech", "Marrakech", "atlas"],
  ["05.255", "05", "province", "Fquih Ben Salah", "الفقيه بن صالح", "Fquih Ben Salah", -6.787, 32.417, 475977, ["84"], "IB", "23", "BEM", "MACAS", "Khouribga", "Casablanca", "plain"],
  ["05.301", "05", "province", "Khénifra", "خنيفرة", "Khénifra", -5.771, 33.014, 370240, ["24"], "V", "54", "FEZ", "MACAS", "Meknès", "Meknès", "atlas"],
  ["05.311", "05", "province", "Khouribga", "خريبكة", "Khouribga", -6.572, 32.910, 525145, ["38"], "Q", "25", "CMN", "MACAS", "Khouribga", "Casablanca", "plain"],

  // Region 06 — Casablanca-Settat (9)
  ["06.141", "06", "prefecture", "Casablanca", "الدار البيضاء", "Casablanca", -7.601, 33.567, 3218036, ["6", "7", "8", "9", "10", "11", "12", "13"], "BE", "20", "CMN", "MACAS", "Casablanca", "Casablanca", "atlantic"],
  ["06.371", "06", "prefecture", "Mohammadia", "المحمدية", "Mohammedia", -7.382, 33.622, 514057, ["14"], "T", "28", "CMN", "MAMOH", "Mohammedia", "Casablanca", "atlantic"],
  ["06.181", "06", "province", "El Jadida", "الجديدة", "El Jadida", -8.389, 33.041, 914367, ["34"], "M", "24", "CMN", "MAJFL", "El Jadida", "Casablanca", "atlantic"],
  ["06.385", "06", "province", "Nouaceur", "النواصر", "Nouaceur", -7.675, 33.422, 672324, ["72"], "BM", "27", "CMN", "MACAS", "Casablanca", "Casablanca", "plain"],
  ["06.355", "06", "province", "Médiouna", "مديونة", "Médiouna", -7.481, 33.494, 345787, ["73"], "BL", "29", "CMN", "MACAS", "Casablanca", "Casablanca", "plain"],
  ["06.111", "06", "province", "Benslimane", "بنسليمان", "Benslimane", -7.093, 33.484, 279517, ["55"], "TA", "13", "CMN", "MAMOH", "Mohammedia", "Casablanca", "plain"],
  ["06.117", "06", "province", "Berrechid", "برشيد", "Berrechid", -7.695, 33.246, 640657, ["83"], "WA", "26", "CMN", "MACAS", "Berrechid", "Casablanca", "plain"],
  ["06.461", "06", "province", "Settat", "سطات", "Settat", -7.410, 32.818, 652292, ["35"], "W", "26", "CMN", "MACAS", "Settat", "Casablanca", "plain"],
  ["06.467", "06", "province", "Sidi Bennour", "سيدي بنور", "Sidi Bennour", -8.486, 32.617, 451930, ["85"], "MC", "24", "CMN", "MAJFL", "El Jadida", "Casablanca", "plain"],

  // Region 07 — Marrakech-Safi (8)
  ["07.351", "07", "prefecture", "Marrakech", "مراكش", "Marrakech", -8.154, 31.728, 1571580, ["26", "27", "28"], "EE", "40", "RAK", "MASFI", "Marrakech", "Marrakech", "plain"],
  ["07.161", "07", "province", "Chichaoua", "شيشاوة", "Chichaoua", -8.801, 31.308, 379079, ["63"], "EA", "41", "RAK", "MASFI", "Marrakech", "Marrakech", "atlas"],
  ["07.041", "07", "province", "Al Haouz", "الحوز", "Tahannaout", -7.875, 31.296, 642815, ["62"], "EC", "42", "RAK", "MASFI", "Marrakech", "Marrakech", "atlas"],
  ["07.191", "07", "province", "El Kelâa Des-Sraghna", "قلعة السراغنة", "El Kelâa des Sraghna", -7.385, 32.063, 560273, ["29"], "Y", "43", "RAK", "MASFI", "Marrakech", "Marrakech", "plain"],
  ["07.211", "07", "province", "Essaouira", "الصويرة", "Essaouira", -9.450, 31.367, 426719, ["30"], "N", "44", "ESU", "MASFI", "Safi", "Marrakech", "atlantic"],
  ["07.427", "07", "province", "Rehamna", "الرحامنة", "Benguérir", -7.933, 32.200, 346108, ["86"], "EB", "43", "RAK", "MASFI", "Benguérir", "Marrakech", "plain"],
  ["07.431", "07", "province", "Safi", "آسفي", "Safi", -9.020, 32.250, 719671, ["31"], "HH", "46", "ESU", "MASFI", "Safi", "Marrakech", "atlantic"],
  ["07.585", "07", "province", "Youssoufia", "اليوسفية", "Youssoufia", -8.608, 31.996, 246148, ["87"], "HA", "46", "RAK", "MASFI", "Safi", "Marrakech", "plain"],

  // Region 08 — Drâa-Tafilalet (5)
  ["08.201", "08", "province", "Errachidia", "الرشيدية", "Errachidia", -4.333, 31.352, 427572, ["25"], "U", "52", "ERH", "MANDR", "Fès", "Meknès", "oasis"],
  ["08.401", "08", "province", "Ouarzazate", "ورزازات", "Ouarzazate", -7.069, 30.914, 304932, ["32"], "P", "45", "OZZ", "MAAGA", "Marrakech", "Marrakech", "oasis"],
  ["08.363", "08", "province", "Midelt", "ميدلت", "Midelt", -4.825, 32.441, 313769, ["88"], "UB", "54", "ERH", "MANDR", "Meknès", "Meknès", "atlas"],
  ["08.577", "08", "province", "Tinghir", "تنغير", "Tinghir", -5.494, 31.324, 323805, ["89"], "PA", "45", "OZZ", "MAAGA", "Marrakech", "Marrakech", "oasis"],
  ["08.587", "08", "province", "Zagora", "زاكورة", "Zagora", -5.920, 30.337, 285545, ["64"], "PB", "47", "OZZ", "MAAGA", "Marrakech", "Marrakech", "oasis"],

  // Region 09 — Souss-Massa (6)
  ["09.001", "09", "prefecture", "Agadir-Ida-Ou-Tanane", "أكادير-إدا وتنان", "Agadir", -9.536, 30.644, 721431, ["33"], "J", "80", "AGA", "MAAGA", "Marrakech", "Agadir", "atlantic"],
  ["09.273", "09", "prefecture", "Inezgane-Aït Melloul", "إنزكان-آيت ملول", "Inezgane", -9.451, 30.338, 636916, ["54"], "JK", "86", "AGA", "MAAGA", "Marrakech", "Agadir", "plain"],
  ["09.163", "09", "province", "Chtouka-Aït Baha", "اشتوكة-آيت باها", "Biougra", -9.300, 30.033, 493623, ["65"], "JT", "87", "AGA", "MAAGA", "Marrakech", "Agadir", "plain"],
  ["09.541", "09", "province", "Taroudannt", "تارودانت", "Taroudannt", -8.422, 30.455, 858162, ["46"], "JC", "83", "AGA", "MAAGA", "Marrakech", "Agadir", "atlas"],
  ["09.581", "09", "province", "Tiznit", "تيزنيت", "Tiznit", -9.345, 29.627, 198542, ["47"], "JE", "85", "AGA", "MAAGA", "Marrakech", "Agadir", "atlantic"],
  ["09.551", "09", "province", "Tata", "طاطا", "Tata", -7.843, 29.567, 111757, ["61"], "JB", "84", "AGA", "MAAGA", "Marrakech", "Agadir", "oasis"],

  // Region 10 — Guelmim-Oued Noun (4)
  ["10.261", "10", "province", "Guelmim", "كلميم", "Guelmim", -10.029, 28.857, 196267, ["66"], "JA", "81", "GLN", "MATTA", "Marrakech", "Agadir", "sahara"],
  ["10.071", "10", "province", "Assa-Zag", "آسا-الزاك", "Assa", -9.451, 28.041, 53298, ["67"], "JD", "81", "GLN", "MATTA", "Marrakech", "Agadir", "sahara"],
  ["10.521", "10", "province", "Tan-Tan", "طانطان", "Tan-Tan", -11.007, 28.118, 94519, ["68"], "JF", "82", "TTA", "MATTA", "Marrakech", "Agadir", "sahara"],
  ["10.473", "10", "province", "Sidi Ifni", "سيدي إفني", "Sidi Ifni", -9.847, 29.317, 104601, ["88"], "JH", "85", "GLN", "MAAGA", "Marrakech", "Agadir", "atlantic"],

  // Region 11 — Laâyoune-Sakia El Hamra (4)
  ["11.321", "11", "province", "Laâyoune", "العيون", "Laâyoune", -12.953, 26.795, 295555, ["69"], "SH", "70", "EUN", "MAEUN", "Marrakech", "Agadir", "sahara"],
  ["11.121", "11", "province", "Boujdour", "بوجدور", "Boujdour", -13.408, 25.368, 65381, ["70"], "SL", "71", "EUN", "MAEUN", "Marrakech", "Agadir", "sahara"],
  ["11.537", "11", "province", "Tarfaya", "طرفاية", "Tarfaya", -12.400, 27.620, 16228, ["69"], "SH", "70", "EUN", "MAEUN", "Marrakech", "Agadir", "sahara"],
  ["11.221", "11", "province", "Es-Semara", "السمارة", "Es-Semara", -10.588, 26.791, 73864, ["71"], "SJ", "72", "EUN", "MAEUN", "Marrakech", "Agadir", "sahara"],

  // Region 12 — Dakhla-Oued Ed-Dahab (2)
  ["12.391", "12", "province", "Oued Ed-Dahab", "وادي الذهب", "Dakhla", -14.244, 23.567, 195467, ["74"], "OD", "73", "VIL", "MAVIL", "Marrakech", "Agadir", "sahara"],
  ["12.066", "12", "province", "Aousserd", "أوسرد", "Lagouira / Bir Gandouz", -14.735, 22.093, 24498, ["75"], "OD", "73", "VIL", "MAVIL", "Marrakech", "Agadir", "sahara"],
];

export const MOROCCO_PROVINCES_75: readonly ProvinceMasterRow[] = RAW_75.map(
  ([
    code, regionCode, type, nameFr, nameAr, chefLieu,
    lon, lat, population2024, plateCodes, cniePrefix, postcodePrefix,
    nearestAirportIata, nearestPortCode, nearestRailCity, commercialCourt, terrainZone,
  ]) => ({
    code, regionCode, type, nameFr, nameAr, chefLieu,
    lon, lat, population2024, plateCodes, cniePrefix, postcodePrefix,
    nearestAirportIata, nearestPortCode, nearestRailCity, commercialCourt, terrainZone,
  })
);

export function findProvinceCrosswalk(query: string): readonly ProvinceMasterRow[] {
  const q = query.trim().toLowerCase();
  if (!q) return MOROCCO_PROVINCES_75;
  return MOROCCO_PROVINCES_75.filter(
    (p) =>
      p.code.toLowerCase() === q ||
      p.regionCode === q ||
      p.nameFr.toLowerCase().includes(q) ||
      p.nameAr.includes(q) ||
      p.chefLieu.toLowerCase().includes(q) ||
      p.plateCodes.includes(q) ||
      p.cniePrefix.toLowerCase() === q ||
      p.postcodePrefix === q
  );
}

export function getProvincesByRegion(regionCode: string): readonly ProvinceMasterRow[] {
  return MOROCCO_PROVINCES_75.filter((p) => p.regionCode === regionCode);
}
