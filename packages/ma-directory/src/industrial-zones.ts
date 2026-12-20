/**
 * Verified Moroccan industrial parks, free zones, offshoring hubs, technoparks,
 * and regional Chambers of Commerce / Investment Centers (CRI).
 */

export interface IndustrialZoneEntry {
  readonly id: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly city: string;
  readonly regionCode: string;
  readonly sector: "automotive" | "aerospace" | "offshoring" | "tech" | "logistics" | "energy" | "agrifood" | "multipurpose";
  readonly freeZone: boolean;
  readonly website: string;
  readonly aliases: readonly string[];
  readonly notes: string;
}

export interface RegionalCriEntry {
  readonly regionCode: string;
  readonly regionFr: string;
  readonly city: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly website: string;
}

export const MOROCCO_INDUSTRIAL_ZONES: readonly IndustrialZoneEntry[] = [
  {
    id: "tfz",
    nameFr: "Tanger Free Zone (TFZ)",
    nameAr: "المنطقة الحرة للتصدير بطنجة",
    city: "Tanger",
    regionCode: "01",
    sector: "automotive",
    freeZone: true,
    website: "https://www.tangermedzones.com",
    aliases: ["tfz", "tanger free zone", "tanger med zones"],
    notes: "Major Mediterranean export industrial acceleration zone (automotive, aerospace, electronics, textiles).",
  },
  {
    id: "tac",
    nameFr: "Tanger Automotive City (TAC)",
    nameAr: "مدينة طنجة لصناعة السيارات",
    city: "Tanger",
    regionCode: "01",
    sector: "automotive",
    freeZone: true,
    website: "https://www.tangermedzones.com",
    aliases: ["tac", "tanger automotive city", "automotive city"],
    notes: "Dedicated Tier-1/Tier-2 automotive ecosystem linked to Tanger Med port.",
  },
  {
    id: "renault-melloussa",
    nameFr: "Zone Industrielle Renault Tanger Med (Melloussa)",
    nameAr: "المنطقة الصناعية ملوسة رونو طنجة المتوسط",
    city: "Tanger",
    regionCode: "01",
    sector: "automotive",
    freeZone: true,
    website: "https://www.tangermedzones.com",
    aliases: ["melloussa", "renault tanger"],
    notes: "Anchor vehicle assembly complex near Fahs-Anjra / Tanger Med.",
  },
  {
    id: "tetouan-shore",
    nameFr: "Tétouan Shore",
    nameAr: "تطوان شور",
    city: "Tétouan",
    regionCode: "01",
    sector: "offshoring",
    freeZone: false,
    website: "https://www.medz.ma",
    aliases: ["tetouan shore", "tetouanshore"],
    notes: "Northern ITO/BPO offshoring park near Martil and Cabo Negro.",
  },
  {
    id: "tetouan-park",
    nameFr: "Tétouan Park",
    nameAr: "تطوان بارك",
    city: "Tétouan",
    regionCode: "01",
    sector: "logistics",
    freeZone: false,
    website: "https://www.tangermedzones.com",
    aliases: ["tetouan park", "tetouanpark"],
    notes: "Light industry, packaging, logistics and food-processing zone.",
  },
  {
    id: "midparc",
    nameFr: "Midparc Casablanca Free Zone",
    nameAr: "ميدبارك المنطقة الحرة بالدار البيضاء",
    city: "Casablanca",
    regionCode: "06",
    sector: "aerospace",
    freeZone: true,
    website: "https://www.midparc.com",
    aliases: ["midparc", "nouaceur aerospace", "aerospace free zone"],
    notes: "Flagship aerospace industrial acceleration zone adjacent to Mohammed V Airport (CMN).",
  },
  {
    id: "casa-nearshore",
    nameFr: "Casa Nearshore Park",
    nameAr: "كازا نيرشور",
    city: "Casablanca",
    regionCode: "06",
    sector: "offshoring",
    freeZone: false,
    website: "https://www.medz.ma",
    aliases: ["casanearshore", "casa nearshore", "cns"],
    notes: "Largest ITO/BPO/KPO offshoring campus in Morocco (Sidi Maârouf).",
  },
  {
    id: "technopark-casa",
    nameFr: "Technopark Casablanca",
    nameAr: "تيكنوبارك الدار البيضاء",
    city: "Casablanca",
    regionCode: "06",
    sector: "tech",
    freeZone: false,
    website: "https://www.technopark.ma",
    aliases: ["technopark", "technopark casa", "tp casa"],
    notes: "Primary Moroccan startup, ICT, green-tech, and cultural-industry incubator hub.",
  },
  {
    id: "technopark-rabat",
    nameFr: "Technopark Rabat",
    nameAr: "تيكنوبارك الرباط",
    city: "Rabat",
    regionCode: "04",
    sector: "tech",
    freeZone: false,
    website: "https://www.technopark.ma",
    aliases: ["technopark rabat", "tp rabat"],
    notes: "Digital startup and SME innovation hub in Rabat.",
  },
  {
    id: "technopark-tanger",
    nameFr: "Technopark Tanger",
    nameAr: "تيكنوبارك طنجة",
    city: "Tanger",
    regionCode: "01",
    sector: "tech",
    freeZone: false,
    website: "https://www.technopark.ma",
    aliases: ["technopark tanger", "tp tanger"],
    notes: "Northern tech startup & digital ecosystem campus.",
  },
  {
    id: "technopark-agadir",
    nameFr: "Technopark Agadir",
    nameAr: "تيكنوبارك أكادير",
    city: "Agadir",
    regionCode: "09",
    sector: "tech",
    freeZone: false,
    website: "https://www.technopark.ma",
    aliases: ["technopark agadir", "tp agadir"],
    notes: "Souss-Massa innovation and digital entrepreneurship center.",
  },
  {
    id: "technopolis-rabat",
    nameFr: "Technopolis Rabat (Sala Al Jadida)",
    nameAr: "تكنوبوليس الرباط",
    city: "Salé",
    regionCode: "04",
    sector: "offshoring",
    freeZone: false,
    website: "https://www.medz.ma",
    aliases: ["technopolis", "rabat technopolis", "sala al jadida"],
    notes: "Integrated technology, university (UIR), and ITO/BPO offshoring campus.",
  },
  {
    id: "afz-kenitra",
    nameFr: "Atlantic Free Zone (AFZ Kénitra)",
    nameAr: "المنطقة الحرة الأطلسية بالقنيطرة",
    city: "Kénitra",
    regionCode: "04",
    sector: "automotive",
    freeZone: true,
    website: "https://www.atlanticfreezone.com",
    aliases: ["afz", "atlantic free zone", "kenitra free zone", "stellantis kenitra"],
    notes: "Major automotive manufacturing and export zone serving the Atlantic corridor.",
  },
  {
    id: "fes-shore",
    nameFr: "Fès Shore",
    nameAr: "فاس شور",
    city: "Fès",
    regionCode: "03",
    sector: "offshoring",
    freeZone: false,
    website: "https://www.medz.ma",
    aliases: ["fes shore", "fesshore"],
    notes: "Regional IT engineering and customer-relations offshoring park.",
  },
  {
    id: "agropolis-meknes",
    nameFr: "Agropolis Meknès",
    nameAr: "أكروبوليس مكناس",
    city: "Meknès",
    regionCode: "03",
    sector: "agrifood",
    freeZone: false,
    website: "https://www.medz.ma",
    aliases: ["agropolis", "agropolis meknes"],
    notes: "Dedicated agri-industrial and food-processing competitiveness park.",
  },
  {
    id: "oujda-technopole",
    nameFr: "Technopole d'Oujda",
    nameAr: "القطب التكنولوجي لوجدة",
    city: "Oujda",
    regionCode: "02",
    sector: "tech",
    freeZone: false,
    website: "https://www.medz.ma",
    aliases: ["oujda technopole", "technopole oujda", "oujda shore"],
    notes: "Oriental multi-sector hub covering clean energy, offshoring, and SMEs.",
  },
  {
    id: "berkane-agropole",
    nameFr: "Agropole de Berkane",
    nameAr: "القطب الفلاحي لبركان",
    city: "Berkane",
    regionCode: "02",
    sector: "agrifood",
    freeZone: false,
    website: "https://www.medz.ma",
    aliases: ["agropole berkane"],
    notes: "Citrus and agri-food cold-chain / logistics competitiveness hub.",
  },
  {
    id: "haliopolis-agadir",
    nameFr: "Parc Haliopolis Agadir",
    nameAr: "حليوبوليس أكادير",
    city: "Agadir",
    regionCode: "09",
    sector: "agrifood",
    freeZone: false,
    website: "https://www.medz.ma",
    aliases: ["haliopolis", "agadir haliopolis"],
    notes: "Fisheries valorization, seafood processing, and cold logistics hub.",
  },
  {
    id: "jorf-lasfar-ind",
    nameFr: "Plateforme Industrielle de Jorf Lasfar",
    nameAr: "المنصة الصناعية للجرف الأصفر",
    city: "El Jadida",
    regionCode: "06",
    sector: "energy",
    freeZone: false,
    website: "https://www.ocpgroup.ma",
    aliases: ["jorf lasfar", "jorf", "jfc"],
    notes: "Major fertilizer, chemical processing, and thermal energy hub.",
  },
  {
    id: "noor-ouarzazate",
    nameFr: "Complexe Solaire Noor Ouarzazate",
    nameAr: "مركب نور ورزازات للطاقة الشمسية",
    city: "Ouarzazate",
    regionCode: "08",
    sector: "energy",
    freeZone: false,
    website: "https://www.masen.ma",
    aliases: ["noor", "noor ouarzazate", "solar complex"],
    notes: "One of the world's largest concentrated solar power (CSP) complexes.",
  },
  {
    id: "nador-west-med",
    nameFr: "Nador West Med Zone",
    nameAr: "منطقة الناظور غرب المتوسط",
    city: "Nador",
    regionCode: "02",
    sector: "logistics",
    freeZone: true,
    website: "https://www.nadorwestmed.ma",
    aliases: ["nador west med", "nwm"],
    notes: "Deepwater energy, transshipment, and industrial acceleration zone on the Mediterranean.",
  },
  {
    id: "dakhla-atlantique",
    nameFr: "Pôle Logistique & Port Dakhla Atlantique",
    nameAr: "القطب اللوجستي وميناء الداخلة الأطلسي",
    city: "Dakhla",
    regionCode: "12",
    sector: "logistics",
    freeZone: true,
    website: "https://www.equipement.gov.ma",
    aliases: ["dakhla atlantique", "west africa gateway"],
    notes: "Strategic Atlantic trade, fisheries, and renewable-energy gateway.",
  },
  {
    id: "cfc",
    nameFr: "Casablanca Finance City (CFC)",
    nameAr: "القطب المالي للدار البيضاء",
    city: "Casablanca",
    regionCode: "06",
    sector: "offshoring",
    freeZone: false,
    website: "https://www.casablancafinancecity.com",
    aliases: ["cfc", "casablanca finance city", "anfa park"],
    notes: "Regional African financial, corporate HQ, and professional services hub.",
  },
  {
    id: "sapino-nouaceur",
    nameFr: "Zone Industrielle SAPINO (Nouaceur)",
    nameAr: "المنطقة الصناعية سابينو النواصر",
    city: "Casablanca",
    regionCode: "06",
    sector: "multipurpose",
    freeZone: false,
    website: "https://www.casainvest.ma",
    aliases: ["sapino", "nouaceur industrial"],
    notes: "Large manufacturing and warehousing zone next to CMN airport.",
  },
  {
    id: "ain-sebaa-ind",
    nameFr: "Zone Industrielle Aïn Sebaâ / Hay Mohammadi",
    nameAr: "المنطقة الصناعية عين السبع",
    city: "Casablanca",
    regionCode: "06",
    sector: "multipurpose",
    freeZone: false,
    website: "https://www.casainvest.ma",
    aliases: ["ain sebaa", "sidi bernoussi", "bernoussi"],
    notes: "Historic manufacturing, food, textile, and FMCG belt of Casablanca.",
  },
];

