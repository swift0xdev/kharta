/**
 * Actionable Moroccan business formation, compliance, tax calendar,
 * and e-commerce operational checklists for offline lookup.
 */

export interface ChecklistItem {
  readonly id: string;
  readonly title: string;
  readonly category: "company" | "tax" | "privacy" | "ecommerce" | "import";
  readonly steps: readonly string[];
  readonly officialPortal: string;
}

export interface MoroccanTaxDeadline {
  readonly month: number; // 1..12 or 0 = monthly
  readonly dayLabel: string;
  readonly tax: string;
  readonly scope: string;
  readonly note: string;
}

export const MOROCCO_BUSINESS_CHECKLISTS: readonly ChecklistItem[] = [
  {
    id: "create-sarl",
    title: "Create a SARL / SARL AU in Morocco",
    category: "company",
    officialPortal: "https://www.directinfo.ma",
    steps: [
      "Reserve company name at OMPIC (Certificat Négatif, valid 90 days).",
      "Secure registered office (bail commercial or domiciliation contract).",
      "Draft & sign Statuts (company bylaws) and bank blocking certificate if capital > 100,000 DH.",
      "Register with DGI for Taxe Professionnelle (TP) & Identifiant Fiscal (IF).",
      "File RC incorporation at Tribunal de Commerce / CRI to obtain RC + ICE + Modèle J.",
      "Publish incorporation notice in JAL & Bulletin Officiel (BO).",
      "Affiliate company & employees with CNSS / Damancom and open business bank account.",
    ],
  },
  {
    id: "auto-entrepreneur",
    title: "Register as Auto-Entrepreneur (RNEE)",
    category: "company",
    officialPortal: "https://ae.gov.ma",
    steps: [
      "Create profile on ae.gov.ma with CNIE and Moroccan address.",
      "Select activity category (Commerce/Industry 500k DH cap vs Services 200k DH cap).",
      "Deposit printed dossier at a partner bank agency (Barid Bank, Attijari, BP, etc.).",
      "Receive Auto-Entrepreneur card with ICE & TP number.",
      "Declare quarterly turnover on ae.gov.ma (0.5% trade / 1% services) and maintain AMO status.",
    ],
  },
  {
    id: "cndp-loi-0908",
    title: "CNDP Loi 09-08 Personal Data Compliance",
    category: "privacy",
    officialPortal: "https://www.cndp.ma",
    steps: [
      "Inventory all personal data processed (CIN, phones, emails, RIB, GPS, CCTV).",
      "Obtain clear prior consent and display privacy notice in FR/AR.",
      "Determine declaration vs prior authorization form (F111/F112/etc.) on cndp.ma.",
      "For cross-border cloud/AI transfers, request authorization or apply local PII redaction first.",
      "Implement access controls, encryption, and retention limits; support deletion/access rights.",
    ],
  },
  {
    id: "cod-ecommerce",
    title: "Launch Compliant Moroccan COD E-Commerce",
    category: "ecommerce",
    officialPortal: "https://www.tax.gov.ma",
    steps: [
      "Register legal entity (AE / SARL AU / SAS) so ICE appears on customer invoices.",
      "Validate customer phone prefixes (+212 06/07) and Darija/Arabic addresses before dispatch.",
      "Model net margin including Confirmation %, Delivery %, CPL ads, shipping & RTS return fees.",
      "Track Moroccan shipping Zones 1–4 and volumetric weight (`L×W×H / 5000`).",
      "Schedule COD payouts excluding Moroccan weekends & holidays (incl. Yennayer & Eid estimates).",
    ],
  },
  {
    id: "import-badr",
    title: "Import & Customs Clearance (ADII BADR)",
    category: "import",
    officialPortal: "https://www.douane.gov.ma",
    steps: [
      "Confirm 10-digit HS tariff code & applicable import duty + 20% import TVA.",
      "Check agency controls (ANRT for Wi-Fi/4G/5G devices, ONSSA for food, IMANOR/NM standards).",
      "Prepare Commercial Invoice, Packing List, Bill of Lading/AWB & Certificate of Origin (EUR.1 if EU/TR).",
      "Appoint licensed customs broker (transitaire) to submit DUM on BADR.",
      "Settle duties via PortNet / bank transfer and retain FX domiciliation (Office des Changes).",
    ],
  },
];

export const MOROCCO_TAX_CALENDAR: readonly MoroccanTaxDeadline[] = [
  { month: 0, dayLabel: "20th (or end of month if tele-declared)", tax: "TVA (Monthly)", scope: "Turnover >= 1,000,000 DH HT", note: "Electronic filing via DGI Simpl-TVA." },
  { month: 0, dayLabel: "End of month", tax: "IR Salarial & CNSS", scope: "All employers", note: "Withholding tax + Damancom social contributions." },
  { month: 1, dayLabel: "31 January", tax: "TSAVA (Vignette Auto)", scope: "Vehicle owners", note: "Annual motor vehicle tax paid via bank/DGI/TGR." },
  { month: 2, dayLabel: "End of February", tax: "État 9421 (Salaries)", scope: "Employers", note: "Annual summary of wages & IR withheld." },
  { month: 3, dayLabel: "31 March", tax: "Liasse Fiscale & IS Solde", scope: "Calendar-year companies (IS)", note: "Annual balance sheet, IS final settlement + 1st provisional installment (25%)." },
  { month: 4, dayLabel: "30 April", tax: "TVA (Q1 Quarterly)", scope: "Turnover < 1,000,000 DH HT", note: "Quarterly VAT declaration via Simpl-TVA." },
  { month: 6, dayLabel: "30 June", tax: "IS 2nd Installment", scope: "IS companies", note: "25% provisional corporate tax installment." },
  { month: 7, dayLabel: "31 July", tax: "TVA (Q2 Quarterly)", scope: "Turnover < 1,000,000 DH HT", note: "Quarterly VAT declaration via Simpl-TVA." },
  { month: 9, dayLabel: "30 September", tax: "IS 3rd Installment", scope: "IS companies", note: "25% provisional corporate tax installment." },
  { month: 10, dayLabel: "31 October", tax: "TVA (Q3 Quarterly)", scope: "Turnover < 1,000,000 DH HT", note: "Quarterly VAT declaration via Simpl-TVA." },
  { month: 12, dayLabel: "31 December", tax: "IS 4th Installment", scope: "IS companies", note: "Final 25% provisional corporate tax installment." },
];

export function findChecklists(query: string): ChecklistItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return MOROCCO_BUSINESS_CHECKLISTS.filter(
    (c) =>
      c.id.includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.category.includes(q) ||
      c.steps.some((s) => s.toLowerCase().includes(q))
  );
}
