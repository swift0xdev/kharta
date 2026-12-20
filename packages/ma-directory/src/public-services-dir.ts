/**
 * Major Moroccan public digital e-services, University Hospitals (CHUs),
 * and international dialing codes commonly calling Morocco (MRE diaspora / trade).
 */

export interface MoroccanEServiceEntry {
  readonly id: string;
  readonly name: string;
  readonly nameAr: string;
  readonly category: "admin" | "tax" | "business" | "justice" | "education" | "health" | "travel";
  readonly url: string;
  readonly purpose: string;
  readonly aliases: readonly string[];
}

export interface MoroccanHospitalEntry {
  readonly id: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly city: string;
  readonly regionCode: string;
  readonly kind: "chu" | "regional" | "specialty";
}

export interface InternationalDialCodeEntry {
  readonly cc: string;
  readonly country: string;
  readonly countryAr: string;
  readonly tzDiffHoursFromMa: number; // rough standard offset vs Morocco UTC+1
  readonly note: string;
}

export const MOROCCO_E_SERVICES: readonly MoroccanEServiceEntry[] = [
  { id: "idarati", name: "Idarati.ma", nameAr: "إدارتي", category: "admin", url: "https://www.idarati.ma", purpose: "Official directory of Moroccan administrative procedures & required documents.", aliases: ["idarati", "procedures", "papiers"] },
  { id: "chikaya", name: "Chikaya.ma", nameAr: "شكاية", category: "admin", url: "https://www.chikaya.ma", purpose: "National citizen complaint & public-service feedback portal.", aliases: ["chikaya", "complaint", "reclamation"] },
  { id: "watiqa", name: "Watiqa.ma", nameAr: "وثيقة", category: "admin", url: "https://www.watiqa.ma", purpose: "Order birth & civil-status certificates delivered by Poste Maroc.", aliases: ["watiqa", "acte naissance", "extrait"] },
  { id: "cnie-ma", name: "CNIE.ma", nameAr: "البطاقة الوطنية للتعريف الإلكترونية", category: "admin", url: "https://www.cnie.ma", purpose: "DGSN pre-application & appointment booking for Moroccan electronic ID card.", aliases: ["cnie", "dgsn", "carte nationale"] },
  { id: "passeport", name: "Passeport.ma", nameAr: "جواز السفر البيومتري", category: "admin", url: "https://www.passeport.ma", purpose: "Moroccan biometric passport application tracking and requirements.", aliases: ["passeport", "passport"] },
  { id: "khadamat-dgi", name: "Simpl-IS / Simpl-TVA / Simpl-IR", nameAr: "الخدمات الضريبية عن بعد", category: "tax", url: "https://www.tax.gov.ma", purpose: "Official DGI electronic tax filing, vignette auto & fiscal attestations.", aliases: ["simpl", "dgi", "vignette", "tsava"] },
  { id: "mouqawil", name: "Auto-Entrepreneur (rn.ae.gov.ma)", nameAr: "المقاول الذاتي", category: "business", url: "https://ae.gov.ma", purpose: "Registration, quarterly turnover declaration, and card management for Auto-Entrepreneurs.", aliases: ["auto entrepreneur", "ae.gov.ma", "rnee"] },
  { id: "marchespublics", name: "Marchés Publics", nameAr: "الصفقات العمومية", category: "business", url: "https://www.marchespublics.gov.ma", purpose: "Official Moroccan government tender & public procurement portal.", aliases: ["marches publics", "tenders", "appels offres"] },
  { id: "ancfcc", name: "ANCFCC (Conservation Foncière)", nameAr: "الوكالة الوطنية للمحافظة العقارية", category: "business", url: "https://www.ancfcc.gov.ma", purpose: "Land title certificates (Certificat de Propriété) & cadastral services.", aliases: ["ancfcc", "titre foncier", "mohafada"] },
  { id: "mahakim", name: "Mahakim.ma", nameAr: "محاكم", category: "justice", url: "https://www.mahakim.ma", purpose: "Track court cases, hearings, RC extracts & judicial records (Ministry of Justice).", aliases: ["mahakim", "casier judiciaire", "court"] },
  { id: "massar", name: "Massar / Moutamadris", nameAr: "مسار / متمدرس", category: "education", url: "https://massarservice.men.gov.ma", purpose: "Official student grades, school records & Baccalauréat portal.", aliases: ["massar", "moutamadris", "bac"] },
  { id: "minhaty", name: "Minhaty.ma", nameAr: "منحتي", category: "education", url: "https://www.minhaty.ma", purpose: "University scholarship applications for Moroccan students.", aliases: ["minhaty", "bourse"] },
  { id: "badr", name: "BADR Douane / Diwanati", nameAr: "الجمارك / ديوانتي", category: "business", url: "https://www.douane.gov.ma", purpose: "Customs declaration, HS tariff lookup & import/export tracking.", aliases: ["douane", "badr", "diwanati", "customs"] },
  { id: "damancom", name: "Damancom / MaCNSS", nameAr: "ضمانكم", category: "business", url: "https://www.damancom.ma", purpose: "CNSS employer payroll declarations and social contribution payments.", aliases: ["damancom", "macnss"] },
  { id: "tgr-ma", name: "TGR.gov.ma", nameAr: "الخزينة العامة للمملكة", category: "tax", url: "https://www.tgr.gov.ma", purpose: "General Treasury payments, tax receipts & public payroll.", aliases: ["tgr", "tresorerie"] },
  { id: "oncf-v", name: "ONCF Voyages", nameAr: "قطارات المغرب", category: "travel", url: "https://www.oncf-voyages.ma", purpose: "Train tickets, schedules & Al Boraq high-speed bookings.", aliases: ["oncf voyages", "train ticket", "boraq"] },
  { id: "jawaz", name: "Jawaz ADM", nameAr: "جواز للطرق السيارة", category: "travel", url: "https://www.jawaz.ma", purpose: "Highway electronic toll pass top-up and traffic alerts.", aliases: ["jawaz", "toll", "peage"] },
  { id: "evisa", name: "Accès Maroc (e-Visa)", nameAr: "التأشيرة الإلكترونية", category: "travel", url: "https://www.acces-maroc.ma", purpose: "Official Ministry of Foreign Affairs e-Visa & electronic travel authorization.", aliases: ["evisa", "acces maroc", "visa"] },
];

