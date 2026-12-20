/**
 * Extended Moroccan Geographic Gazetteer Enrichment:
 * Major Historic Kasbahs, Mountain Passes, Coastal Surf/Beach Hubs, Oases,
 * Border Crossings, Artisanal Souks & Regional Anchor Towns.
 * Every record links to an official 2-digit Moroccan region code ("01".."12").
 */

export interface MoroccoLandmarkPoi {
  readonly id: string;
  readonly name: string;
  readonly nameAr: string;
  readonly category: "pass" | "oasis" | "surf_beach" | "kasbah" | "border_post" | "souk" | "valley" | "plateau" | "cave";
  readonly regionCode: string;
  readonly cityNear: string;
  readonly lon: number;
  readonly lat: number;
  readonly elevationM: number;
  readonly seasonHint: string;
  readonly note: string;
}

export const MOROCCO_LANDMARKS_CATALOG: readonly MoroccoLandmarkPoi[] = [
  // Mountain Passes (Cols / Tizi)
  { id: "pass-tichka", name: "Tizi n'Tichka", nameAr: "تيزي نتيشكا", category: "pass", regionCode: "07", cityNear: "Marrakech / Ouarzazate", lon: -7.381, lat: 31.286, elevationM: 2260, seasonHint: "Winter snow chains possible", note: "Highest paved major N9 road pass crossing the High Atlas." },
  { id: "pass-test", name: "Tizi n'Test", nameAr: "تيزي نتاست", category: "pass", regionCode: "07", cityNear: "Asni / Taroudant", lon: -8.374, lat: 30.869, elevationM: 2092, seasonHint: "Scenic R203 — check road status", note: "Dramatic historic pass linking Haouz plain to Souss valley." },
  { id: "pass-zad", name: "Col du Zad", nameAr: "فج زاد", category: "pass", regionCode: "08", cityNear: "Azrou / Midelt", lon: -5.069, lat: 33.011, elevationM: 2178, seasonHint: "Frequent winter frost/snow", note: "Key N13 Middle Atlas gateway between Fès-Meknès and Drâa-Tafilalet." },
  { id: "pass-tizntazazert", name: "Tizi n'Tazazert", nameAr: "تيزي نتازازرت", category: "pass", regionCode: "08", cityNear: "N'Kob / Boumalne Dadès", lon: -5.818, lat: 31.116, elevationM: 2283, seasonHint: "4x4 recommended", note: "High volcanic ridge crossing Jbel Saghro." },
  { id: "pass-oulad-ali", name: "Tizi n'Oulaoun / Imilchil Ridge", nameAr: "ممر إملشيل", category: "pass", regionCode: "08", cityNear: "Imilchil", lon: -5.63, lat: 32.15, elevationM: 2650, seasonHint: "Best Apr–Oct", note: "High Atlas central corridor serving remote Amazigh plateaus." },
  { id: "pass-bouiblane", name: "Col de Bouiblane", nameAr: "فج بويبلان", category: "pass", regionCode: "03", cityNear: "Taza", lon: -4.11, lat: 33.65, elevationM: 2700, seasonHint: "Heavy winter snowfall", note: "Eastern Middle Atlas summit approach above 3,000 m peak." },
  { id: "pass-bab-berred", name: "Bab Berred Ridge", nameAr: "باب برد", category: "pass", regionCode: "01", cityNear: "Chefchaouen / Al Hoceima", lon: -4.89, lat: 35.0, elevationM: 1240, seasonHint: "Cool cedar forests year-round", note: "Central Rif spine along N2 mountain artery." },
  { id: "pass-feddan-chaka", name: "Col de Tagdilt", nameAr: "فج تاكديلت", category: "pass", regionCode: "08", cityNear: "Boumalne Dadès", lon: -5.83, lat: 31.26, elevationM: 1650, seasonHint: "Mild spring/autumn", note: "Famous birdwatching steppe plateau gateway." },

  // Valleys & Gorges
  { id: "val-dades", name: "Vallée du Dadès", nameAr: "وادي دادس", category: "valley", regionCode: "08", cityNear: "Boumalne Dadès", lon: -5.926, lat: 31.531, elevationM: 1650, seasonHint: "Rose bloom Apr–May", note: "Red canyon switchbacks and earthen kasbah architecture." },
  { id: "val-todra", name: "Gorges du Todra", nameAr: "مضايق تودغا", category: "valley", regionCode: "08", cityNear: "Tinghir", lon: -5.596, lat: 31.588, elevationM: 1450, seasonHint: "Year-round rock climbing", note: "300 m vertical limestone canyon walls fed by mountain spring." },
  { id: "val-ourika", name: "Vallée de l'Ourika", nameAr: "وادي أوريكا", category: "valley", regionCode: "07", cityNear: "Marrakech", lon: -7.768, lat: 31.224, elevationM: 1480, seasonHint: "Popular summer escape", note: "Setti Fatma cascades & High Atlas foothills." },
  { id: "val-ziz", name: "Gorges du Ziz", nameAr: "مضايق زيز", category: "valley", regionCode: "08", cityNear: "Errachidia / Rich", lon: -4.44, lat: 32.16, elevationM: 1120, seasonHint: "Cool canyon oasis", note: "Dramatic tunnel & date-palm canyon along N13." },
  { id: "val-paradise", name: "Paradise Valley (Imouzzer)", nameAr: "وادي الجنة", category: "valley", regionCode: "09", cityNear: "Agadir", lon: -9.532, lat: 30.587, elevationM: 700, seasonHint: "Spring pools fullest", note: "Palm-lined canyon pools north of Agadir." },
  { id: "val-draa", name: "Vallée du Drâa", nameAr: "وادي درعة", category: "valley", regionCode: "08", cityNear: "Agdz / Zagora", lon: -6.04, lat: 30.48, elevationM: 800, seasonHint: "Oct–Apr ideal climate", note: "Morocco's longest river valley and palm corridor." },
  { id: "val-ait-bouguemez", name: "Vallée d'Aït Bouguemez", nameAr: "آيت بوكماز", category: "valley", regionCode: "05", cityNear: "Azilal", lon: -6.45, lat: 31.64, elevationM: 1850, seasonHint: "Trekking base for M'Goun", note: "Known as the 'Happy Valley' of Central High Atlas." },
  { id: "val-mgoun", name: "Vallée des Roses (Kelaat M'Gouna)", nameAr: "قلعة مكونة", category: "valley", regionCode: "08", cityNear: "Tinghir / Ouarzazate", lon: -6.13, lat: 31.24, elevationM: 1450, seasonHint: "May Rose Festival", note: "Damask rose distillation & cooperative heritage hub." },

  // Coastal Surf & Beach Hubs
  { id: "beach-taghazout", name: "Taghazout Bay", nameAr: "تغازوت", category: "surf_beach", regionCode: "09", cityNear: "Agadir", lon: -9.708, lat: 30.544, elevationM: 10, seasonHint: "Winter swells Oct–Mar", note: "World-renowned right-hand point breaks (Anchor Point, Killer Point)." },
  { id: "beach-imsouane", name: "Imsouane", nameAr: "إمسوان", category: "surf_beach", regionCode: "09", cityNear: "Essaouira / Agadir", lon: -9.821, lat: 30.84, elevationM: 8, seasonHint: "Year-round longboarding", note: "Famous sheltered bay with one of Africa's longest waves." },
  { id: "beach-dakhla-lagoon", name: "Dakhla Lagoon", nameAr: "بحيرة الداخلة", category: "surf_beach", regionCode: "12", cityNear: "Dakhla", lon: -15.86, lat: 23.78, elevationM: 2, seasonHint: "Trade winds 300+ days/yr", note: "Global kitesurf & wingfoil flat-water destination." },
  { id: "beach-legzira", name: "Plage de Legzira", nameAr: "شاطئ الكزيرة", category: "surf_beach", regionCode: "10", cityNear: "Sidi Ifni", lon: -10.115, lat: 29.442, elevationM: 5, seasonHint: "Stunning sunset cliffs", note: "Dramatic red sandstone coastal archways along Atlantic." },
  { id: "beach-oualidia", name: "Lagune de Oualidia", nameAr: "الواليدية", category: "surf_beach", regionCode: "06", cityNear: "El Jadida / Safi", lon: -9.035, lat: 32.734, elevationM: 3, seasonHint: "Mild family lagoon", note: "Sheltered Atlantic oyster farms & flamingo sanctuary." },
  { id: "beach-saidia", name: "Saïdia Mediterranean Pearl", nameAr: "السعيدية", category: "surf_beach", regionCode: "02", cityNear: "Berkane", lon: -2.23, lat: 35.085, elevationM: 4, seasonHint: "Peak swimming Jun–Sep", note: "14 km golden Mediterranean beach near Moulouya estuary." },
  { id: "beach-moulay-bousselham", name: "Merja Zerga / Moulay Bousselham", nameAr: "مولاي بوسلهام", category: "surf_beach", regionCode: "04", cityNear: "Kénitra", lon: -6.288, lat: 34.874, elevationM: 3, seasonHint: "Winter migratory birds", note: "Ramsar coastal lagoon & tidal surf beach." },
  { id: "beach-sidi-kaouki", name: "Sidi Kaouki", nameAr: "سيدي كاوكي", category: "surf_beach", regionCode: "07", cityNear: "Essaouira", lon: -9.796, lat: 31.351, elevationM: 5, seasonHint: "Strong summer windsurf", note: "Expansive windy beach south of Mogador." },
  { id: "beach-bouznika", name: "Plage de Bouznika", nameAr: "بوزنيقة", category: "surf_beach", regionCode: "06", cityNear: "Mohammedia / Rabat", lon: -7.175, lat: 33.816, elevationM: 5, seasonHint: "Blue Flag water quality", note: "Popular Atlantic surf & resort stretch on A1 corridor." },
  { id: "beach-quemado", name: "Plage Quemado", nameAr: "شاطئ كيمادو", category: "surf_beach", regionCode: "01", cityNear: "Al Hoceima", lon: -3.93, lat: 35.242, elevationM: 4, seasonHint: "Clear turquoise coves", note: "Sheltered Rif bay beneath cliffside promenade." },
  { id: "beach-cap-spartel", name: "Cap Spartel & Grottes d'Hercule", nameAr: "رأس سبارطيل", category: "surf_beach", regionCode: "01", cityNear: "Tanger", lon: -5.924, lat: 35.788, elevationM: 30, seasonHint: "Atlantic meets Mediterranean", note: "Historic lighthouse marking northwest extremity of Africa." },
  { id: "beach-plage-blanche", name: "Plage Blanche", nameAr: "الشاطئ الأبيض", category: "surf_beach", regionCode: "10", cityNear: "Guelmim / Tan-Tan", lon: -10.89, lat: 28.95, elevationM: 6, seasonHint: "Remote coastal expedition", note: "40 km untouched Sahara-meets-Atlantic shoreline." },
  { id: "beach-tarfaya-casa-mar", name: "Tarfaya & Casa Mar", nameAr: "طرفاية", category: "surf_beach", regionCode: "11", cityNear: "Tarfaya", lon: -12.927, lat: 27.939, elevationM: 4, seasonHint: "Windy coastal aviation heritage", note: "Aéropostale / Saint-Exupéry museum & tidal fortress." },

  // Oases & Desert Gateways
  { id: "oasis-merzouga", name: "Merzouga / Erg Chebbi", nameAr: "مرزوكة / عرق الشبي", category: "oasis", regionCode: "08", cityNear: "Erfoud / Rissani", lon: -4.013, lat: 31.08, elevationM: 710, seasonHint: "Ideal Oct–Apr", note: "Iconic wind-sculpted orange dunes rising up to 150 m." },
  { id: "oasis-erg-chigaga", name: "M'Hamid & Erg Chigaga", nameAr: "امحاميد الغزلان / عرق شقاق", category: "oasis", regionCode: "08", cityNear: "Zagora", lon: -5.724, lat: 29.825, elevationM: 540, seasonHint: "4x4 / bivouac expeditions", note: "Remote Sahara dune sea at the end of the paved Drâa road." },
  { id: "oasis-figuig", name: "Oasis de Figuig", nameAr: "واحة فجيج", category: "oasis", regionCode: "02", cityNear: "Bouarfa", lon: -1.23, lat: 32.11, elevationM: 900, seasonHint: "Ancient foggara canals", note: "7 historic ksour nestled amid 200,000+ date palms." },
  { id: "oasis-skoura", name: "Palmeraie de Skoura", nameAr: "سكورة", category: "oasis", regionCode: "08", cityNear: "Ouarzazate", lon: -6.56, lat: 31.06, elevationM: 1220, seasonHint: "Mild spring/autumn", note: "Lush olive/date grove famed for Kasbah Amridil." },
  { id: "oasis-tighmert", name: "Oasis de Tighmert", nameAr: "واحة تغمرت", category: "oasis", regionCode: "10", cityNear: "Guelmim", lon: -9.97, lat: 28.94, elevationM: 330, seasonHint: "Gateway to Sahara", note: "Caravan museum & palm-shaded Saharan oasis." },
  { id: "oasis-aktaa-tata", name: "Oasis de Tata / Akka", nameAr: "واحة طاطا", category: "oasis", regionCode: "09", cityNear: "Tata", lon: -7.97, lat: 29.74, elevationM: 680, seasonHint: "Cool winter nights", note: "Ancient Saharan rock engravings and oasis settlements." },
  { id: "oasis-foum-zguid", name: "Foum Zguid & Lac Iriqui", nameAr: "فم زكيد", category: "oasis", regionCode: "09", cityNear: "Tata / Ouarzazate", lon: -6.87, lat: 30.08, elevationM: 840, seasonHint: "Desert trail junction", note: "National park dry lake bed & nomadic corridor." },
  { id: "oasis-tafilalet", name: "Rissani & Tafilalet Oasis", nameAr: "الريصاني / تافيلالت", category: "oasis", regionCode: "08", cityNear: "Errachidia", lon: -4.26, lat: 31.28, elevationM: 760, seasonHint: "Historic Sijilmasa hub", note: "World-renowned Medjool date market and Alaouite cradle." },

  // Historic Kasbahs, Ksour & Caves
  { id: "kas-telouet", name: "Kasbah de Telouet", nameAr: "قصبة تلوات", category: "kasbah", regionCode: "07", cityNear: "Ouarzazate / Tichka", lon: -7.235, lat: 31.288, elevationM: 1800, seasonHint: "Combine with Aït Ben Haddou", note: "Zellige & cedarwood highland palace along salt caravan trail." },
  { id: "kas-taourirt", name: "Kasbah de Taourirt", nameAr: "قصبة تاوريرت", category: "kasbah", regionCode: "08", cityNear: "Ouarzazate", lon: -6.899, lat: 30.92, elevationM: 1150, seasonHint: "Year-round", note: "Restored earthen citadel in central Ouarzazate." },
  { id: "kas-oudayas", name: "Kasbah des Oudayas", nameAr: "قصبة الأوداية", category: "kasbah", regionCode: "04", cityNear: "Rabat", lon: -6.835, lat: 34.032, elevationM: 25, seasonHint: "Year-round", note: "12th-century Almohad fortress overlooking Bouregreg mouth." },
  { id: "kas-agadir-oufella", name: "Agadir Oufella", nameAr: "أكادير أوفلا", category: "kasbah", regionCode: "09", cityNear: "Agadir", lon: -9.624, lat: 30.429, elevationM: 236, seasonHint: "Cable car access", note: "Restored 1540 hilltop fortress with panoramic bay view." },
  { id: "cave-friouato", name: "Gouffre de Friouato", nameAr: "مغارة فريواطو", category: "cave", regionCode: "03", cityNear: "Taza", lon: -4.073, lat: 34.104, elevationM: 1460, seasonHint: "Carry warm layer", note: "Deepest accessible karst cave cavern in North Africa." },
  { id: "cave-akhiam", name: "Grotte de Win Timdouine", nameAr: "كهف وين تيمدوين", category: "cave", regionCode: "09", cityNear: "Agadir / Imouzzer", lon: -9.35, lat: 30.68, elevationM: 1250, seasonHint: "Speleology permit", note: "Longest underground river network on the African continent." },

  // Major Historic Souks & Artisanal Districts
  { id: "souk-jemaa", name: "Souks de Jemaa el-Fna", nameAr: "ساحة جامع الفنا", category: "souk", regionCode: "07", cityNear: "Marrakech", lon: -7.989, lat: 31.625, elevationM: 466, seasonHint: "Lively evenings", note: "UNESCO intangible heritage square & artisan alleys." },
  { id: "souk-seffarine", name: "Place Seffarine & Tanneries Chouara", nameAr: "الصفارين / دار الدباغ", category: "souk", regionCode: "03", cityNear: "Fès", lon: -4.972, lat: 34.064, elevationM: 400, seasonHint: "Morning light best", note: "Centuries-old coppersmiths & vegetable leather tanneries." },
  { id: "souk-el-had", name: "Souk El Had d'Agadir", nameAr: "سوق الأحد", category: "souk", regionCode: "09", cityNear: "Agadir", lon: -9.575, lat: 30.409, elevationM: 25, seasonHint: "Closed Mondays", note: "6,000+ stalls — one of the largest walled urban markets in Africa." },
  { id: "souk-derb-ghalef", name: "Derb Ghallef Tech Bazaar", nameAr: "درب غلف", category: "souk", regionCode: "06", cityNear: "Casablanca", lon: -7.632, lat: 33.578, elevationM: 45, seasonHint: "Open Tue–Sun", note: "Iconic Casablanca electronics, repair & hardware hub." },
  { id: "souk-bab-el-had", name: "Marché de Bab El Had", nameAr: "باب الحد", category: "souk", regionCode: "04", cityNear: "Rabat", lon: -6.842, lat: 34.02, elevationM: 35, seasonHint: "Year-round", note: "Major traditional gate & produce/textile market." },
  { id: "souk-taroudant", name: "Souk Berbère & Arabe de Taroudant", nameAr: "سوق تارودانت", category: "souk", regionCode: "09", cityNear: "Taroudant", lon: -8.877, lat: 30.47, elevationM: 230, seasonHint: "Warm days", note: "Silver jewelry, saffron, argan & leather goods." },

  // Plateaus & Natural Landmarks
  { id: "plat-rekkam", name: "Plateau du Rekkam", nameAr: "هضبة الركام", category: "plateau", regionCode: "02", cityNear: "Tendrara / Missour", lon: -2.8, lat: 33.3, elevationM: 1200, seasonHint: "Steppe wildlife", note: "Expansive high alfa-grass plateau of eastern Morocco." },
  { id: "plat-ouzoud", name: "Cascades d'Ouzoud", nameAr: "شلالات أوزود", category: "valley", regionCode: "05", cityNear: "Azilal", lon: -6.718, lat: 32.015, elevationM: 1060, seasonHint: "Peak flow in spring", note: "110 m multi-tier waterfalls ringed by ancient olive groves." },
  { id: "plat-lalla-tigher", name: "Plateau de l'Oukaïmeden", nameAr: "أوكايمدن", category: "plateau", regionCode: "07", cityNear: "Marrakech / Al Haouz", lon: -7.86, lat: 31.206, elevationM: 2600, seasonHint: "Ski Dec–Feb / hike summer", note: "Africa's highest alpine ski station & Bronze Age rock art." },

  // Border Posts & Gateways
  { id: "brd-guerguerat", name: "Poste Frontière Guerguerat", nameAr: "معبر الكركرات", category: "border_post", regionCode: "12", cityNear: "Bir Gandouz / Lagouira", lon: -16.95, lat: 21.43, elevationM: 12, seasonHint: "Major West Africa trade link", note: "Strategic paved road corridor connecting Morocco to Mauritania & West Africa." },
  { id: "brd-tanger-med", name: "Hub Douanier Tanger Med", nameAr: "الجمارك طنجة المتوسط", category: "border_post", regionCode: "01", cityNear: "Tanger Med", lon: -5.506, lat: 35.881, elevationM: 5, seasonHint: "24/7 commercial Ro-Ro & ferry", note: "Morocco's premier maritime customs & European gateway." },
];

export function findMoroccoLandmarks(
  query: string,
  options: { readonly category?: MoroccoLandmarkPoi["category"]; readonly regionCode?: string } = {}
): readonly MoroccoLandmarkPoi[] {
  const q = query.trim().toLowerCase();
  return MOROCCO_LANDMARKS_CATALOG.filter((p) => {
    if (options.category && p.category !== options.category) return false;
    if (options.regionCode && p.regionCode !== options.regionCode) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.nameAr.includes(q) ||
      p.cityNear.toLowerCase().includes(q) ||
      p.note.toLowerCase().includes(q)
    );
  });
}
