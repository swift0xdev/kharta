export interface NaturalLandmark {
  readonly id: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly regionCode: string;
  readonly category: "national_park" | "peak" | "coast_surf" | "oasis_valley" | "desert";
  readonly elevationM?: number;
  readonly lon: number;
  readonly lat: number;
  readonly summary: string;
}

export const MOROCCO_NATURE_ATLAS: readonly NaturalLandmark[] = [
  { id: "toubkal", nameFr: "Parc National & Jbel Toubkal", nameAr: "المنتزه الوطني وجبل توبقال", regionCode: "07", category: "peak", elevationM: 4167, lon: -7.9158, lat: 31.0592, summary: "Highest peak in North Africa (High Atlas)." },
  { id: "mgoun", nameFr: "Jbel M'Goun", nameAr: "جبل مكون", regionCode: "05", category: "peak", elevationM: 4071, lon: -6.445, lat: 31.5117, summary: "Second highest peak in Morocco & UNESCO Geopark." },
  { id: "tidighine", nameFr: "Jbel Tidighine", nameAr: "جبل تدغين", regionCode: "01", category: "peak", elevationM: 2456, lon: -4.51, lat: 34.86, summary: "Highest summit of the Rif mountain range." },
  { id: "saghro", nameFr: "Jbel Saghro", nameAr: "جبل صاغرو", regionCode: "08", category: "peak", elevationM: 2712, lon: -5.73, lat: 31.14, summary: "Volcanic massif between Dadès and Drâa valleys." },
  { id: "ifrane-np", nameFr: "Parc National d'Ifrane", nameAr: "المنتزه الوطني لإفران", regionCode: "03", category: "national_park", elevationM: 1665, lon: -5.11, lat: 33.53, summary: "Middle Atlas cedar forests & Barbary macaque habitat." },
  { id: "talassemtane", nameFr: "Parc National de Talassemtane", nameAr: "المنتزه الوطني تلاسمطان", regionCode: "01", category: "national_park", lon: -5.14, lat: 35.14, summary: "Moroccan fir forests near Chefchaouen." },
  { id: "hoceima-np", nameFr: "Parc National d'Al Hoceima", nameAr: "المنتزه الوطني للحسيمة", regionCode: "01", category: "national_park", lon: -4.08, lat: 35.22, summary: "Mediterranean cliffs, coves & osprey reserve." },
  { id: "souss-np", nameFr: "Parc National de Souss-Massa", nameAr: "المنتزه الوطني سوس ماسة", regionCode: "09", category: "national_park", lon: -9.65, lat: 30.08, summary: "Atlantic estuary protecting the northern bald ibis." },
  { id: "khnifiss", nameFr: "Parc National de Khenifiss", nameAr: "المنتزه الوطني خنيفيس", regionCode: "11", category: "national_park", lon: -12.24, lat: 28.03, summary: "Coastal lagoon, dunes & migratory flamingo wetland." },
  { id: "dakhla-bay", nameFr: "Baie de Dakhla & Lagune", nameAr: "خليج وبحيرة الداخلة", regionCode: "12", category: "coast_surf", lon: -15.9, lat: 23.75, summary: "World-renowned kitesurf lagoon meeting the Atlantic & Sahara." },
  { id: "taghazout", nameFr: "Taghazout / Anchor Point", nameAr: "تاغازوت", regionCode: "09", category: "coast_surf", lon: -9.71, lat: 30.55, summary: "Iconic Atlantic right-hand point-break surf coast." },
  { id: "imsouane", nameFr: "Imsouane", nameAr: "إمسوان", regionCode: "09", category: "coast_surf", lon: -9.82, lat: 30.84, summary: "Long sandy bay surf break between Essaouira and Agadir." },
  { id: "merzouga", nameFr: "Erg Chebbi (Merzouga)", nameAr: "عرق الشبي مرزوكة", regionCode: "08", category: "desert", lon: -4.01, lat: 31.1, summary: "Towering Saharan sand dunes reaching ~150 m." },
  { id: "draa", nameFr: "Vallée du Drâa", nameAr: "وادي درعة", regionCode: "08", category: "oasis_valley", lon: -5.9, lat: 30.33, summary: "Morocco's longest river oasis lined with ksours & palms." },
  { id: "dades-todra", nameFr: "Gorges du Dadès & Todra", nameAr: "مضايق دادس وتودغى", regionCode: "08", category: "oasis_valley", lon: -5.59, lat: 31.59, summary: "Limestone canyon walls & kasbah corridor." },
  { id: "ouzoud", nameFr: "Cascades d'Ouzoud", nameAr: "شلالات أوزود", regionCode: "05", category: "oasis_valley", lon: -6.72, lat: 32.01, summary: "110 m multi-tier waterfall in the Middle Atlas." },
];

export interface RegionalCraftEntry {
  readonly id: string;
  readonly regionCode: string;
  readonly city: string;
  readonly craftFr: string;
  readonly craftAr: string;
  readonly material: string;
}

export const MOROCCO_CRAFT_HERITAGE: readonly RegionalCraftEntry[] = [
  { id: "fes-zellige", regionCode: "03", city: "Fès", craftFr: "Zellige géométrique & Tannerie", craftAr: "الزليج الفاسي ودباغة الجلود", material: "Glazed clay / Leather" },
  { id: "safi-pottery", regionCode: "07", city: "Safi", craftFr: "Céramique & Poterie bleue", craftAr: "خزف وفخار آسفي", material: "Earthenware clay" },
  { id: "essaouira-thuya", regionCode: "07", city: "Essaouira", craftFr: "Marqueterie en bois de Thuya", craftAr: "صناعة خشب العرعار", material: "Thuya burl wood" },
  { id: "marrakech-brass", regionCode: "07", city: "Marrakech", craftFr: "Dinanderie, Babouches & Tadelakt", craftAr: "النحاسيات والبلغة والتدلاكت", material: "Brass / Lime plaster" },
  { id: "tiznit-silver", regionCode: "09", city: "Tiznit", craftFr: "Bijouterie amazighe en argent", craftAr: "الفضة الأمازيغية بتيزنيت", material: "Filigree silver" },
  { id: "taznakht-rug", regionCode: "08", city: "Taznakht", craftFr: "Tapis berbères & Safran (Taliouine)", craftAr: "زرابي تازناخت", material: "Natural-dyed wool" },
  { id: "souss-argan", regionCode: "09", city: "Agadir / Taroudant", craftFr: "Coopératives d'Huile d'Argan", craftAr: "تعاونيات زيت الأركان", material: "Argania spinosa" },
  { id: "tetouan-zellige", regionCode: "01", city: "Tétouan", craftFr: "Zellige & Broderie andalouse", craftAr: "الزليج والتطريز التطواني", material: "Ceramic / Silk" },
  { id: "laayoune-craft", regionCode: "11", city: "Laâyoune", craftFr: "Artisanat hassani & Cuir saharien", craftAr: "الصناعة التقليدية الحسانية", material: "Leather / Textiles" },
];

export function findNatureLandmarks(query: string): NaturalLandmark[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...MOROCCO_NATURE_ATLAS];
  return MOROCCO_NATURE_ATLAS.filter(
    (l) =>
      l.nameFr.toLowerCase().includes(q) ||
      l.category.includes(q) ||
      l.regionCode === q ||
      l.nameAr.includes(query.trim()) ||
      l.summary.toLowerCase().includes(q)
  );
}
