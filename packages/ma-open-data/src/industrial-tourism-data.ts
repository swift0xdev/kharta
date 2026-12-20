/**
 * Moroccan Industrial Zones, Cultural Festivals/Moussems,
 * Protected Terroir Products (PDO/PGI / Label Maroc), and Historical Dynasties Timeline.
 */

export interface IndustrialEcosystemZone {
  readonly id: string;
  readonly name: string;
  readonly city: string;
  readonly regionCode: string;
  readonly focus: readonly string[];
  readonly note: string;
}

export const MOROCCO_INDUSTRIAL_ECOSYSTEMS: readonly IndustrialEcosystemZone[] = [
  { id: "tfz", name: "Tanger Free Zone (TFZ)", city: "Tanger", regionCode: "01", focus: ["Automotive", "Aeronautics", "Textiles", "Logistics"], note: "Major northern export acceleration zone linked to Tanger Med." },
  { id: "tac", name: "Tanger Automotive City (TAC)", city: "Tanger / Fahs-Anjra", regionCode: "01", focus: ["Automotive", "EV Wiring", "Tier-1 Suppliers"], note: "Adjacent to Renault Tanger Med manufacturing hub." },
  { id: "afz", name: "Atlantic Free Zone (AFZ)", city: "Kénitra", regionCode: "04", focus: ["Automotive", "Stellantis Ecosystem", "Cabling"], note: "Connected directly to LGV & A5 northern corridor." },
  { id: "technopolis", name: "Rabat Technopolis", city: "Salé / Rabat", regionCode: "04", focus: ["IT / Offshoring", "BPO", "Engineering", "Microelectronics"], note: "Flagship Rabat-Salé technology & research campus." },
  { id: "casanearshore", name: "Casa Nearshore Park", city: "Casablanca", regionCode: "06", focus: ["Software", "Finance Shared Services", "ITO", "Cloud"], note: "Largest offshoring IT park in North Africa." },
  { id: "midparc", name: "Midparc Casablanca", city: "Nouaceur", regionCode: "06", focus: ["Aerospace", "Composites", "Machining"], note: "Located beside Mohammed V International Airport (CMN)." },
  { id: "cfc", name: "Casablanca Finance City (CFC)", city: "Casablanca", regionCode: "06", focus: ["Regional HQ", "Fintech", "Banking", "Insurance"], note: "Pan-African financial hub with special regulatory window." },
  { id: "fes-shore", name: "Fès Shore", city: "Fès", regionCode: "03", focus: ["ITO", "BPO", "Customer Engineering"], note: "Academic talent pipeline from USMBA & ENSA Fès." },
  { id: "oujda-tp", name: "Oujda Technopole", city: "Oujda", regionCode: "02", focus: ["Clean Energy", "Digital", "Logistics"], note: "Eastern gateway industrial & digital cluster." },
  { id: "haliopolis", name: "Parc Haliopolis", city: "Agadir", regionCode: "09", focus: ["Fisheries Processing", "Agri-Tech", "Cold Chain"], note: "Souss-Massa seafood & agricultural export hub." },
  { id: "agropole-bm", name: "Agropole Béni Mellal", city: "Béni Mellal", regionCode: "05", focus: ["Food Processing", "Citrus", "Olive Oil"], note: "Tadla plain agro-industrial value chain." },
  { id: "benguerir-um6p", name: "UM6P Green Tech Valley", city: "Ben Guerir", regionCode: "07", focus: ["R&D", "AI", "Phosphates", "Green Ammonia"], note: "Deep-tech research & startup acceleration ecosystem." },
  { id: "laayoune-tech", name: "Laâyoune Zone Industrielle El Marsa", city: "Laâyoune", regionCode: "11", focus: ["Fisheries", "Renewables", "Hydrogen R&D"], note: "Southern Atlantic maritime & energy cluster." },
  { id: "dakhla-west", name: "Zone Logistique & Port Dakhla Atlantique", city: "Dakhla", regionCode: "12", focus: ["Blue Economy", "Renewables", "West Africa Trade"], note: "Strategic future deep-water trade & green energy hub." },
];

