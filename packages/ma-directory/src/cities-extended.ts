/**
 * Extended secondary Moroccan cities & towns reference index (postcodes, landline areas,
 * plate codes, region codes, coordinates) complementing the 37 primary hubs in `cities-detail.ts`.
 */

export interface ExtendedCityRef {
  readonly name: string;
  readonly ar: string;
  readonly regionCode: string;
  readonly postcode: string;
  readonly phoneArea: string;
  readonly plateCode: number | null;
  readonly lon: number;
  readonly lat: number;
}

export const MOROCCO_EXTENDED_CITIES: readonly ExtendedCityRef[] = [
  { name: "Assilah", ar: "أصيلة", regionCode: "01", postcode: "90050", phoneArea: "0539", plateCode: 40, lon: -6.0342, lat: 35.465 },
  { name: "Ksar El Kebir", ar: "القصر الكبير", regionCode: "01", postcode: "92150", phoneArea: "0539", plateCode: 42, lon: -5.9037, lat: 35.0017 },
  { name: "Ouezzane", ar: "وزان", regionCode: "01", postcode: "94000", phoneArea: "0537", plateCode: 78, lon: -5.5819, lat: 34.7973 },
  { name: "M'diq", ar: "المضيق", regionCode: "01", postcode: "93100", phoneArea: "0539", plateCode: 75, lon: -5.3253, lat: 35.6858 },
  { name: "Fnideq", ar: "الفنيدق", regionCode: "01", postcode: "93200", phoneArea: "0539", plateCode: 75, lon: -5.3575, lat: 35.8491 },
  { name: "Martil", ar: "مرتيل", regionCode: "01", postcode: "93150", phoneArea: "0539", plateCode: 75, lon: -5.2752, lat: 35.6166 },
  { name: "Taourirt", ar: "تاوريرت", regionCode: "02", postcode: "65800", phoneArea: "0536", plateCode: 51, lon: -2.8973, lat: 34.4073 },
  { name: "Guercif", ar: "جرسيف", regionCode: "02", postcode: "35100", phoneArea: "0535", plateCode: 77, lon: -3.3536, lat: 34.2257 },
  { name: "Driouch", ar: "الدريوش", regionCode: "02", postcode: "62100", phoneArea: "0536", plateCode: 76, lon: -3.3886, lat: 34.9767 },
  { name: "Jerada", ar: "جرادة", regionCode: "02", postcode: "64000", phoneArea: "0536", plateCode: 52, lon: -2.1667, lat: 34.3167 },
  { name: "Bouarfa", ar: "بوعرفة", regionCode: "02", postcode: "61000", phoneArea: "0536", plateCode: 53, lon: -1.9647, lat: 32.5308 },
  { name: "Saïdia", ar: "السعيدية", regionCode: "02", postcode: "63360", phoneArea: "0536", plateCode: 49, lon: -2.2305, lat: 35.0837 },
  { name: "Sefrou", ar: "صفرو", regionCode: "03", postcode: "31000", phoneArea: "0535", plateCode: 18, lon: -4.835, lat: 33.8315 },
  { name: "Azrou", ar: "أزرو", regionCode: "03", postcode: "53100", phoneArea: "0535", plateCode: 23, lon: -5.221, lat: 33.4344 },
  { name: "El Hajeb", ar: "الحاجب", regionCode: "03", postcode: "51000", phoneArea: "0535", plateCode: 22, lon: -5.371, lat: 33.6878 },
  { name: "Taounate", ar: "تاونات", regionCode: "03", postcode: "34000", phoneArea: "0535", plateCode: 47, lon: -4.6401, lat: 34.5369 },
  { name: "Boulemane", ar: "بولمان", regionCode: "03", postcode: "31100", phoneArea: "0535", plateCode: 19, lon: -4.7306, lat: 33.3627 },
  { name: "Sidi Slimane", ar: "سيدي سليمان", regionCode: "04", postcode: "14200", phoneArea: "0537", plateCode: 79, lon: -5.925, lat: 34.2648 },
  { name: "Sidi Kacem", ar: "سيدي قاسم", regionCode: "04", postcode: "16000", phoneArea: "0537", plateCode: 60, lon: -5.7077, lat: 34.2215 },
  { name: "Tiflet", ar: "تيفلت", regionCode: "04", postcode: "15400", phoneArea: "0537", plateCode: 5, lon: -6.3065, lat: 33.8947 },
  { name: "Skhirate", ar: "الصخيرات", regionCode: "04", postcode: "12050", phoneArea: "0537", plateCode: 4, lon: -7.0317, lat: 33.8529 },
  { name: "Khénifra", ar: "خنيفرة", regionCode: "05", postcode: "54000", phoneArea: "0535", plateCode: 24, lon: -5.6675, lat: 32.9391 },
  { name: "Fquih Ben Salah", ar: "الفقيه بن صالح", regionCode: "05", postcode: "23200", phoneArea: "0523", plateCode: 84, lon: -6.6877, lat: 32.5009 },
  { name: "Azilal", ar: "أزيلال", regionCode: "05", postcode: "22000", phoneArea: "0523", plateCode: 62, lon: -6.5711, lat: 31.9616 },
  { name: "Oued Zem", ar: "وادي زم", regionCode: "05", postcode: "25350", phoneArea: "0523", plateCode: 57, lon: -6.5736, lat: 32.8627 },
  { name: "Kasba Tadla", ar: "قصبة تادلة", regionCode: "05", postcode: "23100", phoneArea: "0523", plateCode: 61, lon: -6.2683, lat: 32.5978 },
  { name: "Bouznika", ar: "بوزنيقة", regionCode: "06", postcode: "13000", phoneArea: "0537", plateCode: 58, lon: -7.1597, lat: 33.7894 },
  { name: "Benslimane", ar: "بن سليمان", regionCode: "06", postcode: "13100", phoneArea: "0523", plateCode: 58, lon: -7.1211, lat: 33.6122 },
  { name: "Bouskoura", ar: "بوسكورة", regionCode: "06", postcode: "27182", phoneArea: "0522", plateCode: 73, lon: -7.6524, lat: 33.4489 },
  { name: "Azemmour", ar: "أزمور", regionCode: "06", postcode: "24100", phoneArea: "0523", plateCode: 55, lon: -8.3425, lat: 33.2878 },
  { name: "Sidi Bennour", ar: "سيدي بنور", regionCode: "06", postcode: "24350", phoneArea: "0523", plateCode: 82, lon: -8.4275, lat: 32.6524 },
  { name: "Ben Guerir", ar: "بنجرير", regionCode: "07", postcode: "43150", phoneArea: "0524", plateCode: 83, lon: -7.9538, lat: 32.2359 },
  { name: "El Kelâa des Sraghna", ar: "قلعة السراغنة", regionCode: "07", postcode: "43000", phoneArea: "0524", plateCode: 31, lon: -7.4083, lat: 32.0481 },
  { name: "Youssoufia", ar: "اليوسفية", regionCode: "07", postcode: "46300", phoneArea: "0524", plateCode: 85, lon: -8.5292, lat: 32.2463 },
  { name: "Chichaoua", ar: "شيشاوة", regionCode: "07", postcode: "41000", phoneArea: "0524", plateCode: 30, lon: -8.7647, lat: 31.5441 },
  { name: "Midelt", ar: "ميدلت", regionCode: "08", postcode: "54350", phoneArea: "0535", plateCode: 80, lon: -4.7451, lat: 32.6852 },
  { name: "Tinghir", ar: "تنغير", regionCode: "08", postcode: "45800", phoneArea: "0524", plateCode: 86, lon: -5.5328, lat: 31.5147 },
  { name: "Zagora", ar: "زاكورة", regionCode: "08", postcode: "47900", phoneArea: "0524", plateCode: 39, lon: -5.8384, lat: 30.3324 },
  { name: "Erfoud", ar: "أرفود", regionCode: "08", postcode: "52200", phoneArea: "0535", plateCode: 25, lon: -4.2333, lat: 31.4361 },
  { name: "Ouled Teïma", ar: "أولاد تايمة", regionCode: "09", postcode: "83350", phoneArea: "0528", plateCode: 36, lon: -9.2089, lat: 30.3947 },
  { name: "Biougra", ar: "بيوكرى", regionCode: "09", postcode: "87200", phoneArea: "0528", plateCode: 35, lon: -9.3708, lat: 30.2144 },
  { name: "Tata", ar: "طاطا", regionCode: "09", postcode: "84000", phoneArea: "0528", plateCode: 66, lon: -7.9722, lat: 29.7428 },
  { name: "Sidi Ifni", ar: "سيدي إفني", regionCode: "10", postcode: "85200", phoneArea: "0528", plateCode: 87, lon: -10.1729, lat: 29.3797 },
  { name: "Assa-Zag", ar: "آسا الزاك", regionCode: "10", postcode: "81100", phoneArea: "0528", plateCode: 67, lon: -9.4294, lat: 28.6102 },
  { name: "Tarfaya", ar: "طرفاية", regionCode: "11", postcode: "70050", phoneArea: "0528", plateCode: 88, lon: -12.9209, lat: 27.9392 },
  { name: "Boujdour", ar: "بوجدور", regionCode: "11", postcode: "71000", phoneArea: "0528", plateCode: 69, lon: -14.4847, lat: 26.1268 },
  { name: "Es-Semara", ar: "السمارة", regionCode: "11", postcode: "72000", phoneArea: "0528", plateCode: 63, lon: -11.6719, lat: 26.7384 },
  { name: "Aousserd", ar: "أوسرد", regionCode: "12", postcode: "73050", phoneArea: "0528", plateCode: 71, lon: -14.3312, lat: 22.5553 },
];

export function findExtendedCities(query: string): ExtendedCityRef[] {
  const raw = query.trim();
  const q = raw.toLowerCase();
  if (!q) return [];
  return MOROCCO_EXTENDED_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.ar.includes(raw) ||
      c.postcode.startsWith(q) ||
      (c.plateCode !== null && String(c.plateCode) === q)
  );
}
