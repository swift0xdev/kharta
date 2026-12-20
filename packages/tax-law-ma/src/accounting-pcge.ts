/**
 * Moroccan Plan Comptable Général des Entreprises (PCGE — Loi 9-88) Reference Engine.
 * Essential core accounts across Classes 1–8 plus automated journal entry balance checker
 * and Bilan / CPC structural summary builder.
 */
import { roundMad } from "./rule-packs.js";

export type PcgeClassNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface PcgeAccount {
  readonly code: string;
  readonly classNum: PcgeClassNumber;
  readonly labelFr: string;
  readonly labelAr: string;
  readonly statement: "Bilan - Passif" | "Bilan - Actif" | "CPC - Charges" | "CPC - Produits" | "Résultat";
  readonly normalSide: "debit" | "credit";
}

export const MOROCCO_PCGE_ACCOUNTS: readonly PcgeAccount[] = [
  // Class 1 — Financement Permanent
  { code: "1111", classNum: 1, labelFr: "Capital social", labelAr: "رأس المال الاجتماعي", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "1121", classNum: 1, labelFr: "Primes d'émission", labelAr: "علاوات الإصدار", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "1140", classNum: 1, labelFr: "Réserve légale", labelAr: "الاحتياطي القانوني", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "1152", classNum: 1, labelFr: "Réserves facultatives", labelAr: "الاحتياطيات الاختيارية", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "1161", classNum: 1, labelFr: "Report à nouveau (solde créditeur)", labelAr: "ترحيل من جديد دائن", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "1181", classNum: 1, labelFr: "Résultats nets en instance d'affectation", labelAr: "النتائج الصافية قيد التخصيص", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "1191", classNum: 1, labelFr: "Résultat net de l'exercice (solde créditeur)", labelAr: "النتيجة الصافية للدورة (ربح)", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "1199", classNum: 1, labelFr: "Résultat net de l'exercice (solde débiteur)", labelAr: "النتيجة الصافية للدورة (خسارة)", statement: "Bilan - Passif", normalSide: "debit" },
  { code: "1481", classNum: 1, labelFr: "Emprunts auprès des établissements de crédit", labelAr: "قروض لدى مؤسسات الائتمان", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "1511", classNum: 1, labelFr: "Provisions pour litiges", labelAr: "مخصصات للمنازعات", statement: "Bilan - Passif", normalSide: "credit" },

  // Class 2 — Actif Immobilisé
  { code: "2111", classNum: 2, labelFr: "Frais de constitution", labelAr: "مصاريف التأسيس", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "2220", classNum: 2, labelFr: "Brevets, marques, droits et valeurs similaires", labelAr: "براءات الاختراع والعلامات", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "2230", classNum: 2, labelFr: "Fonds commercial", labelAr: "الأصل التجاري", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "2311", classNum: 2, labelFr: "Terrains nus", labelAr: "أراض عارية", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "2321", classNum: 2, labelFr: "Bâtiments", labelAr: "بنايات", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "2332", classNum: 2, labelFr: "Matériel et outillage", labelAr: "المعدات والأدوات", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "2340", classNum: 2, labelFr: "Matériel de transport", labelAr: "معدات النقل", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "2351", classNum: 2, labelFr: "Mobilier de bureau", labelAr: "أثاث المكتب", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "2355", classNum: 2, labelFr: "Matériel informatique", labelAr: "معدات معلوماتية", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "2486", classNum: 2, labelFr: "Dépôts et cautionnements versés", labelAr: "الودائع والضمانات المدفوعة", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "2835", classNum: 2, labelFr: "Amortissements du mobilier, matériel de bureau", labelAr: "اهتلاك أثاث ومعدات المكتب", statement: "Bilan - Actif", normalSide: "credit" },

  // Class 3 — Actif Circulant (hors trésorerie)
  { code: "3111", classNum: 3, labelFr: "Marchandises (groupe A)", labelAr: "بضائع", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "3121", classNum: 3, labelFr: "Matières premières", labelAr: "مواد أولية", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "3151", classNum: 3, labelFr: "Produits finis", labelAr: "منتجات تامة الصنع", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "3411", classNum: 3, labelFr: "Fournisseurs - avances et acomptes versés", labelAr: "الموردون تسبيقات مدفوعة", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "3421", classNum: 3, labelFr: "Clients", labelAr: "الزبناء", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "3425", classNum: 3, labelFr: "Clients - effets à recevoir", labelAr: "الزبناء أوراق للقبض", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "3453", classNum: 3, labelFr: "Acomptes sur impôts sur les résultats", labelAr: "تسبيقات على الضريبة على النتائج", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "3455", classNum: 3, labelFr: "État - TVA récupérable", labelAr: "الدولة - الضريبة على القيمة المضافة القابلة للاسترجاع", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "3456", classNum: 3, labelFr: "État - crédit de TVA", labelAr: "الدولة - دائن الضريبة على القيمة المضافة", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "3491", classNum: 3, labelFr: "Charges constatées d'avance", labelAr: "تكاليف مسجلة مسبقا", statement: "Bilan - Actif", normalSide: "debit" },

  // Class 4 — Passif Circulant (hors trésorerie)
  { code: "4411", classNum: 4, labelFr: "Fournisseurs", labelAr: "الموردون", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "4415", classNum: 4, labelFr: "Fournisseurs - effets à payer", labelAr: "الموردون أوراق للأداء", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "4421", classNum: 4, labelFr: "Clients - avances et acomptes reçus", labelAr: "الزبناء تسبيقات مستلمة", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "4432", classNum: 4, labelFr: "Rémunérations dues au personnel", labelAr: "أجور مستحقة للمستخدمين", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "4441", classNum: 4, labelFr: "Caisse nationale de sécurité sociale (CNSS)", labelAr: "الصندوق الوطني للضمان الاجتماعي", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "4443", classNum: 4, labelFr: "Caisses de retraite (CIMR)", labelAr: "صناديق التقاعد", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "4452", classNum: 4, labelFr: "État impôts, taxes et assimilés (IR salarié)", labelAr: "الدولة ضرائب ورسوم (الضريبة على الدخل)", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "4455", classNum: 4, labelFr: "État - TVA facturée", labelAr: "الدولة - الضريبة على القيمة المضافة المفوترة", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "4456", classNum: 4, labelFr: "État - TVA due", labelAr: "الدولة - الضريبة على القيمة المضافة المستحقة", statement: "Bilan - Passif", normalSide: "credit" },
  { code: "4463", classNum: 4, labelFr: "Comptes courants des associés créditeurs", labelAr: "الحسابات الجارية للشركاء", statement: "Bilan - Passif", normalSide: "credit" },

  // Class 5 — Trésorerie
  { code: "5141", classNum: 5, labelFr: "Banques (solde débiteur)", labelAr: "البنوك (رصيد مدين)", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "5143", classNum: 5, labelFr: "Trésorerie Générale", labelAr: "الخزينة العامة", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "5161", classNum: 5, labelFr: "Caisses", labelAr: "الصندوق", statement: "Bilan - Actif", normalSide: "debit" },
  { code: "5541", classNum: 5, labelFr: "Banques (solde créditeur)", labelAr: "البنوك (رصيد دائن / سحب على المكشوف)", statement: "Bilan - Passif", normalSide: "credit" },

  // Class 6 — Comptes de Charges (CPC)
  { code: "6111", classNum: 6, labelFr: "Achats de marchandises", labelAr: "مشتريات بضائع", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6121", classNum: 6, labelFr: "Achats de matières premières", labelAr: "مشتريات مواد أولية", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6125", classNum: 6, labelFr: "Achats non stockés de matières et fournitures", labelAr: "مشتريات غير مخزنة", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6131", classNum: 6, labelFr: "Locations et charges locatives", labelAr: "أكرية وتكاليف إيجارية", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6133", classNum: 6, labelFr: "Entretien et réparations", labelAr: "صيانة وإصلاحات", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6134", classNum: 6, labelFr: "Primes d'assurances", labelAr: "أقساط التأمين", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6136", classNum: 6, labelFr: "Rémunérations d'intermédiaires et honoraires", labelAr: "أتعاب ومكافآت الوسطاء", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6142", classNum: 6, labelFr: "Transports", labelAr: "نقل", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6144", classNum: 6, labelFr: "Publicité, publications et relations publiques", labelAr: "إشهار وعلاقات عامة", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6145", classNum: 6, labelFr: "Frais postaux et frais de télécommunications", labelAr: "مصاريف البريد والاتصالات", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6147", classNum: 6, labelFr: "Services bancaires", labelAr: "خدمات بنكية", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6161", classNum: 6, labelFr: "Impôts et taxes directs (TP/TSC)", labelAr: "ضرائب ورسوم مباشرة", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6171", classNum: 6, labelFr: "Rémunération du personnel", labelAr: "أجور المستخدمين", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6174", classNum: 6, labelFr: "Charges sociales", labelAr: "تكاليف اجتماعية", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6193", classNum: 6, labelFr: "DEA des immobilisations corporelles", labelAr: "مخصصات اهتلاك التثبيتات المادية", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6311", classNum: 6, labelFr: "Intérêts des emprunts et dettes", labelAr: "فوائد القروض والديون", statement: "CPC - Charges", normalSide: "debit" },
  { code: "6701", classNum: 6, labelFr: "Impôts sur les bénéfices (IS)", labelAr: "ضريبة على النتائج (IS)", statement: "CPC - Charges", normalSide: "debit" },

  // Class 7 — Comptes de Produits (CPC)
  { code: "7111", classNum: 7, labelFr: "Ventes de marchandises au Maroc", labelAr: "مبيعات بضائع بالمغرب", statement: "CPC - Produits", normalSide: "credit" },
  { code: "7113", classNum: 7, labelFr: "Ventes de marchandises à l'étranger", labelAr: "مبيعات بضائع بالخارج (تصدير)", statement: "CPC - Produits", normalSide: "credit" },
  { code: "7121", classNum: 7, labelFr: "Ventes de biens produits au Maroc", labelAr: "مبيعات منتجات بالمغرب", statement: "CPC - Produits", normalSide: "credit" },
  { code: "7124", classNum: 7, labelFr: "Ventes de services produits au Maroc", labelAr: "مبيعات خدمات بالمغرب", statement: "CPC - Produits", normalSide: "credit" },
  { code: "7125", classNum: 7, labelFr: "Ventes de services produits à l'étranger", labelAr: "تصدير خدمات", statement: "CPC - Produits", normalSide: "credit" },
  { code: "7381", classNum: 7, labelFr: "Intérêts et produits assimilés", labelAr: "فوائد ومنتجات مالية", statement: "CPC - Produits", normalSide: "credit" },
  { code: "7513", classNum: 7, labelFr: "Produits des cessions d'immobilisations corporelles", labelAr: "عائدات تفويت تثبيتات مادية", statement: "CPC - Produits", normalSide: "credit" },

  // Class 8 — Comptes de Résultats
  { code: "8100", classNum: 8, labelFr: "Résultat d'exploitation", labelAr: "نتيجة الاستغلال", statement: "Résultat", normalSide: "credit" },
  { code: "8300", classNum: 8, labelFr: "Résultat financier", labelAr: "النتيجة المالية", statement: "Résultat", normalSide: "credit" },
  { code: "8400", classNum: 8, labelFr: "Résultat courant", labelAr: "النتيجة الجارية", statement: "Résultat", normalSide: "credit" },
  { code: "8600", classNum: 8, labelFr: "Résultat avant impôts", labelAr: "النتيجة قبل الضريبة", statement: "Résultat", normalSide: "credit" },
  { code: "8800", classNum: 8, labelFr: "Résultat net de l'exercice", labelAr: "النتيجة الصافية للدورة", statement: "Résultat", normalSide: "credit" },
];

