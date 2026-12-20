/**
 * Curated Moroccan Postal Codes (Major Cities & Urban Districts),
 * Public Emergency Numbers, Digital Portals & Reference Guide.
 */

export interface MoroccanPostalZone {
  readonly code: string;
  readonly city: string;
  readonly district: string;
  readonly regionCode: string;
}

export const MOROCCO_KEY_POSTCODES: readonly MoroccanPostalZone[] = [
  { code: "10000", city: "Rabat", district: "Centre-Ville / Hassan", regionCode: "04" },
  { code: "10080", city: "Rabat", district: "Agdal", regionCode: "04" },
  { code: "10100", city: "Rabat", district: "Hay Riad", regionCode: "04" },
  { code: "10170", city: "Rabat", district: "Souissi", regionCode: "04" },
  { code: "11000", city: "Salé", district: "Salé Médina / Centre", regionCode: "04" },
  { code: "11100", city: "Salé", district: "Sala Al Jadida / Technopolis", regionCode: "04" },
  { code: "12000", city: "Témara", district: "Centre-Ville", regionCode: "04" },
  { code: "14000", city: "Kénitra", district: "Centre / Maâmoura", regionCode: "04" },
  { code: "15000", city: "Khémisset", district: "Centre", regionCode: "04" },
  { code: "16000", city: "Sidi Kacem", district: "Centre", regionCode: "04" },
  { code: "20000", city: "Casablanca", district: "Centre-Ville / Anfa", regionCode: "06" },
  { code: "20050", city: "Casablanca", district: "Bourgogne", regionCode: "06" },
  { code: "20060", city: "Casablanca", district: "Maârif", regionCode: "06" },
  { code: "20100", city: "Casablanca", district: "Racine / Gauthier", regionCode: "06" },
  { code: "20180", city: "Casablanca", district: "Aïn Diab", regionCode: "06" },
  { code: "20250", city: "Casablanca", district: "Belvédère / Roches Noires", regionCode: "06" },
  { code: "20270", city: "Casablanca", district: "Sidi Maârouf / Nearshore", regionCode: "06" },
  { code: "20300", city: "Casablanca", district: "Aïn Sebaâ", regionCode: "06" },
  { code: "20400", city: "Casablanca", district: "Hay Mohammadi", regionCode: "06" },
  { code: "20500", city: "Casablanca", district: "Sidi Bernoussi", regionCode: "06" },
  { code: "20600", city: "Casablanca", district: "Hay Hassani / Oulfa", regionCode: "06" },
  { code: "23000", city: "Béni Mellal", district: "Centre", regionCode: "05" },
  { code: "24000", city: "El Jadida", district: "Centre / Mazagan", regionCode: "06" },
  { code: "25000", city: "Khouribga", district: "Centre / 1337", regionCode: "05" },
  { code: "26000", city: "Settat", district: "Centre", regionCode: "06" },
  { code: "26100", city: "Berrechid", district: "Centre", regionCode: "06" },
  { code: "27000", city: "Nouaceur", district: "Aéroport CMN / Midparc", regionCode: "06" },
  { code: "28800", city: "Mohammedia", district: "Centre / Kasbah", regionCode: "06" },
  { code: "30000", city: "Fès", district: "Ville Nouvelle / Centre", regionCode: "03" },
  { code: "30100", city: "Fès", district: "Médina / Batha", regionCode: "03" },
  { code: "31000", city: "Sefrou", district: "Centre", regionCode: "03" },
  { code: "32000", city: "Al Hoceima", district: "Centre", regionCode: "01" },
  { code: "34000", city: "Taounate", district: "Centre", regionCode: "03" },
  { code: "35000", city: "Taza", district: "Centre", regionCode: "03" },
  { code: "40000", city: "Marrakech", district: "Guéliz / Centre", regionCode: "07" },
  { code: "40020", city: "Marrakech", district: "Hivernage", regionCode: "07" },
  { code: "40030", city: "Marrakech", district: "Médina / Jemaa el-Fna", regionCode: "07" },
  { code: "40070", city: "Marrakech", district: "Palmeraie / Targa", regionCode: "07" },
  { code: "43150", city: "Ben Guerir", district: "Centre / UM6P", regionCode: "07" },
  { code: "44000", city: "Essaouira", district: "Médina / Mogador", regionCode: "07" },
  { code: "45000", city: "Ouarzazate", district: "Centre", regionCode: "08" },
  { code: "45800", city: "Tinghir", district: "Centre", regionCode: "08" },
  { code: "46000", city: "Safi", district: "Centre", regionCode: "07" },
  { code: "46300", city: "Youssoufia", district: "Centre / YouCode", regionCode: "07" },
  { code: "47900", city: "Zagora", district: "Centre", regionCode: "08" },
  { code: "50000", city: "Meknès", district: "Hamria / Centre", regionCode: "03" },
  { code: "52000", city: "Errachidia", district: "Centre", regionCode: "08" },
  { code: "53000", city: "Ifrane", district: "Centre / AUI", regionCode: "03" },
  { code: "54000", city: "Khénifra", district: "Centre", regionCode: "05" },
  { code: "54350", city: "Midelt", district: "Centre", regionCode: "08" },
  { code: "60000", city: "Oujda", district: "Centre", regionCode: "02" },
  { code: "61000", city: "Figuig", district: "Bouarfa / Figuig", regionCode: "02" },
  { code: "62000", city: "Nador", district: "Centre", regionCode: "02" },
  { code: "63300", city: "Berkane", district: "Centre / Saïdia", regionCode: "02" },
  { code: "65800", city: "Taourirt", district: "Centre", regionCode: "02" },
  { code: "70000", city: "Laâyoune", district: "Centre", regionCode: "11" },
  { code: "71000", city: "Boujdour", district: "Centre", regionCode: "11" },
  { code: "72000", city: "Es-Semara", district: "Centre", regionCode: "11" },
  { code: "73000", city: "Dakhla", district: "Centre", regionCode: "12" },
  { code: "80000", city: "Agadir", district: "Centre / Talborjt", regionCode: "09" },
  { code: "80060", city: "Agadir", district: "Founty / Baie des Palmiers", regionCode: "09" },
  { code: "81000", city: "Guelmim", district: "Centre", regionCode: "10" },
  { code: "82000", city: "Tan-Tan", district: "Centre", regionCode: "10" },
  { code: "83000", city: "Taroudant", district: "Centre", regionCode: "09" },
  { code: "85000", city: "Tiznit", district: "Centre", regionCode: "09" },
  { code: "86150", city: "Inezgane", district: "Aït Melloul", regionCode: "09" },
  { code: "90000", city: "Tanger", district: "Centre / Marshan", regionCode: "01" },
  { code: "90060", city: "Tanger", district: "Malabata / Tanger City Center", regionCode: "01" },
  { code: "90100", city: "Tanger", district: "Tanger Free Zone / Boukhalef", regionCode: "01" },
  { code: "91000", city: "Chefchaouen", district: "Médina", regionCode: "01" },
  { code: "92000", city: "Larache", district: "Centre", regionCode: "01" },
  { code: "93000", city: "Tétouan", district: "Centre / Ensanche", regionCode: "01" },
  { code: "93150", city: "Fnideq", district: "M'diq-Fnideq", regionCode: "01" },
];

