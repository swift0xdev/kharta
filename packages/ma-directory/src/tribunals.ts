/**
 * Moroccan commercial registries (RC tribunals), fiscal/social identifiers guide,
 * and official public verification portals (zero scraped/fabricated private company records).
 */

export interface TribunalEntry {
  readonly id: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly city: string;
  readonly regionCode: string;
  readonly courtType: "commerce" | "premiere-instance";
}

export const MOROCCO_RC_COURTS: readonly TribunalEntry[] = [
  { id: "TC-CASA", nameFr: "Tribunal de Commerce de Casablanca", nameAr: "المحكمة التجارية بالدار البيضاء", city: "Casablanca", regionCode: "06", courtType: "commerce" },
  { id: "TC-RABAT", nameFr: "Tribunal de Commerce de Rabat", nameAr: "المحكمة التجارية بالرباط", city: "Rabat", regionCode: "04", courtType: "commerce" },
  { id: "TC-TANGER", nameFr: "Tribunal de Commerce de Tanger", nameAr: "المحكمة التجارية بطنجة", city: "Tanger", regionCode: "01", courtType: "commerce" },
  { id: "TC-FES", nameFr: "Tribunal de Commerce de Fès", nameAr: "المحكمة التجارية بفاس", city: "Fès", regionCode: "03", courtType: "commerce" },
  { id: "TC-MEKNES", nameFr: "Tribunal de Commerce de Meknès", nameAr: "المحكمة التجارية بمكناس", city: "Meknès", regionCode: "03", courtType: "commerce" },
  { id: "TC-MARRAKECH", nameFr: "Tribunal de Commerce de Marrakech", nameAr: "المحكمة التجارية بمراكش", city: "Marrakech", regionCode: "07", courtType: "commerce" },
  { id: "TC-AGADIR", nameFr: "Tribunal de Commerce d'Agadir", nameAr: "المحكمة التجارية بأكادير", city: "Agadir", regionCode: "09", courtType: "commerce" },
  { id: "TC-OUJDA", nameFr: "Tribunal de Commerce d'Oujda", nameAr: "المحكمة التجارية بوجدة", city: "Oujda", regionCode: "02", courtType: "commerce" },
  { id: "TPI-TETOUAN", nameFr: "Tribunal de Première Instance de Tétouan", nameAr: "المحكمة الابتدائية بتطوان", city: "Tétouan", regionCode: "01", courtType: "premiere-instance" },
  { id: "TPI-KENITRA", nameFr: "Tribunal de Première Instance de Kénitra", nameAr: "المحكمة الابتدائية بالقنيطرة", city: "Kénitra", regionCode: "04", courtType: "premiere-instance" },
  { id: "TPI-SALE", nameFr: "Tribunal de Première Instance de Salé", nameAr: "المحكمة الابتدائية بسلا", city: "Salé", regionCode: "04", courtType: "premiere-instance" },
  { id: "TPI-TEMARA", nameFr: "Tribunal de Première Instance de Témara", nameAr: "المحكمة الابتدائية بتمارة", city: "Témara", regionCode: "04", courtType: "premiere-instance" },
  { id: "TPI-ELJADIDA", nameFr: "Tribunal de Première Instance d'El Jadida", nameAr: "المحكمة الابتدائية بالجديدة", city: "El Jadida", regionCode: "06", courtType: "premiere-instance" },
  { id: "TPI-SETTAT", nameFr: "Tribunal de Première Instance de Settat", nameAr: "المحكمة الابتدائية بسطات", city: "Settat", regionCode: "06", courtType: "premiere-instance" },
  { id: "TPI-MOHAMMEDIA", nameFr: "Tribunal de Première Instance de Mohammedia", nameAr: "المحكمة الابتدائية بالمحمدية", city: "Mohammedia", regionCode: "06", courtType: "premiere-instance" },
  { id: "TPI-BERRECHID", nameFr: "Tribunal de Première Instance de Berrechid", nameAr: "المحكمة الابتدائية ببرشيد", city: "Berrechid", regionCode: "06", courtType: "premiere-instance" },
  { id: "TPI-SAFI", nameFr: "Tribunal de Première Instance de Safi", nameAr: "المحكمة الابتدائية بآسفي", city: "Safi", regionCode: "07", courtType: "premiere-instance" },
  { id: "TPI-ESSAOUIRA", nameFr: "Tribunal de Première Instance d'Essaouira", nameAr: "المحكمة الابتدائية بالصويرة", city: "Essaouira", regionCode: "07", courtType: "premiere-instance" },
  { id: "TPI-BENIMELLAL", nameFr: "Tribunal de Première Instance de Béni Mellal", nameAr: "المحكمة الابتدائية ببني ملال", city: "Béni Mellal", regionCode: "05", courtType: "premiere-instance" },
  { id: "TPI-KHOURIBGA", nameFr: "Tribunal de Première Instance de Khouribga", nameAr: "المحكمة الابتدائية بخريبكة", city: "Khouribga", regionCode: "05", courtType: "premiere-instance" },
  { id: "TPI-NADOR", nameFr: "Tribunal de Première Instance de Nador", nameAr: "المحكمة الابتدائية بالناظور", city: "Nador", regionCode: "02", courtType: "premiere-instance" },
  { id: "TPI-BERKANE", nameFr: "Tribunal de Première Instance de Berkane", nameAr: "المحكمة الابتدائية ببركان", city: "Berkane", regionCode: "02", courtType: "premiere-instance" },
  { id: "TPI-ALHOCEIMA", nameFr: "Tribunal de Première Instance d'Al Hoceima", nameAr: "المحكمة الابتدائية بالحسيمة", city: "Al Hoceima", regionCode: "01", courtType: "premiere-instance" },
  { id: "TPI-TAZA", nameFr: "Tribunal de Première Instance de Taza", nameAr: "المحكمة الابتدائية بتازة", city: "Taza", regionCode: "03", courtType: "premiere-instance" },
  { id: "TPI-ERRACHIDIA", nameFr: "Tribunal de Première Instance d'Errachidia", nameAr: "المحكمة الابتدائية بالرشيدية", city: "Errachidia", regionCode: "08", courtType: "premiere-instance" },
  { id: "TPI-OUARZAZATE", nameFr: "Tribunal de Première Instance d'Ouarzazate", nameAr: "المحكمة الابتدائية بورزازات", city: "Ouarzazate", regionCode: "08", courtType: "premiere-instance" },
  { id: "TPI-TAROUDANT", nameFr: "Tribunal de Première Instance de Taroudant", nameAr: "المحكمة الابتدائية بتارودانت", city: "Taroudant", regionCode: "09", courtType: "premiere-instance" },
  { id: "TPI-TIZNIT", nameFr: "Tribunal de Première Instance de Tiznit", nameAr: "المحكمة الابتدائية بتيزنيت", city: "Tiznit", regionCode: "09", courtType: "premiere-instance" },
  { id: "TPI-GUELMIM", nameFr: "Tribunal de Première Instance de Guelmim", nameAr: "المحكمة الابتدائية بكلميم", city: "Guelmim", regionCode: "10", courtType: "premiere-instance" },
  { id: "TPI-LAAYOUNE", nameFr: "Tribunal de Première Instance de Laâyoune", nameAr: "المحكمة الابتدائية بالعيون", city: "Laâyoune", regionCode: "11", courtType: "premiere-instance" },
  { id: "TPI-DAKHLA", nameFr: "Tribunal de Première Instance de Dakhla", nameAr: "المحكمة الابتدائية بالداخلة", city: "Dakhla", regionCode: "12", courtType: "premiere-instance" },
];