export function findPcgeAccount(query: string, classFilter?: PcgeClassNumber): readonly PcgeAccount[] {
  const q = query.trim().toLowerCase();
  return MOROCCO_PCGE_ACCOUNTS.filter((a) => {
    if (classFilter && a.classNum !== classFilter) return false;
    if (!q) return true;
    return a.code.startsWith(q) || a.labelFr.toLowerCase().includes(q) || a.labelAr.includes(q);
  });
}

export interface JournalLine {
  readonly accountCode: string;
  readonly debitMad: number;
  readonly creditMad: number;
  readonly label?: string;
}

export interface TrialBalanceReport {
  readonly balanced: boolean;
  readonly totalDebitMad: number;
  readonly totalCreditMad: number;
  readonly imbalanceMad: number;
  readonly unknownCodes: readonly string[];
  readonly totalRevenueMad: number;
  readonly totalExpensesMad: number;
  readonly netResultMad: number;
}

/**
 * Validate a Moroccan double-entry PCGE journal / trial balance for strict Debit = Credit equilibrium.
 */
export function validatePcgeJournal(lines: readonly JournalLine[]): TrialBalanceReport {
  const known = new Set(MOROCCO_PCGE_ACCOUNTS.map((a) => a.code));
  let debit = 0;
  let credit = 0;
  let revenues = 0;
  let expenses = 0;
  const unknown: string[] = [];

  for (const l of lines) {
    const d = Math.max(0, l.debitMad);
    const c = Math.max(0, l.creditMad);
    debit += d;
    credit += c;
    if (!known.has(l.accountCode) && !unknown.includes(l.accountCode)) {
      unknown.push(l.accountCode);
    }
    if (l.accountCode.startsWith("7")) revenues += c - d;
    if (l.accountCode.startsWith("6")) expenses += d - c;
  }

  const diff = roundMad(debit - credit);
  return {
    balanced: Math.abs(diff) <= 0.01,
    totalDebitMad: roundMad(debit),
    totalCreditMad: roundMad(credit),
    imbalanceMad: diff,
    unknownCodes: unknown,
    totalRevenueMad: roundMad(revenues),
    totalExpensesMad: roundMad(expenses),
    netResultMad: roundMad(revenues - expenses),
  };
}

/**
 * Generate a standard Moroccan B2B invoice double-entry posting (7124 + 4455 <-> 3421).
 */
export function buildSalesInvoiceJournal(amountHtMad: number, vatRatePct = 20): readonly JournalLine[] {
  const ht = roundMad(Math.max(0, amountHtMad));
  const vat = roundMad(ht * (vatRatePct / 100));
  const ttc = roundMad(ht + vat);
  return [
    { accountCode: "3421", debitMad: ttc, creditMad: 0, label: "Client TTC" },
    { accountCode: "7124", debitMad: 0, creditMad: ht, label: "Ventes services HT" },
    { accountCode: "4455", debitMad: 0, creditMad: vat, label: `TVA facturée ${vatRatePct}%` },
  ];
}
