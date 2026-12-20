export interface RegionMasterCrosswalk {
  readonly regionCode: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly chefLieu: string;
  readonly plateCodes: readonly number[];
  readonly cinPrefixes: readonly string[];
  readonly postcodePrefixes: readonly string[];
  readonly commercialCourt: string;
  readonly criCity: string;
  readonly mainAirports: readonly string[];
  readonly mainPorts: readonly string[];
  readonly railHubs: readonly string[];
}

export const MOROCCO_REGION_CROSSWALK: readonly RegionMasterCrosswalk[] = [
  { regionCode: "01", nameFr: "Tanger-Tétouan-Al Hoceima", nameAr: "طنجة-تطوان-الحسيمة", chefLieu: "Tanger", plateCodes: [40, 41, 42, 43, 44, 45, 72], cinPrefixes: ["K", "KB", "L", "LA", "LB", "R", "S"], postcodePrefixes: ["90", "91", "92", "93", "32"], commercialCourt: "Tribunal de Commerce de Tanger", criCity: "Tanger", mainAirports: ["TNG", "TTU", "AHU"], mainPorts: ["MAPTM", "MATNG", "MAAHU"], railHubs: ["Tanger-Ville (LGV)"] },
  { regionCode: "02", nameFr: "Oriental", nameAr: "الشرق", chefLieu: "Oujda", plateCodes: [48, 49, 50, 51, 52, 53], cinPrefixes: ["F", "FA", "FB", "FC", "FE", "FF", "FJ", "FK", "FL"], postcodePrefixes: ["60", "61", "62", "63", "64", "65"], commercialCourt: "Tribunal de Commerce d'Oujda", criCity: "Oujda", mainAirports: ["OUD", "NDR"], mainPorts: ["MANDR"], railHubs: ["Oujda", "Nador-Ville", "Taourirt"] },
  { regionCode: "03", nameFr: "Fès-Meknès", nameAr: "فاس-مكناس", chefLieu: "Fès", plateCodes: [15, 16, 17, 18, 19, 20, 21, 54, 55, 56], cinPrefixes: ["C", "CB", "CC", "CD", "D", "DA", "DB", "DC", "Z"], postcodePrefixes: ["30", "31", "33", "34", "35", "50", "51", "52", "53"], commercialCourt: "Tribunal de Commerce de Fès", criCity: "Fès", mainAirports: ["FEZ"], mainPorts: [], railHubs: ["Fès", "Meknès", "Taza"] },
  { regionCode: "04", nameFr: "Rabat-Salé-Kénitra", nameAr: "الرباط-سلا-القنيطرة", chefLieu: "Rabat", plateCodes: [1, 2, 3, 4, 5], cinPrefixes: ["A", "AA", "AB", "AC", "AD", "AE", "AJ", "G", "GA", "GB", "X"], postcodePrefixes: ["10", "11", "12", "14", "15", "16"], commercialCourt: "Tribunal de Commerce de Rabat", criCity: "Rabat", mainAirports: ["RBA"], mainPorts: ["MAKEN"], railHubs: ["Rabat-Agdal (LGV)", "Rabat-Ville", "Salé", "Kénitra (LGV)"] },
  { regionCode: "05", nameFr: "Béni Mellal-Khénifra", nameAr: "بني ملال-خنيفرة", chefLieu: "Béni Mellal", plateCodes: [22, 23, 24, 25, 67], cinPrefixes: ["I", "IA", "IB", "IC", "Q", "QA", "V", "VA"], postcodePrefixes: ["23", "25", "54"], commercialCourt: "TPI Béni Mellal", criCity: "Béni Mellal", mainAirports: ["BEM"], mainPorts: [], railHubs: ["Khouribga"] },
  { regionCode: "06", nameFr: "Casablanca-Settat", nameAr: "الدار البيضاء-سطات", chefLieu: "Casablanca", plateCodes: [6, 7, 8, 9, 10, 11, 12, 13, 14, 38, 39, 58, 59, 60, 61, 62, 63, 76, 77, 78, 79, 80, 81, 82, 83], cinPrefixes: ["B", "BA", "BB", "BC", "BD", "BE", "BF", "BH", "BJ", "BK", "BL", "BM", "BW", "M", "MC", "MD", "T", "TA", "W"], postcodePrefixes: ["13", "20", "21", "22", "24", "26", "27", "28"], commercialCourt: "Tribunal de Commerce de Casablanca", criCity: "Casablanca", mainAirports: ["CMN"], mainPorts: ["MACAS", "MAMOH", "MAJFL"], railHubs: ["Casa-Voyageurs (LGV)", "Casa-Port", "Mohammedia", "El Jadida", "Settat"] },
  { regionCode: "07", nameFr: "Marrakech-Safi", nameAr: "مراكش-آسفي", chefLieu: "Marrakech", plateCodes: [26, 27, 28, 29, 30, 31, 32, 66], cinPrefixes: ["E", "EA", "EB", "EC", "EE", "H", "HA", "N", "Y"], postcodePrefixes: ["40", "41", "42", "43", "44", "46"], commercialCourt: "Tribunal de Commerce de Marrakech", criCity: "Marrakech", mainAirports: ["RAK", "ESU"], mainPorts: ["MASFI", "MAESU"], railHubs: ["Marrakech", "Safi", "Ben Guerir"] },
  { regionCode: "08", nameFr: "Drâa-Tafilalet", nameAr: "درعة-تافيلالت", chefLieu: "Errachidia", plateCodes: [35, 36, 37, 57], cinPrefixes: ["P", "PA", "PB", "U", "UA", "UB"], postcodePrefixes: ["45", "52"], commercialCourt: "TPI Errachidia", criCity: "Errachidia", mainAirports: ["OZZ", "ERH"], mainPorts: [], railHubs: [] },
  { regionCode: "09", nameFr: "Souss-Massa", nameAr: "سوس-ماسة", chefLieu: "Agadir", plateCodes: [33, 34, 68, 69, 70, 71], cinPrefixes: ["J", "JA", "JB", "JC", "JD", "JE", "JH", "JK", "JM", "JT"], postcodePrefixes: ["80", "81", "83", "84", "85"], commercialCourt: "Tribunal de Commerce d'Agadir", criCity: "Agadir", mainAirports: ["AGA"], mainPorts: ["MAAGA"], railHubs: [] },
  { regionCode: "10", nameFr: "Guelmim-Oued Noun", nameAr: "كلميم-واد نون", chefLieu: "Guelmim", plateCodes: [64, 65, 73, 74], cinPrefixes: ["JF", "JA", "SL"], postcodePrefixes: ["81", "82"], commercialCourt: "TPI Guelmim", criCity: "Guelmim", mainAirports: ["GLN", "TTA"], mainPorts: ["MATTA"], railHubs: [] },
  { regionCode: "11", nameFr: "Laâyoune-Sakia El Hamra", nameAr: "العيون-الساقية الحمراء", chefLieu: "Laâyoune", plateCodes: [75, 84, 85, 86], cinPrefixes: ["SH", "SJ"], postcodePrefixes: ["70", "71"], commercialCourt: "TPI Laâyoune", criCity: "Laâyoune", mainAirports: ["EUN"], mainPorts: ["MAEUN"], railHubs: [] },
  { regionCode: "12", nameFr: "Dakhla-Oued Ed-Dahab", nameAr: "الداخلة-وادي الذهب", chefLieu: "Dakhla", plateCodes: [87, 88, 89], cinPrefixes: ["OD"], postcodePrefixes: ["73"], commercialCourt: "TPI Dakhla", criCity: "Dakhla", mainAirports: ["VIL"], mainPorts: ["MAVIL"], railHubs: [] },
];
