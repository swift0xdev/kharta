/**
 * Major Moroccan public trade, customs (ADII/HS chapter reference), FX currencies
 * traded by Bank Al-Maghrib, and consumer/business emergency helplines.
 */

export interface CurrencyRefEntry {
  readonly iso: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly symbol: string;
  readonly notes: string;
}

export interface MoroccanCustomsChapter {
  readonly chapter: string;
  readonly labelFr: string;
  readonly labelEn: string;
  readonly typicalVatPct: number;
  readonly regulatoryHint: string;
}

export const BAM_QUOTED_CURRENCIES: readonly CurrencyRefEntry[] = [
  { iso: "MAD", nameFr: "Dirham marocain", nameAr: "درهم مغربي", symbol: "DH", notes: "Official currency of Morocco (basket: 60% EUR / 40% USD managed float)." },
  { iso: "EUR", nameFr: "Euro", nameAr: "أورو", symbol: "€", notes: "60% weight in Bank Al-Maghrib MAD reference basket." },
  { iso: "USD", nameFr: "Dollar américain", nameAr: "دولار أمريكي", symbol: "$", notes: "40% weight in Bank Al-Maghrib MAD reference basket." },
  { iso: "GBP", nameFr: "Livre sterling", nameAr: "جنيه إسترليني", symbol: "£", notes: "Quoted daily by Bank Al-Maghrib." },
  { iso: "CHF", nameFr: "Franc suisse", nameAr: "فرنك سويسري", symbol: "CHF", notes: "Quoted daily by Bank Al-Maghrib." },
  { iso: "CAD", nameFr: "Dollar canadien", nameAr: "دولار كندي", symbol: "C$", notes: "Quoted daily by Bank Al-Maghrib." },
  { iso: "SAR", nameFr: "Riyal saoudien", nameAr: "ريال سعودي", symbol: "SAR", notes: "Quoted daily by Bank Al-Maghrib." },
  { iso: "AED", nameFr: "Dirham émirati", nameAr: "درهم إماراتي", symbol: "AED", notes: "Quoted daily by Bank Al-Maghrib." },
  { iso: "QAR", nameFr: "Riyal qatari", nameAr: "ريال قطري", symbol: "QAR", notes: "Quoted daily by Bank Al-Maghrib." },
  { iso: "KWD", nameFr: "Dinar koweïtien", nameAr: "دينار كويتي", symbol: "KWD", notes: "Quoted daily by Bank Al-Maghrib." },
  { iso: "JPY", nameFr: "Yen japonais", nameAr: "ين ياباني", symbol: "¥", notes: "Quoted daily by Bank Al-Maghrib (per 100 JPY)." },
  { iso: "CNY", nameFr: "Yuan chinois", nameAr: "يوان صيني", symbol: "¥", notes: "Major import settlement currency (sourcing)." },
  { iso: "XOF", nameFr: "Franc CFA (UEMOA)", nameAr: "فرنك إفريقي", symbol: "CFA", notes: "West African trade/banking corridor currency." },
];

