/**
 * Comprehensive Quick-Reference Profiles for 32 Major Moroccan Cities (Tanger → Lagouira):
 * Names (FR / AR / IRCAM Tifinagh), Region, Coordinates, Elevation, Postcode, Plate, CNIE,
 * Dominant Dialect, Economic Pillars, Iconic Landmark & Transit Flags.
 */

export interface MoroccanCityAtlasProfile {
  readonly slug: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly nameZgh: string;
  readonly regionCode: string;
  readonly lon: number;
  readonly lat: number;
  readonly elevationM: number;
  readonly postcode: string;
  readonly plateCode: string;
  readonly cniePrefix: string;
  readonly dialect: "Darija" | "Shamal" | "Oriental" | "Tachelhit" | "Tamazight" | "Tarifit" | "Hassaniya";
  readonly economicPillars: readonly string[];
  readonly iconicLandmark: string;
  readonly hasLgv: boolean;
  readonly hasRail: boolean;
  readonly hasAirport: boolean;
}

export const MOROCCO_CITY_ATLAS: readonly MoroccanCityAtlasProfile[] = [
  { slug: "casablanca", nameFr: "Casablanca", nameAr: "الدار البيضاء", nameZgh: "ⵜⴰⴷⴷⴰⵔⵜ ⵜⴰⵎⵍⵍⴰⵍⵜ", regionCode: "06", lon: -7.5898, lat: 33.5731, elevationM: 27, postcode: "20000", plateCode: "6–13", cniePrefix: "BE", dialect: "Darija", economicPillars: ["Finance", "Port Trade", "Aerospace", "Software"], iconicLandmark: "Hassan II Mosque", hasLgv: true, hasRail: true, hasAirport: true },
  { slug: "rabat", nameFr: "Rabat", nameAr: "الرباط", nameZgh: "ⵕⵕⴱⴰⵟ", regionCode: "04", lon: -6.8498, lat: 34.0209, elevationM: 53, postcode: "10000", plateCode: "1–2", cniePrefix: "A", dialect: "Darija", economicPillars: ["Government", "Tech", "Research", "Diplomacy"], iconicLandmark: "Hassan Tower & Oudayas", hasLgv: true, hasRail: true, hasAirport: true },
  { slug: "tanger", nameFr: "Tanger", nameAr: "طنجة", nameZgh: "ⵟⴰⵏⵊⴰ", regionCode: "01", lon: -5.8327, lat: 35.7595, elevationM: 20, postcode: "90000", plateCode: "40–41", cniePrefix: "K", dialect: "Shamal", economicPillars: ["Tanger Med", "Automotive", "Logistics", "Tourism"], iconicLandmark: "Cap Spartel & Kasbah", hasLgv: true, hasRail: true, hasAirport: true },
  { slug: "marrakech", nameFr: "Marrakech", nameAr: "مراكش", nameZgh: "ⵎⵕⵕⴰⴽⵛ", regionCode: "07", lon: -7.9811, lat: 31.6295, elevationM: 466, postcode: "40000", plateCode: "26–28", cniePrefix: "EE", dialect: "Darija", economicPillars: ["Tourism", "Hospitality", "Crafts", "Real Estate"], iconicLandmark: "Koutoubia & Jemaa el-Fna", hasLgv: false, hasRail: true, hasAirport: true },
  { slug: "fes", nameFr: "Fès", nameAr: "فاس", nameZgh: "ⴼⴰⵙ", regionCode: "03", lon: -4.9998, lat: 34.0331, elevationM: 400, postcode: "30000", plateCode: "15–16", cniePrefix: "C", dialect: "Darija", economicPillars: ["Crafts", "Zellige", "Universities", "Agro-Food"], iconicLandmark: "Al-Qarawiyyin & Medina", hasLgv: false, hasRail: true, hasAirport: true },
  { slug: "agadir", nameFr: "Agadir", nameAr: "أكادير", nameZgh: "ⴰⴳⴰⴷⵉⵔ", regionCode: "09", lon: -9.5981, lat: 30.4278, elevationM: 23, postcode: "80000", plateCode: "33", cniePrefix: "J", dialect: "Tachelhit", economicPillars: ["Fisheries", "Agriculture", "Tourism", "Argan"], iconicLandmark: "Agadir Oufella & Bay", hasLgv: false, hasRail: false, hasAirport: true },
  { slug: "meknes", nameFr: "Meknès", nameAr: "مكناس", nameZgh: "ⵎⴽⵏⴰⵙ", regionCode: "03", lon: -5.5473, lat: 33.8935, elevationM: 552, postcode: "50000", plateCode: "20–21", cniePrefix: "D", dialect: "Darija", economicPillars: ["Olive Oil", "Agriculture", "Heritage", "Industry"], iconicLandmark: "Bab Mansour", hasLgv: false, hasRail: true, hasAirport: false },
  { slug: "oujda", nameFr: "Oujda", nameAr: "وجدة", nameZgh: "ⵡⵊⴷⴰ", regionCode: "02", lon: -1.9086, lat: 34.6814, elevationM: 550, postcode: "60000", plateCode: "48", cniePrefix: "F", dialect: "Oriental", economicPillars: ["Services", "Education", "Trade", "Renewables"], iconicLandmark: "Bab Sidi Abdelwahab", hasLgv: false, hasRail: true, hasAirport: true },
  { slug: "kenitra", nameFr: "Kénitra", nameAr: "القنيطرة", nameZgh: "ⵇⵏⵉⵟⵔⴰ", regionCode: "04", lon: -6.5802, lat: 34.261, elevationM: 12, postcode: "14000", plateCode: "36", cniePrefix: "G", dialect: "Darija", economicPillars: ["Automotive AFZ", "Agriculture", "Energy"], iconicLandmark: "Mehdia Beach & Sebou", hasLgv: true, hasRail: true, hasAirport: false },
  { slug: "tetouan", nameFr: "Tétouan", nameAr: "تطوان", nameZgh: "ⵜⵉⵟⵟⴰⵡⵉⵏ", regionCode: "01", lon: -5.3684, lat: 35.5889, elevationM: 90, postcode: "93000", plateCode: "44", cniePrefix: "L", dialect: "Shamal", economicPillars: ["Tourism", "Education", "Crafts", "Commerce"], iconicLandmark: "Andalusian Medina", hasLgv: false, hasRail: false, hasAirport: true },
  { slug: "sale", nameFr: "Salé", nameAr: "سلا", nameZgh: "ⵙⵍⴰ", regionCode: "04", lon: -6.7985, lat: 34.0531, elevationM: 18, postcode: "11000", plateCode: "3", cniePrefix: "AB", dialect: "Darija", economicPillars: ["Offshoring", "Tech", "Pottery", "Aviation"], iconicLandmark: "Bab Lamrissa", hasLgv: false, hasRail: true, hasAirport: true },
  { slug: "mohammedia", nameFr: "Mohammedia", nameAr: "المحمدية", nameZgh: "ⵎⵓⵃⵎⵎⴰⴷⵉⵢⴰ", regionCode: "06", lon: -7.3829, lat: 33.6861, elevationM: 14, postcode: "28800", plateCode: "14", cniePrefix: "T", dialect: "Darija", economicPillars: ["Energy Port", "Industry", "Higher Ed"], iconicLandmark: "Kasbah & Sablettes", hasLgv: false, hasRail: true, hasAirport: false },
  { slug: "nador", nameFr: "Nador", nameAr: "الناظور", nameZgh: "ⵏⵏⴰⴹⵓⵔ", regionCode: "02", lon: -2.9335, lat: 35.1681, elevationM: 16, postcode: "62000", plateCode: "51", cniePrefix: "S", dialect: "Tarifit", economicPillars: ["Maritime", "Trade", "Steel", "Fisheries"], iconicLandmark: "Marchica Lagoon", hasLgv: false, hasRail: true, hasAirport: true },
  { slug: "eljadida", nameFr: "El Jadida", nameAr: "الجديدة", nameZgh: "ⵊⴷⵉⴷⴰ", regionCode: "06", lon: -8.5007, lat: 33.2316, elevationM: 18, postcode: "24000", plateCode: "34", cniePrefix: "M", dialect: "Darija", economicPillars: ["Jorf Lasfar", "Chemicals", "Tourism", "Agri"], iconicLandmark: "Portuguese Cistern", hasLgv: false, hasRail: true, hasAirport: false },
  { slug: "safi", nameFr: "Safi", nameAr: "آسفي", nameZgh: "ⴰⵙⴼⵉ", regionCode: "07", lon: -9.2372, lat: 32.2994, elevationM: 34, postcode: "46000", plateCode: "31", cniePrefix: "HH", dialect: "Darija", economicPillars: ["Pottery", "Sardines", "Port", "Energy"], iconicLandmark: "Colline des Potiers", hasLgv: false, hasRail: true, hasAirport: false },
  { slug: "essaouira", nameFr: "Essaouira", nameAr: "الصويرة", nameZgh: "ⵜⴰⵙⵙⵓⵔⵜ", regionCode: "07", lon: -9.7595, lat: 31.5085, elevationM: 12, postcode: "44000", plateCode: "30", cniePrefix: "N", dialect: "Tachelhit", economicPillars: ["Tourism", "Wind Sports", "Argan", "Thuya Wood"], iconicLandmark: "Skala de la Kasbah", hasLgv: false, hasRail: false, hasAirport: true },
  { slug: "chefchaouen", nameFr: "Chefchaouen", nameAr: "شفشاون", nameZgh: "ⴰⵛⵛⴰⵡⵏ", regionCode: "01", lon: -5.2684, lat: 35.1688, elevationM: 600, postcode: "91000", plateCode: "45", cniePrefix: "LC", dialect: "Shamal", economicPillars: ["Eco-Tourism", "Crafts", "Mountain Agri"], iconicLandmark: "Blue Medina & Ras El Maa", hasLgv: false, hasRail: false, hasAirport: false },
  { slug: "alhoceima", nameFr: "Al Hoceima", nameAr: "الحسيمة", nameZgh: "ⵍⵃⵓⵙⵉⵎⴰ", regionCode: "01", lon: -3.9372, lat: 35.2517, elevationM: 50, postcode: "32000", plateCode: "50", cniePrefix: "R", dialect: "Tarifit", economicPillars: ["Coastal Tourism", "Fisheries", "Port"], iconicLandmark: "Quemado Bay", hasLgv: false, hasRail: false, hasAirport: true },
  { slug: "benimellal", nameFr: "Béni Mellal", nameAr: "بني ملال", nameZgh: "ⴰⵢⵜ ⵎⵍⵍⴰⵍ", regionCode: "05", lon: -6.3498, lat: 32.3373, elevationM: 625, postcode: "23000", plateCode: "39", cniePrefix: "I", dialect: "Tamazight", economicPillars: ["Agro-Industry", "Citrus", "Olive Oil"], iconicLandmark: "Aïn Asserdoune", hasLgv: false, hasRail: false, hasAirport: true },
  { slug: "khouribga", nameFr: "Khouribga", nameAr: "خريبكة", nameZgh: "ⵅⵓⵔⵉⴱⴳⴰ", regionCode: "05", lon: -6.9063, lat: 32.8811, elevationM: 786, postcode: "25000", plateCode: "38", cniePrefix: "Q", dialect: "Darija", economicPillars: ["Phosphates", "Tech (1337)", "Industry"], iconicLandmark: "1337 Campus & OCP Heritage", hasLgv: false, hasRail: true, hasAirport: false },
  { slug: "settat", nameFr: "Settat", nameAr: "سطات", nameZgh: "ⵙⵟⵟⴰⵜ", regionCode: "06", lon: -7.6166, lat: 33.001, elevationM: 365, postcode: "26000", plateCode: "35", cniePrefix: "W", dialect: "Darija", economicPillars: ["University", "Grains", "Logistics"], iconicLandmark: "Chaouia Plateau & UH1", hasLgv: false, hasRail: true, hasAirport: false },
  { slug: "ifrane", nameFr: "Ifrane", nameAr: "إفران", nameZgh: "ⵉⴼⵔⴰⵏ", regionCode: "03", lon: -5.1101, lat: 33.5228, elevationM: 1665, postcode: "53000", plateCode: "23", cniePrefix: "DA", dialect: "Tamazight", economicPillars: ["Education (AUI)", "Mountain Tourism"], iconicLandmark: "Cedar Forest & Stone Lion", hasLgv: false, hasRail: false, hasAirport: false },
  { slug: "taza", nameFr: "Taza", nameAr: "تازة", nameZgh: "ⵜⴰⵣⴰ", regionCode: "03", lon: -4.0101, lat: 34.2133, elevationM: 580, postcode: "35000", plateCode: "49", cniePrefix: "ZH", dialect: "Darija", economicPillars: ["Corridor Trade", "Wind Energy", "Olive"], iconicLandmark: "Friouato Caves", hasLgv: false, hasRail: true, hasAirport: false },
  { slug: "errachidia", nameFr: "Errachidia", nameAr: "الرشيدية", nameZgh: "ⵉⵎⵜⵖⵔⵏ", regionCode: "08", lon: -4.4266, lat: 31.9314, elevationM: 1030, postcode: "52000", plateCode: "25", cniePrefix: "U", dialect: "Tamazight", economicPillars: ["Dates", "Desert Tourism", "Administration"], iconicLandmark: "Ziz Valley & Merzouga", hasLgv: false, hasRail: false, hasAirport: true },
  { slug: "ouarzazate", nameFr: "Ouarzazate", nameAr: "ورزازات", nameZgh: "ⵡⴰⵔⵣⴰⵣⴰⵜ", regionCode: "08", lon: -6.9063, lat: 30.9189, elevationM: 1150, postcode: "45000", plateCode: "32", cniePrefix: "P", dialect: "Tachelhit", economicPillars: ["Solar Energy (Noor)", "Cinema", "Tourism"], iconicLandmark: "Aït-Ben-Haddou & Noor CSP", hasLgv: false, hasRail: false, hasAirport: true },
  { slug: "taroudant", nameFr: "Taroudant", nameAr: "تارودانت", nameZgh: "ⵜⴰⵔⵓⴷⴰⵏⵜ", regionCode: "09", lon: -8.877, lat: 30.4703, elevationM: 230, postcode: "83000", plateCode: "46", cniePrefix: "JC", dialect: "Tachelhit", economicPillars: ["Citrus", "Saffron", "Argan", "Crafts"], iconicLandmark: "Ochre Ramparts", hasLgv: false, hasRail: false, hasAirport: false },
  { slug: "tiznit", nameFr: "Tiznit", nameAr: "تيزنيت", nameZgh: "ⵜⵉⵣⵏⵉⵜ", regionCode: "09", lon: -9.7316, lat: 29.6974, elevationM: 225, postcode: "85000", plateCode: "47", cniePrefix: "JE", dialect: "Tachelhit", economicPillars: ["Silver Jewelry", "Agriculture", "Coast"], iconicLandmark: "Source Bleue & Ramparts", hasLgv: false, hasRail: false, hasAirport: false },
  { slug: "guelmim", nameFr: "Guelmim", nameAr: "كلميم", nameZgh: "ⴳⵍⵎⵉⵎ", regionCode: "10", lon: -10.0574, lat: 28.987, elevationM: 300, postcode: "81000", plateCode: "66", cniePrefix: "JA", dialect: "Hassaniya", economicPillars: ["Regional Hub", "Camel Market", "Agri"], iconicLandmark: "Gateway to Sahara", hasLgv: false, hasRail: false, hasAirport: true },
  { slug: "tantan", nameFr: "Tan-Tan", nameAr: "طانطان", nameZgh: "ⵟⴰⵏⵟⴰⵏ", regionCode: "10", lon: -11.1032, lat: 28.438, elevationM: 60, postcode: "82000", plateCode: "68", cniePrefix: "JF", dialect: "Hassaniya", economicPillars: ["Fishing Port", "Energy", "Heritage"], iconicLandmark: "Moussem of Tan-Tan", hasLgv: false, hasRail: false, hasAirport: true },
  { slug: "laayoune", nameFr: "Laâyoune", nameAr: "العيون", nameZgh: "ⵍⵄⵢⵓⵏ", regionCode: "11", lon: -13.2033, lat: 27.1536, elevationM: 68, postcode: "70000", plateCode: "69", cniePrefix: "SH", dialect: "Hassaniya", economicPillars: ["Phosphates", "Wind/Solar", "Fisheries"], iconicLandmark: "Place Méchouar & CHU", hasLgv: false, hasRail: false, hasAirport: true },
  { slug: "boujdour", nameFr: "Boujdour", nameAr: "بوجدور", nameZgh: "ⴱⵓⵊⴷⵓⵔ", regionCode: "11", lon: -14.4847, lat: 26.1256, elevationM: 10, postcode: "71000", plateCode: "70", cniePrefix: "SL", dialect: "Hassaniya", economicPillars: ["Wind Energy", "Fishing", "Solar"], iconicLandmark: "Historic Lighthouse", hasLgv: false, hasRail: false, hasAirport: false },
  { slug: "dakhla", nameFr: "Dakhla", nameAr: "الداخلة", nameZgh: "ⴷⴷⴰⵅⵍⴰ", regionCode: "12", lon: -15.9399, lat: 23.7152, elevationM: 8, postcode: "73000", plateCode: "74", cniePrefix: "OD", dialect: "Hassaniya", economicPillars: ["Kitesurf Tourism", "Blue Economy", "Renewables", "Port"], iconicLandmark: "Dakhla Lagoon & White Dune", hasLgv: false, hasRail: false, hasAirport: true },
];

export function findCityAtlasProfile(query: string): readonly MoroccanCityAtlasProfile[] {
  const q = query.trim().toLowerCase();
  if (!q) return MOROCCO_CITY_ATLAS;
  return MOROCCO_CITY_ATLAS.filter(
    (c) =>
      c.slug.includes(q) ||
      c.nameFr.toLowerCase().includes(q) ||
      c.nameAr.includes(q) ||
      c.nameZgh.includes(q) ||
      c.postcode.startsWith(q) ||
      c.regionCode === q
  );
}
