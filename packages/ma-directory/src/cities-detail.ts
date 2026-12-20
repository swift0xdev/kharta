/**
 * Enriched Moroccan city intelligence profiles combining postcode prefix,
 * landline area prefix, vehicle plate code(s), Merchich EPSG zone, airport/port/rail links.
 */

export interface CityDetailProfile {
  readonly name: string;
  readonly ar: string;
  readonly zgh: string;
  readonly regionCode: string;
  readonly communeCode: string;
  readonly postcodeMain: string;
  readonly phoneArea: string | null;
  readonly plateCodes: readonly number[];
  readonly merchichEpsg: 26191 | 26192 | 26194 | 26195;
  readonly airportIata: string | null;
  readonly hasPort: boolean;
  readonly hasRail: boolean;
  readonly lon: number;
  readonly lat: number;
}

export const MOROCCO_CITY_PROFILES: readonly CityDetailProfile[] = [
  { name: "Casablanca", ar: "الدار البيضاء", zgh: "ⴰⵏⴼⴰ", regionCode: "06", communeCode: "06.141.01.0", postcodeMain: "20000", phoneArea: "0522", plateCodes: [6, 7, 8, 9, 10, 11, 12, 14, 72], merchichEpsg: 26191, airportIata: "CMN", hasPort: true, hasRail: true, lon: -7.5898, lat: 33.5731 },
  { name: "Rabat", ar: "الرباط", zgh: "ⵕⵕⴱⴰⵟ", regionCode: "04", communeCode: "04.421.01.0", postcodeMain: "10000", phoneArea: "0537", plateCodes: [1], merchichEpsg: 26191, airportIata: "RBA", hasPort: false, hasRail: true, lon: -6.8498, lat: 34.0209 },
  { name: "Salé", ar: "سلا", zgh: "ⵙⵍⴰ", regionCode: "04", communeCode: "04.441.01.0", postcodeMain: "11000", phoneArea: "0537", plateCodes: [2, 3], merchichEpsg: 26191, airportIata: "RBA", hasPort: false, hasRail: true, lon: -6.7985, lat: 34.0531 },
  { name: "Témara", ar: "تمارة", zgh: "ⵜⵎⴰⵔⴰ", regionCode: "04", communeCode: "04.501.01.07", postcodeMain: "12000", phoneArea: "0537", plateCodes: [4], merchichEpsg: 26191, airportIata: "RBA", hasPort: false, hasRail: true, lon: -6.9066, lat: 33.9287 },
  { name: "Fès", ar: "فاس", zgh: "ⴼⴰⵙ", regionCode: "03", communeCode: "03.231.01.0", postcodeMain: "30000", phoneArea: "0535", plateCodes: [15, 16, 17], merchichEpsg: 26191, airportIata: "FEZ", hasPort: false, hasRail: true, lon: -5.0003, lat: 34.0331 },
  { name: "Marrakech", ar: "مراكش", zgh: "ⵎⵕⵕⴰⴽⵛ", regionCode: "07", communeCode: "07.351.01.0", postcodeMain: "40000", phoneArea: "0524", plateCodes: [26, 27, 28], merchichEpsg: 26192, airportIata: "RAK", hasPort: false, hasRail: true, lon: -7.9811, lat: 31.6295 },
  { name: "Tanger", ar: "طنجة", zgh: "ⵟⴰⵏⵊⴰ", regionCode: "01", communeCode: "01.511.01.0", postcodeMain: "90000", phoneArea: "0539", plateCodes: [40], merchichEpsg: 26191, airportIata: "TNG", hasPort: true, hasRail: true, lon: -5.834, lat: 35.7595 },
  { name: "Agadir", ar: "أكادير", zgh: "ⴰⴳⴰⴷⵉⵔ", regionCode: "09", communeCode: "09.001.01.01", postcodeMain: "80000", phoneArea: "0528", plateCodes: [33], merchichEpsg: 26192, airportIata: "AGA", hasPort: true, hasRail: false, lon: -9.5981, lat: 30.4278 },
  { name: "Meknès", ar: "مكناس", zgh: "ⵎⴽⵏⴰⵙ", regionCode: "03", communeCode: "03.061.01.01", postcodeMain: "50000", phoneArea: "0535", plateCodes: [20, 21], merchichEpsg: 26191, airportIata: null, hasPort: false, hasRail: true, lon: -5.5473, lat: 33.8935 },
  { name: "Oujda", ar: "وجدة", zgh: "ⵡⵊⴷⴰ", regionCode: "02", communeCode: "02.411.01.23", postcodeMain: "60000", phoneArea: "0536", plateCodes: [48], merchichEpsg: 26191, airportIata: "OUD", hasPort: false, hasRail: true, lon: -1.9086, lat: 34.6814 },
  { name: "Kénitra", ar: "القنيطرة", zgh: "ⵇⵏⵉⵟⵔⴰ", regionCode: "04", communeCode: "04.281.01.01", postcodeMain: "14000", phoneArea: "0537", plateCodes: [59], merchichEpsg: 26191, airportIata: null, hasPort: true, hasRail: true, lon: -6.5802, lat: 34.261 },
  { name: "Tétouan", ar: "تطوان", zgh: "ⵜⵉⵟⵟⴰⵡⵉⵏ", regionCode: "01", communeCode: "01.571.01.11", postcodeMain: "93000", phoneArea: "0539", plateCodes: [44], merchichEpsg: 26191, airportIata: "TTU", hasPort: false, hasRail: false, lon: -5.3684, lat: 35.5785 },
  { name: "Mohammedia", ar: "المحمدية", zgh: "ⵎⵓⵃⵎⵎⴰⴷⵉⵢⴰ", regionCode: "06", communeCode: "06.371.01.01", postcodeMain: "28800", phoneArea: "0523", plateCodes: [13], merchichEpsg: 26191, airportIata: null, hasPort: true, hasRail: true, lon: -7.383, lat: 33.6861 },
  { name: "El Jadida", ar: "الجديدة", zgh: "ⵎⴰⵣⴰⴳⴰⵏ", regionCode: "06", communeCode: "06.181.01.03", postcodeMain: "24000", phoneArea: "0523", plateCodes: [55], merchichEpsg: 26191, airportIata: null, hasPort: true, hasRail: true, lon: -8.5007, lat: 33.2316 },
  { name: "Safi", ar: "آسفي", zgh: "ⴰⵙⴼⵉ", regionCode: "07", communeCode: "07.431.01.03", postcodeMain: "46000", phoneArea: "0524", plateCodes: [54], merchichEpsg: 26192, airportIata: null, hasPort: true, hasRail: true, lon: -9.2372, lat: 32.2994 },
  { name: "Settat", ar: "سطات", zgh: "ⵙⵟⵟⴰⵟ", regionCode: "06", communeCode: "06.461.01.15", postcodeMain: "26000", phoneArea: "0523", plateCodes: [56], merchichEpsg: 26191, airportIata: null, hasPort: false, hasRail: true, lon: -7.6166, lat: 33.001 },
  { name: "Berrechid", ar: "برشيد", zgh: "ⴱⵔⵔⵛⵉⴷ", regionCode: "06", communeCode: "06.117.01.03", postcodeMain: "26100", phoneArea: "0522", plateCodes: [81], merchichEpsg: 26191, airportIata: null, hasPort: false, hasRail: true, lon: -7.5819, lat: 33.2655 },
  { name: "Béni Mellal", ar: "بني ملال", zgh: "ⴰⵢⵜ ⵎⵍⵍⴰⵍ", regionCode: "05", communeCode: "05.091.01.01", postcodeMain: "23000", phoneArea: "0523", plateCodes: [61], merchichEpsg: 26191, airportIata: "BEM", hasPort: false, hasRail: false, lon: -6.3498, lat: 32.3373 },
  { name: "Khouribga", ar: "خريبكة", zgh: "ⵅⵓⵔⵉⴱⴳⴰ", regionCode: "05", communeCode: "05.311.01.07", postcodeMain: "25000", phoneArea: "0523", plateCodes: [57], merchichEpsg: 26191, airportIata: null, hasPort: false, hasRail: true, lon: -6.9063, lat: 32.8811 },
  { name: "Nador", ar: "الناضور", zgh: "ⵏⵏⴰⴹⵓⵔ", regionCode: "02", communeCode: "02.381.01.05", postcodeMain: "62000", phoneArea: "0536", plateCodes: [50], merchichEpsg: 26191, airportIata: "NDR", hasPort: true, hasRail: true, lon: -2.9287, lat: 35.1681 },
  { name: "Berkane", ar: "بركان", zgh: "ⴱⵔⴽⴰⵏ", regionCode: "02", communeCode: "02.113.01.09", postcodeMain: "63300", phoneArea: "0536", plateCodes: [49], merchichEpsg: 26191, airportIata: null, hasPort: false, hasRail: false, lon: -2.32, lat: 34.92 },
  { name: "Al Hoceima", ar: "الحسيمة", zgh: "ⵍⵃⵓⵙⵉⵎⴰ", regionCode: "01", communeCode: "01.051.01.01", postcodeMain: "32000", phoneArea: "0539", plateCodes: [45], merchichEpsg: 26191, airportIata: "AHU", hasPort: true, hasRail: false, lon: -3.9372, lat: 35.2517 },
  { name: "Larache", ar: "العرائش", zgh: "ⵍⵄⵔⴰⵢⵛ", regionCode: "01", communeCode: "01.331.01.03", postcodeMain: "92000", phoneArea: "0539", plateCodes: [42], merchichEpsg: 26191, airportIata: null, hasPort: true, hasRail: false, lon: -6.1557, lat: 35.1932 },
  { name: "Chefchaouen", ar: "شفشاون", zgh: "ⵛⴰⵡⵏ", regionCode: "01", communeCode: "01.151.01.01", postcodeMain: "91000", phoneArea: "0539", plateCodes: [43], merchichEpsg: 26191, airportIata: null, hasPort: false, hasRail: false, lon: -5.2636, lat: 35.1688 },
  { name: "Taza", ar: "تازة", zgh: "ⵜⴰⵣⴰ", regionCode: "03", communeCode: "03.561.01.11", postcodeMain: "35000", phoneArea: "0535", plateCodes: [46], merchichEpsg: 26191, airportIata: null, hasPort: false, hasRail: true, lon: -4.0088, lat: 34.2133 },
  { name: "Ifrane", ar: "إفران", zgh: "ⵉⴼⵔⴰⵏ", regionCode: "03", communeCode: "03.271.01.03", postcodeMain: "53000", phoneArea: "0535", plateCodes: [23], merchichEpsg: 26191, airportIata: null, hasPort: false, hasRail: false, lon: -5.1109, lat: 33.5228 },
  { name: "Khémisset", ar: "الخميسات", zgh: "ⵅⵎⵉⵙⴰⵜ", regionCode: "04", communeCode: "04.291.01.01", postcodeMain: "15000", phoneArea: "0537", plateCodes: [5], merchichEpsg: 26191, airportIata: null, hasPort: false, hasRail: false, lon: -6.0663, lat: 33.824 },
  { name: "Essaouira", ar: "الصويرة", zgh: "ⵎⵓⴳⴰⴷⵓⵔ", regionCode: "07", communeCode: "07.211.01.05", postcodeMain: "44000", phoneArea: "0524", plateCodes: [32], merchichEpsg: 26192, airportIata: "ESU", hasPort: true, hasRail: false, lon: -9.7595, lat: 31.5085 },
  { name: "Ouarzazate", ar: "ورزازات", zgh: "ⵡⴰⵔⵣⴰⵣⴰⵜ", regionCode: "08", communeCode: "08.401.01.07", postcodeMain: "45000", phoneArea: "0524", plateCodes: [38], merchichEpsg: 26192, airportIata: "OZZ", hasPort: false, hasRail: false, lon: -6.9063, lat: 30.9189 },
  { name: "Errachidia", ar: "الرشيدية", zgh: "ⵉⵎⵜⵖⵔⵏ", regionCode: "08", communeCode: "08.201.01.05", postcodeMain: "52000", phoneArea: "0535", plateCodes: [25], merchichEpsg: 26192, airportIata: "ERH", hasPort: false, hasRail: false, lon: -4.4266, lat: 31.9314 },
  { name: "Taroudannt", ar: "تارودانت", zgh: "ⵜⴰⵔⵓⴷⴰⵏⵜ", regionCode: "09", communeCode: "09.541.01.13", postcodeMain: "83000", phoneArea: "0528", plateCodes: [36], merchichEpsg: 26192, airportIata: null, hasPort: false, hasRail: false, lon: -8.8769, lat: 30.4703 },
  { name: "Inezgane", ar: "إنزكان", zgh: "ⵉⵏⵣⴳⴳⴰⵏ", regionCode: "09", communeCode: "09.273.01.15", postcodeMain: "86350", phoneArea: "0528", plateCodes: [34], merchichEpsg: 26192, airportIata: "AGA", hasPort: false, hasRail: false, lon: -9.538, lat: 30.3554 },
  { name: "Tiznit", ar: "تيزنيت", zgh: "ⵜⵉⵣⵏⵉⵜ", regionCode: "09", communeCode: "09.581.01.07", postcodeMain: "85000", phoneArea: "0528", plateCodes: [37], merchichEpsg: 26192, airportIata: null, hasPort: false, hasRail: false, lon: -9.7316, lat: 29.6974 },
  { name: "Guelmim", ar: "كلميم", zgh: "ⴳⵓⵍⵎⵉⵎ", regionCode: "10", communeCode: "10.261.01.03", postcodeMain: "81000", phoneArea: "0528", plateCodes: [64], merchichEpsg: 26192, airportIata: "GLN", hasPort: false, hasRail: false, lon: -10.0574, lat: 28.987 },
  { name: "Tan-Tan", ar: "طانطان", zgh: "ⵟⴰⵏⵟⴰⵏ", regionCode: "10", communeCode: "10.521.01.01", postcodeMain: "82000", phoneArea: "0528", plateCodes: [65], merchichEpsg: 26194, airportIata: "TTA", hasPort: true, hasRail: false, lon: -11.1032, lat: 28.438 },
  { name: "Laâyoune", ar: "العيون", zgh: "ⵍⵄⵢⵓⵏ", regionCode: "11", communeCode: "11.321.01.03", postcodeMain: "70000", phoneArea: "0528", plateCodes: [68], merchichEpsg: 26194, airportIata: "EUN", hasPort: true, hasRail: false, lon: -13.1999, lat: 27.1536 },
  { name: "Dakhla", ar: "الداخلة", zgh: "ⴷⴷⴰⵅⵍⴰ", regionCode: "12", communeCode: "12.391.01.01", postcodeMain: "73000", phoneArea: "0528", plateCodes: [70], merchichEpsg: 26195, airportIata: "VIL", hasPort: true, hasRail: false, lon: -15.9399, lat: 23.7152 },
];

export function findCityDetail(query: string): CityDetailProfile | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  return (
    MOROCCO_CITY_PROFILES.find(
      (c) =>
        c.name.toLowerCase() === q ||
        c.ar === query.trim() ||
        c.communeCode === q ||
        c.postcodeMain === q ||
        c.airportIata?.toLowerCase() === q
    ) ??
    MOROCCO_CITY_PROFILES.find(
      (c) => c.name.toLowerCase().includes(q) || c.ar.includes(query.trim())
    ) ??
    null
  );
}