export const MOROCCO_REGIONAL_CRIS: readonly RegionalCriEntry[] = [
  { regionCode: "01", regionFr: "Tanger-Tétouan-Al Hoceima", city: "Tanger", nameFr: "CRI Tanger-Tétouan-Al Hoceima", nameAr: "المركز الجهوي للاستثمار طنجة تطوان الحسيمة", website: "https://www.investangier.com" },
  { regionCode: "02", regionFr: "Oriental", city: "Oujda", nameFr: "CRI de l'Oriental", nameAr: "المركز الجهوي للاستثمار لجهة الشرق", website: "https://www.orientalinvest.ma" },
  { regionCode: "03", regionFr: "Fès-Meknès", city: "Fès", nameFr: "CRI Fès-Meknès", nameAr: "المركز الجهوي للاستثمار فاس مكناس", website: "https://www.fesmeknesinvest.ma" },
  { regionCode: "04", regionFr: "Rabat-Salé-Kénitra", city: "Rabat", nameFr: "CRI Rabat-Salé-Kénitra", nameAr: "المركز الجهوي للاستثمار الرباط سلا القنيطرة", website: "https://www.rabatinvest.ma" },
  { regionCode: "05", regionFr: "Béni Mellal-Khénifra", city: "Béni Mellal", nameFr: "CRI Béni Mellal-Khénifra", nameAr: "المركز الجهوي للاستثمار بني ملال خنيفرة", website: "https://www.coeurdumaroc.ma" },
  { regionCode: "06", regionFr: "Casablanca-Settat", city: "Casablanca", nameFr: "CRI Casablanca-Settat", nameAr: "المركز الجهوي للاستثمار الدار البيضاء سطات", website: "https://www.casainvest.ma" },
  { regionCode: "07", regionFr: "Marrakech-Safi", city: "Marrakech", nameFr: "CRI Marrakech-Safi", nameAr: "المركز الجهوي للاستثمار مراكش آسفي", website: "https://www.marrakechinvest.ma" },
  { regionCode: "08", regionFr: "Drâa-Tafilalet", city: "Errachidia", nameFr: "CRI Drâa-Tafilalet", nameAr: "المركز الجهوي للاستثمار درعة تافيلالت", website: "https://www.draatafilaletinvest.ma" },
  { regionCode: "09", regionFr: "Souss-Massa", city: "Agadir", nameFr: "CRI Souss-Massa", nameAr: "المركز الجهوي للاستثمار سوس ماسة", website: "https://www.soussmassainvest.ma" },
  { regionCode: "10", regionFr: "Guelmim-Oued Noun", city: "Guelmim", nameFr: "CRI Guelmim-Oued Noun", nameAr: "المركز الجهوي للاستثمار كلميم واد نون", website: "https://www.cri-guelmim.ma" },
  { regionCode: "11", regionFr: "Laâyoune-Sakia El Hamra", city: "Laâyoune", nameFr: "CRI Laâyoune-Sakia El Hamra", nameAr: "المركز الجهوي للاستثمار العيون الساقية الحمراء", website: "https://www.laayouneinvest.ma" },
  { regionCode: "12", regionFr: "Dakhla-Oued Ed-Dahab", city: "Dakhla", nameFr: "CRI Dakhla-Oued Ed-Dahab", nameAr: "المركز الجهوي للاستثمار الداخلة وادي الذهب", website: "https://www.dakhlainvest.ma" },
];

export function findIndustrialZones(query: string): IndustrialZoneEntry[] {
  const raw = query.trim();
  const q = raw.toLowerCase();
  if (!q) return [];
  return MOROCCO_INDUSTRIAL_ZONES.filter(
    (z) =>
      z.id === q ||
      z.nameFr.toLowerCase().includes(q) ||
      z.nameAr.includes(raw) ||
      z.city.toLowerCase().includes(q) ||
      z.sector.toLowerCase().includes(q) ||
      z.aliases.some((a) => a.toLowerCase().includes(q))
  );
}
