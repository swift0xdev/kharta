/**
 * Annual Moroccan Tax & Social Filing Compliance Calendar (DGI, CNSS/DAMANCOM, Simpl).
 * Shifts statutory deadlines falling on Saturday/Sunday forward to the next Monday.
 */

export type ComplianceAuthority = "DGI" | "CNSS" | "Commune" | "OMPIC/RC";
export type ComplianceFrequency = "monthly" | "quarterly" | "annual";

export interface ComplianceDeadline {
  readonly id: string;
  readonly month: number; // 1..12
  readonly day: number;
  readonly effectiveDateIso: string;
  readonly shiftedFromWeekend: boolean;
  readonly authority: ComplianceAuthority;
  readonly title: string;
  readonly titleAr: string;
  readonly appliesTo: readonly ("SARL/SA" | "AE" | "Employer" | "Individual")[];
  readonly frequency: ComplianceFrequency;
  readonly penaltyHint: string;
}

function shiftWeekendToMonday(year: number, month: number, day: number): { readonly iso: string; readonly shifted: boolean } {
  const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const safeDay = Math.min(day, maxDay);
  const dt = new Date(Date.UTC(year, month - 1, safeDay));
  const dow = dt.getUTCDay();
  let shifted = false;
  if (dow === 6) {
    dt.setUTCDate(dt.getUTCDate() + 2);
    shifted = true;
  } else if (dow === 0) {
    dt.setUTCDate(dt.getUTCDate() + 1);
    shifted = true;
  }
  return { iso: dt.toISOString().slice(0, 10), shifted };
}

/**
 * Build the complete annual Moroccan fiscal & social compliance calendar for a given year.
 */
export function buildComplianceCalendar(
  year: number,
  options: { readonly profile?: "SARL/SA" | "AE" | "Employer" | "Individual" } = {}
): readonly ComplianceDeadline[] {
  const items: ComplianceDeadline[] = [];
  const push = (
    id: string,
    month: number,
    day: number,
    authority: ComplianceAuthority,
    title: string,
    titleAr: string,
    appliesTo: ComplianceDeadline["appliesTo"],
    frequency: ComplianceFrequency,
    penaltyHint: string
  ): void => {
    if (options.profile && !appliesTo.includes(options.profile)) return;
    const { iso, shifted } = shiftWeekendToMonday(year, month, day);
    items.push({
      id,
      month,
      day,
      effectiveDateIso: iso,
      shiftedFromWeekend: shifted,
      authority,
      title,
      titleAr,
      appliesTo,
      frequency,
      penaltyHint,
    });
  };

  for (let m = 1; m <= 12; m++) {
    const mm = String(m).padStart(2, "0");
    push(
      `cnss-damancom-${mm}`,
      m,
      10,
      "CNSS",
      "DAMANCOM monthly social declaration & payment",
      "تصريح وأداء الضمان الاجتماعي الشهري",
      ["Employer", "SARL/SA"],
      "monthly",
      "3% first month late surcharge + 1% per subsequent month."
    );
    push(
      `ir-salary-${mm}`,
      m,
      30,
      "DGI",
      "IR source withholding remittance (previous month payroll)",
      "تحويل الضريبة على الدخل المقتطعة من المنبع",
      ["Employer", "SARL/SA"],
      "monthly",
      "10% surcharge + late interest under CGI Art. 208."
    );
    push(
      `tva-monthly-${mm}`,
      m,
      20,
      "DGI",
      "Monthly TVA declaration (Simpl-TVA, CA ≥ 1M MAD)",
      "التصريح الشهري بالضريبة على القيمة المضافة",
      ["SARL/SA"],
      "monthly",
      "5% to 20% surcharge depending on delay."
    );
  }

  // Quarterly Auto-Entrepreneur & IS Acomptes & Quarterly TVA
  const qMonths: readonly [number, string][] = [
    [1, "Q4 prev"],
    [4, "Q1"],
    [7, "Q2"],
    [10, "Q3"],
  ];
  for (const [m, label] of qMonths) {
    push(
      `ae-${m}`,
      m,
      30,
      "DGI",
      `Auto-Entrepreneur revenue declaration (${label})`,
      "تصريح المقاول الذاتي الفصلي",
      ["AE"],
      "quarterly",
      "Minimum filing penalty even with 0 MAD turnover."
    );
    push(
      `tva-q-${m}`,
      m,
      20,
      "DGI",
      `Quarterly TVA declaration (${label}, CA < 1M MAD)`,
      "التصريح الفصلي بالضريبة على القيمة المضافة",
      ["SARL/SA"],
      "quarterly",
      "Late filing surcharge on payable VAT."
    );
  }

  const isAcomptes: readonly [number, string][] = [
    [3, "Acompte 1 (25%)"],
    [6, "Acompte 2 (25%)"],
    [9, "Acompte 3 (25%)"],
    [12, "Acompte 4 (25%)"],
  ];
  for (const [m, label] of isAcomptes) {
    push(
      `is-acompte-${m}`,
      m,
      31,
      "DGI",
      `Corporate IS ${label}`,
      "الدفعة المقدمة للضريبة على الشركات",
      ["SARL/SA"],
      "quarterly",
      "10% surcharge + 5% first month + 0.5% subsequent months."
    );
  }

  // Annual statutory milestones
  push(
    "tp-annual-decl",
    1,
    31,
    "DGI",
    "Taxe Professionnelle annual asset change declaration",
    "تصريح الرسم المهني السنوي",
    ["SARL/SA"],
    "annual",
    "15% surcharge if taxable elements omitted."
  );
  push(
    "ir-9421-annual",
    2,
    28,
    "DGI",
    "Annual payroll reconciliation (État 9421 / Simpl-IR)",
    "التصريح السنوي بالأجور",
    ["Employer", "SARL/SA"],
    "annual",
    "Fine per omitted or late employee record."
  );
  push(
    "is-annual-liasse",
    3,
    31,
    "DGI",
    "Annual Corporate Tax Return (Liasse fiscale Simpl-IS)",
    "الإقرار السنوي للنتيجة الجبائية",
    ["SARL/SA"],
    "annual",
    "Mandatory even for zero-profit or loss years."
  );
  push(
    "ir-global-annual",
    3,
    1,
    "DGI",
    "Annual individual global income & rental IR filing",
    "التصريح السنوي بمجموع الدخل والدخول العقارية",
    ["Individual"],
    "annual",
    "Applies to rental income & multi-source earners."
  );
  push(
    "th-tsc-annual",
    5,
    31,
    "Commune",
    "Taxe d'Habitation / TSC payment window",
    "أداء رسم السكن ورسم الخدمات الجماعية",
    ["Individual", "SARL/SA"],
    "annual",
    "Automatic assessment roll issued by DGI/TGR."
  );
  push(
    "rc-deposit-accounts",
    7,
    31,
    "OMPIC/RC",
    "Deposit of annual financial statements at Tribunal de Commerce",
    "إيداع القوائم التركيبية لدى المحكمة التجارية",
    ["SARL/SA"],
    "annual",
    "Required after AGM approval within 30 days."
  );

  return items.sort((a, b) => a.effectiveDateIso.localeCompare(b.effectiveDateIso));
}