export const MOROCCO_HOSPITALS: readonly MoroccanHospitalEntry[] = [
  { id: "chu-casa", nameFr: "CHU Ibn Rochd", nameAr: "المركز الاستشفائي الجامعي ابن رشد", city: "Casablanca", regionCode: "06", kind: "chu" },
  { id: "chu-rabat", nameFr: "CHU Ibn Sina", nameAr: "المركز الاستشفائي الجامعي ابن سينا", city: "Rabat", regionCode: "04", kind: "chu" },
  { id: "chu-marrakech", nameFr: "CHU Mohammed VI Marrakech", nameAr: "المركز الاستشفائي الجامعي محمد السادس مراكش", city: "Marrakech", regionCode: "07", kind: "chu" },
  { id: "chu-fes", nameFr: "CHU Hassan II Fès", nameAr: "المركز الاستشفائي الجامعي الحسن الثاني فاس", city: "Fès", regionCode: "03", kind: "chu" },
  { id: "chu-oujda", nameFr: "CHU Mohammed VI Oujda", nameAr: "المركز الاستشفائي الجامعي محمد السادس وجدة", city: "Oujda", regionCode: "02", kind: "chu" },
  { id: "chu-tanger", nameFr: "CHU Mohammed VI Tanger", nameAr: "المركز الاستشفائي الجامعي محمد السادس طنجة", city: "Tanger", regionCode: "01", kind: "chu" },
  { id: "chu-agadir", nameFr: "CHU Souss-Massa Agadir", nameAr: "المركز الاستشفائي الجامعي سوس ماسة", city: "Agadir", regionCode: "09", kind: "chu" },
  { id: "cheikh-zaid", nameFr: "Hôpital Universitaire International Cheikh Zaid", nameAr: "مستشفى الشيخ زايد", city: "Rabat", regionCode: "04", kind: "specialty" },
  { id: "cheikh-khalifa", nameFr: "Hôpital Universitaire International Cheikh Khalifa", nameAr: "مستشفى الشيخ خليفة", city: "Casablanca", regionCode: "06", kind: "specialty" },
  { id: "hmimv", nameFr: "Hôpital Militaire d'Instruction Mohammed V", nameAr: "المستشفى العسكري الدراسي محمد الخامس", city: "Rabat", regionCode: "04", kind: "specialty" },
];

