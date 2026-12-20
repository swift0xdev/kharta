/**
 * Moroccan corporate legal forms (SARL, SA, SAS, Auto-Entrepreneur, etc.)
 * and regulatory/fiscal acronyms dictionary for instant founder/accountant search.
 */

export interface CorporateFormEntry {
  readonly code: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly law: string;
  readonly minCapital: string;
  readonly minPartners: string;
  readonly liability: string;
  readonly defaultTax: string;
  readonly auditCacRule: string;
  readonly summary: string;
}

export interface MoroccoAcronymEntry {
  readonly term: string;
  readonly fullFr: string;
  readonly fullAr: string;
  readonly category: "tax" | "legal" | "banking" | "telecom" | "trade" | "privacy" | "social";
  readonly explanation: string;
  readonly portalUrl?: string;
}

export const MOROCCO_CORPORATE_FORMS: readonly CorporateFormEntry[] = [
  {
    code: "SARL",
    nameFr: "Société à Responsabilité Limitée",
    nameAr: "شركة ذات مسؤولية محدودة",
    law: "Loi 5-96",
    minCapital: "No statutory minimum (1 DH free, blocked > 100,000 DH)",
    minPartners: "2 to 50 partners",
    liability: "Limited to contributions",
    defaultTax: "IS (Corporate Tax)",
    auditCacRule: "Mandatory CAC if annual turnover > 50M DH HT",
    summary: "Most common Moroccan SME and startup structure; flexible governance with one or more Gérants.",
  },
  {
    code: "SARL AU",
    nameFr: "Société à Responsabilité Limitée à Associé Unique",
    nameAr: "شركة ذات مسؤولية محدودة بشريك وحيد",
    law: "Loi 5-96",
    minCapital: "No statutory minimum (1 DH free, blocked > 100,000 DH)",
    minPartners: "1 sole partner",
    liability: "Limited to contributions",
    defaultTax: "IS (Corporate Tax)",
    auditCacRule: "Mandatory CAC if annual turnover > 50M DH HT",
    summary: "Ideal for solo founders, agencies, and e-commerce operators needing corporate liability protection.",
  },
  {
    code: "SA",
    nameFr: "Société Anonyme",
    nameAr: "شركة مساهمة",
    law: "Loi 17-95",
    minCapital: "300,000 DH (3,000,000 DH if publicly listed)",
    minPartners: "Min 5 shareholders",
    liability: "Limited to shares",
    defaultTax: "IS (Corporate Tax)",
    auditCacRule: "Mandatory Statutory Auditor (CAC) from day 1",
    summary: "Built for large enterprises, regulated institutions, venture rounds, and Casablanca Stock Exchange IPOs.",
  },
  {
    code: "SAS",
    nameFr: "Société par Actions Simplifiée",
    nameAr: "شركة مبسطة بالأسهم",
    law: "Loi 19-20 amending Loi 5-96",
    minCapital: "Free (defined in bylaws)",
    minPartners: "1 or more shareholders (SASU allowed)",
    liability: "Limited to contributions",
    defaultTax: "IS (Corporate Tax)",
    auditCacRule: "Mandatory CAC if revenue thresholds met",
    summary: "Modern flexible venture-friendly vehicle introduced by Loi 19-20 with custom shareholder governance.",
  },
  {
    code: "AE",
    nameFr: "Statut de l'Auto-Entrepreneur (RNEE)",
    nameAr: "نظام المقاول الذاتي",
    law: "Loi 114-13",
    minCapital: "None (individual sole status)",
    minPartners: "1 natural person",
    liability: "Personal (simplified)",
    defaultTax: "0.5% turnover (trade/industry) · 1% turnover (services)",
    auditCacRule: "No CAC; simplified bookkeeping & annual ceiling",
    summary: "Ultra-fast regime for freelancers & small merchants (revenue cap: 500k DH trade / 200k DH services).",
  },
  {
    code: "SNC",
    nameFr: "Société en Nom Collectif",
    nameAr: "شركة التضامن",
    law: "Loi 5-96",
    minCapital: "None",
    minPartners: "Min 2 partners",
    liability: "Unlimited and joint",
    defaultTax: "IR (option for IS)",
    auditCacRule: "Mandatory if turnover > 50M DH HT",
    summary: "Family or trusted-partner commercial vehicle where every partner bears merchant status.",
  },
  {
    code: "COOP",
    nameFr: "Coopérative",
    nameAr: "تعاونية",
    law: "Loi 112-12",
    minCapital: "1,000 DH minimum",
    minPartners: "Min 5 members",
    liability: "Limited to subscribed shares",
    defaultTax: "Specific cooperative exemptions under CGI thresholds",
    auditCacRule: "Mandatory if revenue exceeds statutory ceiling",
    summary: "Widely used in argan, olive oil, artisanal, agricultural, and women-led social enterprises.",
  },
  {
    code: "GIE",
    nameFr: "Groupement d'Intérêt Économique",
    nameAr: "مجموعة ذات نفع اقتصادي",
    law: "Loi 13-97",
    minCapital: "Optional (can form without capital)",
    minPartners: "Min 2 legal entities",
    liability: "Joint unless excluded by contract",
    defaultTax: "Transparent at member level",
    auditCacRule: "Per bylaws / activity",
    summary: "Allows separate Moroccan companies to pool logistics, export, IT, or procurement resources.",
  },
  {
    code: "SUCC",
    nameFr: "Succursale (Branch of Foreign Company)",
    nameAr: "فرع شركة أجنبية",
    law: "Code de Commerce",
    minCapital: "No separate Moroccan share capital",
    minPartners: "Owned by parent foreign company",
    liability: "Parent company liable",
    defaultTax: "IS on Moroccan-source profits",
    auditCacRule: "Branch accounting required in Morocco",
    summary: "Extension of a foreign entity operating commercially in Morocco without creating a separate subsidiary.",
  },
];