export function findPostalZone(query: string): readonly MoroccanPostalZone[] {
  const q = query.trim().toLowerCase();
  if (!q) return MOROCCO_KEY_POSTCODES;
  return MOROCCO_KEY_POSTCODES.filter(
    (z) => z.code.startsWith(q) || z.city.toLowerCase().includes(q) || z.district.toLowerCase().includes(q)
  );
}

export const MOROCCO_DIGITAL_PORTALS: readonly {
  readonly name: string;
  readonly url: string;
  readonly category: "tax" | "business" | "identity" | "justice" | "health" | "land";
  readonly purpose: string;
}[] = [
  { name: "DGI Simpl", url: "https://simpl.tax.gov.ma", category: "tax", purpose: "Corporate IS, TVA, IR & tax certificates." },
  { name: "DirectInfo OMPIC", url: "https://www.directinfo.ma", category: "business", purpose: "Official company RC, ICE & trademark lookup." },
  { name: "DAMANCOM (CNSS)", url: "https://www.damancom.ma", category: "health", purpose: "Monthly payroll social declarations & AMO." },
  { name: "Auto-Entrepreneur Portal", url: "https://rn.ae.gov.ma", category: "business", purpose: "Online AE registration & quarterly turnover filing." },
  { name: "Watiqa.ma", url: "https://www.watiqa.ma", category: "identity", purpose: "Remote civil registry birth/residence certificates." },
  { name: "CNIE Portal", url: "https://www.cnie.ma", category: "identity", purpose: "National ID card appointment & status tracker." },
  { name: "Mahakim.ma", url: "https://www.mahakim.ma", category: "justice", purpose: "Court dockets, commercial registries & rulings." },
  { name: "ANCFCC Mohafadati", url: "https://www.ancfcc.gov.ma", category: "land", purpose: "Land title deeds, certificates & survey maps." },
  { name: "Chikaya.ma", url: "https://www.chikaya.ma", category: "identity", purpose: "Unified public-administration complaint portal." },
  { name: "PortNet", url: "https://www.portnet.ma", category: "business", purpose: "Foreign trade single-window & customs titles." },
  { name: "ADIL (Douane)", url: "https://www.douane.gov.ma/adil", category: "tax", purpose: "Official HS-code import duties & tariff lookup." },
  { name: "Idarati.ma", url: "https://www.idarati.ma", category: "identity", purpose: "National guide to administrative procedures." },
];