export const INTERNATIONAL_DIAL_CODES: readonly InternationalDialCodeEntry[] = [
  { cc: "33", country: "France", countryAr: "فرنسا", tzDiffHoursFromMa: 0, note: "Largest Moroccan diaspora (MRE) & trade corridor (UTC+1/+2)." },
  { cc: "34", country: "Spain", countryAr: "إسبانيا", tzDiffHoursFromMa: 0, note: "Top trade partner & ferry corridor (Algeciras / Tarifa / Tanger Med)." },
  { cc: "39", country: "Italy", countryAr: "إيطاليا", tzDiffHoursFromMa: 0, note: "Major MRE community & Mediterranean shipping corridor." },
  { cc: "32", country: "Belgium", countryAr: "بلجيكا", tzDiffHoursFromMa: 0, note: "Major MRE community (Brussels / Antwerp / Liège)." },
  { cc: "31", country: "Netherlands", countryAr: "هولندا", tzDiffHoursFromMa: 0, note: "Large MRE community & Rotterdam port trade." },
  { cc: "49", country: "Germany", countryAr: "ألمانيا", tzDiffHoursFromMa: 0, note: "Major industrial & engineering partner." },
  { cc: "44", country: "United Kingdom", countryAr: "المملكة المتحدة", tzDiffHoursFromMa: -1, note: "Strong trade, tourism & Tangier–UK corridor." },
  { cc: "41", country: "Switzerland", countryAr: "سويسرا", tzDiffHoursFromMa: 0, note: "International finance & diplomatic hub." },
  { cc: "351", country: "Portugal", countryAr: "البرتغال", tzDiffHoursFromMa: -1, note: "Iberian neighbor & renewable-energy partner." },
  { cc: "1", country: "United States / Canada", countryAr: "الولايات المتحدة / كندا", tzDiffHoursFromMa: -6, note: "North America (Eastern approx -6h from Morocco)." },
  { cc: "971", country: "United Arab Emirates", countryAr: "الإمارات العربية المتحدة", tzDiffHoursFromMa: 3, note: "Gulf business, investment & aviation hub (DXB/AUH)." },
  { cc: "966", country: "Saudi Arabia", countryAr: "المملكة العربية السعودية", tzDiffHoursFromMa: 2, note: "Gulf corridor & Hajj/Umrah travel." },
  { cc: "974", country: "Qatar", countryAr: "قطر", tzDiffHoursFromMa: 2, note: "Gulf hub (Doha)." },
  { cc: "965", country: "Kuwait", countryAr: "الكويت", tzDiffHoursFromMa: 2, note: "Gulf trade corridor." },
  { cc: "90", country: "Türkiye", countryAr: "تركيا", tzDiffHoursFromMa: 2, note: "Major textile & e-commerce sourcing corridor." },
  { cc: "86", country: "China", countryAr: "الصين", tzDiffHoursFromMa: 7, note: "Major electronics & manufacturing supplier corridor." },
  { cc: "20", country: "Egypt", countryAr: "مصر", tzDiffHoursFromMa: 1, note: "North Africa / MENA corridor." },
  { cc: "216", country: "Tunisia", countryAr: "تونس", tzDiffHoursFromMa: 0, note: "Maghreb neighbor." },
  { cc: "213", country: "Algeria", countryAr: "الجزائر", tzDiffHoursFromMa: 0, note: "Maghreb neighbor." },
  { cc: "221", country: "Senegal", countryAr: "السنغال", tzDiffHoursFromMa: -1, note: "Key West Africa banking & trade partner." },
  { cc: "225", country: "Côte d'Ivoire", countryAr: "ساحل العاج", tzDiffHoursFromMa: -1, note: "Key West Africa investment corridor." },
  { cc: "222", country: "Mauritania", countryAr: "موريتانيا", tzDiffHoursFromMa: -1, note: "Southern overland corridor via Guerguerat." },
  { cc: "234", country: "Nigeria", countryAr: "نيجيريا", tzDiffHoursFromMa: 0, note: "West Africa economic corridor." },
];

export function findEServices(query: string): MoroccanEServiceEntry[] {
  const raw = query.trim();
  const q = raw.toLowerCase();
  if (!q) return [];
  return MOROCCO_E_SERVICES.filter(
    (s) =>
      s.id === q ||
      s.name.toLowerCase().includes(q) ||
      s.nameAr.includes(raw) ||
      s.purpose.toLowerCase().includes(q) ||
      s.aliases.some((a) => a.toLowerCase().includes(q))
  );
}

export function findHospitals(query: string): MoroccanHospitalEntry[] {
  const raw = query.trim();
  const q = raw.toLowerCase();
  if (!q) return [];
  return MOROCCO_HOSPITALS.filter(
    (h) =>
      h.id === q ||
      h.nameFr.toLowerCase().includes(q) ||
      h.nameAr.includes(raw) ||
      h.city.toLowerCase().includes(q)
  );
}

export function lookupInternationalDialCode(rawPhone: string): {
  readonly entry: InternationalDialCodeEntry;
  readonly normalizedE164: string;
} | null {
  const trimmed = rawPhone.trim();
  if (!trimmed.startsWith("+") && !trimmed.startsWith("00")) return null;
  const digits = trimmed.replace(/\D/g, "").replace(/^00/, "");
  if (digits.startsWith("212") || digits.length < 7) return null;
  const sorted = [...INTERNATIONAL_DIAL_CODES].sort((a, b) => b.cc.length - a.cc.length);
  const hit = sorted.find((e) => digits.startsWith(e.cc));
  if (!hit) return null;
  return { entry: hit, normalizedE164: `+${digits}` };
}