export const MOROCCO_ACRONYMS: readonly MoroccoAcronymEntry[] = [
  { term: "ICE", fullFr: "Identifiant Commun de l'Entreprise", fullAr: "التعريف الموحد للمقاولة", category: "tax", explanation: "Unique 15-digit Moroccan business ID (9-digit entity root + 4-digit branch + 2-digit Mod-97 key) mandatory on all invoices.", portalUrl: "https://www.directinfo.ma" },
  { term: "IF", fullFr: "Identifiant Fiscal", fullAr: "التعريف الضريبي", category: "tax", explanation: "Numeric tax registration number issued by the DGI upon company creation.", portalUrl: "https://www.tax.gov.ma" },
  { term: "RC", fullFr: "Registre du Commerce", fullAr: "السجل التجاري", category: "legal", explanation: "Commercial registration number assigned by the competent Tribunal de Commerce or TPI.", portalUrl: "https://www.directinfo.ma" },
  { term: "CNSS", fullFr: "Caisse Nationale de Sécurité Sociale", fullAr: "الصندوق الوطني للضمان الاجتماعي", category: "social", explanation: "Mandatory private-sector employer & employee social security affiliation (Damancom).", portalUrl: "https://www.cnss.ma" },
  { term: "TP", fullFr: "Taxe Professionnelle (Patente)", fullAr: "الرسم المهني", category: "tax", explanation: "Local business activity tax replacing the former Patente; newly created businesses receive a 5-year exemption.", portalUrl: "https://www.tax.gov.ma" },
  { term: "TVA", fullFr: "Taxe sur la Valeur Ajoutée", fullAr: "الضريبة على القيمة المضافة", category: "tax", explanation: "Moroccan Value Added Tax (standard rate 20%; reduced rates 14%, 10%, 7%, and 0% exempt).", portalUrl: "https://www.tax.gov.ma" },
  { term: "IS", fullFr: "Impôt sur les Sociétés", fullAr: "الضريبة على الشركات", category: "tax", explanation: "Moroccan Corporate Income Tax applicable to SARL, SA, SAS, and Moroccan branches.", portalUrl: "https://www.tax.gov.ma" },
  { term: "IR", fullFr: "Impôt sur le Revenu", fullAr: "الضريبة على الدخل", category: "tax", explanation: "Personal Income Tax covering salaries, sole traders, rental income, and capital gains.", portalUrl: "https://www.tax.gov.ma" },
  { term: "AMO", fullFr: "Assurance Maladie Obligatoire", fullAr: "التأمين الإجباري عن المرض", category: "social", explanation: "Mandatory health insurance administered through CNSS (private sector) and CNOPS (public sector)." },
  { term: "RIB", fullFr: "Relevé d'Identité Bancaire", fullAr: "بيان الهوية البنكية", category: "banking", explanation: "24-digit Moroccan bank account identifier: bank(3) + locality/branch(3) + account(16) + Mod-97 key(2).", portalUrl: "https://www.bkam.ma" },
  { term: "IBAN", fullFr: "International Bank Account Number", fullAr: "رقم الحساب البنكي الدولي", category: "banking", explanation: "28-character international form of a Moroccan RIB starting with `MA` followed by 2 ISO 7064 check digits." },
  { term: "SWIFT", fullFr: "Society for Worldwide Interbank Financial Telecommunication (BIC)", fullAr: "سويفت", category: "banking", explanation: "8 or 11-character cross-border bank routing identifier (e.g., BCMAMAMC for Attijariwafa Bank)." },
  { term: "MODEL J", fullFr: "Modèle J (Extrait du Registre du Commerce)", fullAr: "النموذج J", category: "legal", explanation: "Official certificate equivalent to French Kbis confirming legal existence, capital, RC, ICE, and managers.", portalUrl: "https://www.directinfo.ma" },
  { term: "BO", fullFr: "Bulletin Officiel", fullAr: "الجريدة الرسمية", category: "legal", explanation: "Official gazette of the Kingdom of Morocco publishing laws, decrees, and statutory corporate announcements." },
  { term: "JAL", fullFr: "Journal d'Annonces Légales", fullAr: "جريدة الإعلانات القانونية", category: "legal", explanation: "Authorized newspaper publishing company incorporations, capital changes, transfers, and dissolutions." },
  { term: "CNDP", fullFr: "Commission Nationale de contrôle de la protection des Données à caractère Personnel", fullAr: "اللجنة الوطنية لحماية المعطيات الشخصية", category: "privacy", explanation: "Independent authority enforcing Loi 09-08 on personal data protection (CIN, phones, biometrics, AI flows).", portalUrl: "https://www.cndp.ma" },
  { term: "LOI 09-08", fullFr: "Loi n° 09-08 (Protection des personnes physiques)", fullAr: "القانون 09-08", category: "privacy", explanation: "Morocco's core data privacy statute governing collection, consent, storage, and cross-border transfer of PII." },
  { term: "MNP", fullFr: "Mobile Number Portability (Portabilité des numéros)", fullAr: "تحويل رقم الهاتف", category: "telecom", explanation: "Allows Moroccan subscribers since 2007 to switch between IAM, Orange, and Inwi while keeping their 06/07 number.", portalUrl: "https://www.anrt.ma" },
  { term: "ADII", fullFr: "Administration des Douanes et Impôts Indirects", fullAr: "إدارة الجمارك والضرائب غير المباشرة", category: "trade", explanation: "Moroccan Customs authority operating BADR system, HS tariff schedules, and import/export clearance.", portalUrl: "https://www.douane.gov.ma" },
  { term: "OFFICE DES CHANGES", fullFr: "Office des Changes", fullAr: "مكتب الصرف", category: "trade", explanation: "Regulates foreign exchange, FX allowances (Dotation E-Commerce 15,000 DH/yr & Tourist), and international transfers.", portalUrl: "https://www.oc.gov.ma" },
  { term: "ONSSA", fullFr: "Office National de Sécurité Sanitaire des produits Alimentaires", fullAr: "المكتب الوطني للسلامة الصحية للمنتجات الغذائية", category: "trade", explanation: "Food safety, agriculture, veterinary, and cosmetic/food import compliance authority.", portalUrl: "https://www.onssa.gov.ma" },
  { term: "CIMR", fullFr: "Caisse Interprofessionnelle Marocaine de Retraite", fullAr: "الصندوق المهني المغربي للتقاعد", category: "social", explanation: "Optional private-sector supplementary pension scheme widely adopted by Moroccan employers." },
  { term: "CPU", fullFr: "Contribution Professionnelle Unique", fullAr: "المساهمة المهنية الموحدة", category: "tax", explanation: "Single unified tax replacing IR, TP, and TSC for small individual merchants with mandatory AMO coverage." },
  { term: "OMPIC", fullFr: "Office Marocain de la Propriété Industrielle et Commerciale", fullAr: "المكتب المغربي للملكية الصناعية والتجارية", category: "legal", explanation: "National registry for company names (Certificat Négatif), trademarks, patents, designs, and DirectInfo.", portalUrl: "https://www.ompic.ma" },
  { term: "CERTIFICAT NEGATIF", fullFr: "Certificat Négatif (OMPIC)", fullAr: "الشهادة السلبية", category: "legal", explanation: "Name-availability clearance required before registering a Moroccan company name or commercial brand.", portalUrl: "https://www.directinfo.ma" },
];

export function findCorporateForm(query: string): CorporateFormEntry[] {
  const raw = query.trim();
  const q = raw.toLowerCase();
  if (!q) return [];
  return MOROCCO_CORPORATE_FORMS.filter(
    (f) =>
      f.code.toLowerCase() === q ||
      f.code.toLowerCase().includes(q) ||
      f.nameFr.toLowerCase().includes(q) ||
      f.nameAr.includes(raw) ||
      f.law.toLowerCase().includes(q)
  );
}

export function findAcronym(query: string): MoroccoAcronymEntry[] {
  const raw = query.trim();
  const q = raw.toLowerCase();
  if (!q) return [];
  return MOROCCO_ACRONYMS.filter(
    (a) =>
      a.term.toLowerCase() === q ||
      a.term.toLowerCase().includes(q) ||
      a.fullFr.toLowerCase().includes(q) ||
      a.fullAr.includes(raw) ||
      a.explanation.toLowerCase().includes(q)
  );
}