export interface TerroirProduct {
  readonly id: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly regionCode: string;
  readonly originArea: string;
  readonly label: "IGP" | "AOP" | "Label Agricole";
  readonly note: string;
}

export const MOROCCO_TERROIR_PRODUCTS: readonly TerroirProduct[] = [
  { id: "ter-argan", nameFr: "Huile d'Argane", nameAr: "زيت أركان", regionCode: "09", originArea: "Souss-Massa / Essaouira", label: "IGP", note: "UNESCO biosphere endemic tree; culinary & cosmetic oil." },
  { id: "ter-safran", nameFr: "Safran de Taliouine", nameAr: "زعفران تالوين", regionCode: "09", originArea: "Taliouine / Taroudant", label: "AOP", note: "High-altitude Anti-Atlas Crocus sativus autumn harvest." },
  { id: "ter-rose", nameFr: "Rose de Kelâat M'Gouna-Dadès", nameAr: "ورد قلعة مكونة", regionCode: "08", originArea: "Dadès / M'Gouna", label: "AOP", note: "Damask rosewater & essential oil distillation." },
  { id: "ter-majhoul", nameFr: "Dattes Majhoul de Tafilalet", nameAr: "تمور مجهول تافيلالت", regionCode: "08", originArea: "Errachidia / Rissani", label: "IGP", note: "Prized large oasis dates cultivated across Tafilalet." },
  { id: "ter-berkane", nameFr: "Clémentine de Berkane", nameAr: "كلمنتين بركان", regionCode: "02", originArea: "Berkane / Moulouya", label: "IGP", note: "Sweet seedless Mediterranean winter citrus." },
  { id: "ter-tiznit", nameFr: "Amandes de Tafraout", nameAr: "لوز تافراوت", regionCode: "09", originArea: "Tafraout / Tiznit", label: "IGP", note: "Key ingredient in traditional Souss amlou paste." },
  { id: "ter-safi", nameFr: "Câpre de Safi", nameAr: "كبار آسفي", regionCode: "07", originArea: "Safi / Abda", label: "IGP", note: "Atlantic-breeze caper buds exported globally." },
  { id: "ter-sbaa", nameFr: "Figue de Barbarie d'Aït Baâmrane", nameAr: "تين شوكي آيت باعمران", regionCode: "10", originArea: "Sidi Ifni / Guelmim", label: "IGP", note: "Coastal fog-nourished cactus pear & seed oil." },
  { id: "ter-meknes", nameFr: "Huile d'Olive de Meknès / Ouazzane", nameAr: "زيت زيتون مكناس ووزان", regionCode: "03", originArea: "Saïss / Rif Foothills", label: "AOP", note: "Picholine marocaine cold-pressed extra virgin olive oil." },
  { id: "ter-pomegranate", nameFr: "Grenade Sefri d'Ouled Abdellah", nameAr: "رمان سفري أولاد عبد الله", regionCode: "05", originArea: "Fquih Ben Salah / Béni Mellal", label: "IGP", note: "Soft-seeded Tadla plain autumn specialty." },
  { id: "ter-cherry", nameFr: "Cerises de Sefrou", nameAr: "حب الملوك صفرو", regionCode: "03", originArea: "Sefrou / Middle Atlas", label: "Label Agricole", note: "Celebrated annually at Morocco's oldest cherry festival." },
  { id: "ter-apple", nameFr: "Pommes de Midelt", nameAr: "تفاح ميدلت", regionCode: "08", originArea: "Midelt High Plateau", label: "IGP", note: "Crisp high-altitude Atlas apples." },
];

export interface FestivalEvent {
  readonly id: string;
  readonly name: string;
  readonly city: string;
  readonly regionCode: string;
  readonly typicalMonth: string;
  readonly theme: string;
}