export interface OfficialPortalLink {
  readonly id: string;
  readonly label: string;
  readonly url: string;
  readonly purpose: string;
}

export const OFFICIAL_MOROCCO_PORTALS: readonly OfficialPortalLink[] = [
  { id: "directinfo", label: "OMPIC DirectInfo", url: "https://www.directinfo.ma", purpose: "Official company name, RC, ICE & Model J lookup" },
  { id: "dgi", label: "DGI (tax.gov.ma)", url: "https://www.tax.gov.ma", purpose: "Official Moroccan tax portal & ICE attestation" },
  { id: "bam", label: "Bank Al-Maghrib", url: "https://www.bkam.ma", purpose: "FX rates, bank codes & monetary statistics" },
  { id: "anrt", label: "ANRT", url: "https://www.anrt.ma", purpose: "Telecom numbering plan & MNP regulations" },
  { id: "cndp", label: "CNDP (Loi 09-08)", url: "https://www.cndp.ma", purpose: "Personal data protection compliance & filings" },
  { id: "barid", label: "Poste Maroc Code Postal", url: "https://www.codepostal.ma", purpose: "Official postal code directory" },
  { id: "cnss", label: "CNSS / Damancom", url: "https://www.cnss.ma", purpose: "Social security affiliation & payroll" },
  { id: "ammc", label: "AMMC", url: "https://www.ammc.ma", purpose: "Capital markets authority & listed issuers" },
  { id: "bvc", label: "Casablanca Stock Exchange", url: "https://www.casablanca-bourse.com", purpose: "Listed Moroccan public equities" },
  { id: "hcp", label: "HCP RGPH 2024", url: "https://www.hcp.ma", purpose: "National census & macroeconomic statistics" },
];

export function findTribunalsByCity(city: string): TribunalEntry[] {
  const q = city.trim().toLowerCase();
  if (!q) return [];
  return MOROCCO_RC_COURTS.filter(
    (c) =>
      c.city.toLowerCase().includes(q) ||
      c.nameFr.toLowerCase().includes(q) ||
      c.nameAr.includes(city.trim())
  );
}