export const MOROCCO_HS_CHAPTERS: readonly MoroccanCustomsChapter[] = [
  { chapter: "09", labelFr: "Café, thé, maté et épices", labelEn: "Coffee, tea, and spices", typicalVatPct: 20, regulatoryHint: "ONSSA phytosanitary check may apply." },
  { chapter: "33", labelFr: "Huiles essentielles & cosmétiques", labelEn: "Essential oils, perfumes & cosmetics", typicalVatPct: 20, regulatoryHint: "DMP registration may apply for regulated cosmetics." },
  { chapter: "42", labelFr: "Ouvrages en cuir & maroquinerie", labelEn: "Leather goods & travel bags", typicalVatPct: 20, regulatoryHint: "Standard BADR customs clearance." },
  { chapter: "61", labelFr: "Vêtements en bonneterie", labelEn: "Knitted apparel & clothing", typicalVatPct: 20, regulatoryHint: "Verify Certificate of Origin (EUR.1 for EU/TR prefs)." },
  { chapter: "62", labelFr: "Vêtements tissés", labelEn: "Woven apparel & garments", typicalVatPct: 20, regulatoryHint: "Check ADII / Ministry of Industry textile compliance." },
  { chapter: "64", labelFr: "Chaussures & guêtres", labelEn: "Footwear & parts", typicalVatPct: 20, regulatoryHint: "Standard labeling / origin verification." },
  { chapter: "71", labelFr: "Bijouterie & métaux précieux", labelEn: "Jewelry & precious metals", typicalVatPct: 20, regulatoryHint: "Special Customs Garantie hallmarking applies." },
  { chapter: "84", labelFr: "Machines, ordinateurs & matériel IT", labelEn: "Machinery, computers & IT hardware", typicalVatPct: 20, regulatoryHint: "Check ANRT type approval if wireless/RF equipped." },
  { chapter: "85", labelFr: "Équipements électriques, smartphones & télécoms", labelEn: "Electrical equipment, phones & telecoms", typicalVatPct: 20, regulatoryHint: "ANRT homologation required for radio/cellular devices." },
  { chapter: "87", labelFr: "Véhicules automobiles & pièces", labelEn: "Motor vehicles, tractors & parts", typicalVatPct: 20, regulatoryHint: "NARSA / Ministry of Transport homologation & age limits apply." },
  { chapter: "90", labelFr: "Instruments d'optique & médicaux", labelEn: "Optical, precision & medical instruments", typicalVatPct: 20, regulatoryHint: "Ministry of Health authorization for medical devices." },
  { chapter: "94", labelFr: "Meubles, literie & éclairage", labelEn: "Furniture, bedding & lighting", typicalVatPct: 20, regulatoryHint: "Check IMANOR/NM safety standards." },
];

export interface PublicHelpline {
  readonly number: string;
  readonly entity: string;
  readonly topic: string;
  readonly category: "emergency" | "consumer" | "road" | "social" | "security";
}

export const MOROCCO_PUBLIC_HELPLINES: readonly PublicHelpline[] = [
  { number: "19", entity: "DGSN (Urban Police)", topic: "Urban emergency policing", category: "emergency" },
  { number: "177", entity: "Gendarmerie Royale", topic: "Rural & highway security", category: "emergency" },
  { number: "15", entity: "Protection Civile", topic: "Fire, rescue & ambulance", category: "emergency" },
  { number: "150", entity: "SAMU", topic: "Medical emergencies", category: "emergency" },
  { number: "112", entity: "GSM Emergency", topic: "Universal mobile emergency", category: "emergency" },
  { number: "5050", entity: "Autoroutes du Maroc (ADM)", topic: "Highway traffic & breakdown", category: "road" },
  { number: "0800001818", entity: "Chikaya / Admin Support", topic: "Public service complaint info", category: "consumer" },
  { number: "0801001414", entity: "CNDP / Info", topic: "Refer to cndp.ma for official filings", category: "security" },
  { number: "0802003333", entity: "Allo CNSS", topic: "Social security / AMO inquiries (verify on cnss.ma)", category: "social" },
  { number: "0801008888", entity: "Khidmat Al-Mouwatin", topic: "Consumer & citizen helpline directory note", category: "consumer" },
  { number: "0537718888", entity: "CNSS / Damancom Info", topic: "Verify active number on damancom.ma", category: "social" },
  { number: "4646", entity: "ADM / Road Info", topic: "Verify active campaign line on adm.co.ma", category: "road" },
];

export function findHsChapter(query: string): MoroccanCustomsChapter[] {
  const q = query.trim().toLowerCase().replace(/^hs\s*/i, "");
  if (!q) return [];
  return MOROCCO_HS_CHAPTERS.filter(
    (c) =>
      c.chapter === q ||
      c.labelFr.toLowerCase().includes(q) ||
      c.labelEn.toLowerCase().includes(q) ||
      c.regulatoryHint.toLowerCase().includes(q)
  );
}

export function findCurrencyRef(query: string): CurrencyRefEntry[] {
  const raw = query.trim();
  const q = raw.toLowerCase();
  if (!q) return [];
  return BAM_QUOTED_CURRENCIES.filter(
    (c) =>
      c.iso.toLowerCase() === q ||
      c.nameFr.toLowerCase().includes(q) ||
      c.nameAr.includes(raw)
  );
}