export const MOROCCO_FESTIVALS_CATALOG: readonly FestivalEvent[] = [
  { id: "fest-mawazine", name: "Mawazine — Rythmes du Monde", city: "Rabat", regionCode: "04", typicalMonth: "June", theme: "Global & Moroccan Music" },
  { id: "fest-gnaoua", name: "Festival Gnaoua et Musiques du Monde", city: "Essaouira", regionCode: "07", typicalMonth: "June", theme: "Gnawa Fusion & Heritage" },
  { id: "fest-sacred", name: "Festival de Fès des Musiques Sacrées du Monde", city: "Fès", regionCode: "03", typicalMonth: "May–June", theme: "Sacred World Music" },
  { id: "fest-fifm", name: "Festival International du Film de Marrakech", city: "Marrakech", regionCode: "07", typicalMonth: "November–December", theme: "World Cinema" },
  { id: "fest-timitar", name: "Festival Timitar", city: "Agadir", regionCode: "09", typicalMonth: "July", theme: "Amazigh & World Music" },
  { id: "fest-roses", name: "Festival des Roses (Moussem)", city: "Kelâat M'Gouna", regionCode: "08", typicalMonth: "May", theme: "Harvest & Craft Parade" },
  { id: "fest-cherry", name: "Festival des Cerises", city: "Sefrou", regionCode: "03", typicalMonth: "June", theme: "UNESCO Intangible Heritage" },
  { id: "fest-tantan", name: "Moussem de Tan-Tan", city: "Tan-Tan", regionCode: "10", typicalMonth: "Summer (varies)", theme: "Saharan Nomadic Heritage (UNESCO)" },
  { id: "fest-tanjazz", name: "Tanjazz", city: "Tanger", regionCode: "01", typicalMonth: "September", theme: "Jazz Festival" },
  { id: "fest-dakhla", name: "Dakhla Film & Kitesurf World Cup Events", city: "Dakhla", regionCode: "12", typicalMonth: "Autumn / Spring", theme: "Water Sports & Cinema" },
  { id: "fest-almonds", name: "Festival des Amandiers", city: "Tafraout", regionCode: "09", typicalMonth: "February–March", theme: "Blossom & Rural Culture" },
  { id: "fest-imilchil", name: "Moussem des Fiançailles d'Imilchil", city: "Imilchil", regionCode: "08", typicalMonth: "September", theme: "High Atlas Amazigh Gathering" },
];

export interface HistoricalDynasty {
  readonly name: string;
  readonly period: string;
  readonly capital: string;
  readonly legacy: string;
}

export const MOROCCO_DYNASTIES_TIMELINE: readonly HistoricalDynasty[] = [
  { name: "Idrisid Dynasty (الأدارسة)", period: "788–974", capital: "Fès", legacy: "Founded Fès & University of al-Qarawiyyin (859)." },
  { name: "Almoravid Dynasty (المرابطون)", period: "1040–1147", capital: "Marrakech", legacy: "Founded Marrakech (1070) and linked Sahara to Andalusia." },
  { name: "Almohad Dynasty (الموحدون)", period: "1121–1269", capital: "Marrakech / Rabat", legacy: "Built Koutoubia, Hassan Tower, Giralda & Oudayas." },
  { name: "Marinid Dynasty (المرينيون)", period: "1244–1465", capital: "Fès (Fès El-Jdid)", legacy: "Golden age of Zellige madrasas (Bou Inania, Al-Attarine)." },
  { name: "Saadian Dynasty (السعديون)", period: "1549–1659", capital: "Marrakech", legacy: "El Badi Palace, Saadian Tombs & Atlantic bastion trade." },
  { name: "Alaouite Dynasty (العلويون)", period: "1666–Present", capital: "Meknès / Rabat", legacy: "Modern unified kingdom, Bab Mansour, Tanger Med & high-speed rail." },
];
