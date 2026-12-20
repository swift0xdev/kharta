import type { PayrollBreakdown } from "./payroll.js";
import { escapeHtml, roundMad } from "./rule-packs.js";

export interface BulletinPartyInfo {
  readonly companyName: string;
  readonly companyNameAr?: string;
  readonly companyIce?: string;
  readonly companyCnss?: string;
  readonly employeeName: string;
  readonly employeeRole: string;
  readonly employeeMatricule?: string;
  readonly periodLabel: string; // e.g. "2026-12"
  readonly paymentDate?: string;
  readonly accentHex?: string;
}

/** Render a print-exact BiDi Arabic/French Moroccan Bulletin de Paie HTML sheet. */
export function renderBulletinDePaieHtml(
  payroll: PayrollBreakdown,
  meta: BulletinPartyInfo
): string {
  const accent = meta.accentHex ?? "#006233";
  const fmt = (n: number) => `${n.toFixed(2)} MAD`;

  const row = (labelFr: string, labelAr: string, base: string, emp: string, er: string, bold = false) => `
    <tr${bold ? ' class="total-row"' : ""}>
      <td>${escapeHtml(labelFr)}</td>
      <td dir="rtl" class="ar-col">${escapeHtml(labelAr)}</td>
      <td class="num">${escapeHtml(base)}</td>
      <td class="num">${escapeHtml(emp)}</td>
      <td class="num">${escapeHtml(er)}</td>
    </tr>`;

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>Bulletin de Paie — ${escapeHtml(meta.employeeName)} (${escapeHtml(meta.periodLabel)})</title>
<style>
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: "Segoe UI", system-ui, "Noto Sans Arabic", Tahoma, sans-serif; color: #0f172a; background: #fff; font-size: 11.5px; line-height: 1.45; }
  .sheet { max-width: 820px; margin: 0 auto; padding: 20px; }
  .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid ${escapeHtml(accent)}; padding-bottom: 12px; margin-bottom: 14px; }
  .head h1 { font-size: 20px; font-weight: 800; color: ${escapeHtml(accent)}; letter-spacing: 0.03em; }
  .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 16px; }
  .box { border: 1px solid #cbd5e1; border-radius: 7px; padding: 10px 12px; background: #f8fafc; }
  .box h3 { font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; margin-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th { background: #0f172a; color: #fff; font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; padding: 7px 8px; text-align: left; }
  th.num, td.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  td { border-bottom: 1px solid #e2e8f0; padding: 6.5px 8px; }
  .ar-col { color: #334155; font-size: 11.5px; text-align: right; }
  .total-row td { background: #f1f5f9; font-weight: 700; border-top: 1.5px solid #94a3b8; }
  .net-banner { margin-top: 14px; display: flex; justify-content: space-between; align-items: center; background: ${escapeHtml(accent)}; color: #fff; padding: 12px 16px; border-radius: 8px; font-size: 15px; font-weight: 800; }
  .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 12px; }
  .kpi { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 10px; background: #f8fafc; }
  .kpi span { display: block; font-size: 9px; color: #64748b; text-transform: uppercase; }
  .kpi strong { font-size: 12.5px; font-family: ui-monospace, monospace; }
  .foot { margin-top: 16px; padding-top: 8px; border-top: 1px solid #cbd5e1; font-size: 9.5px; color: #475569; text-align: center; }
</style>
</head>
<body>
<div class="sheet">
  <header class="head">
    <div>
      <h1>BULLETIN DE PAIE · بيان الأجر</h1>
      <div style="font-weight:700;margin-top:3px">${escapeHtml(meta.companyName)}</div>
      ${meta.companyNameAr ? `<div dir="rtl" style="color:#334155">${escapeHtml(meta.companyNameAr)}</div>` : ""}
    </div>
    <div style="text-align:right;font-family:ui-monospace,monospace;font-size:11px">
      <div><strong>Période:</strong> ${escapeHtml(meta.periodLabel)}</div>
      <div><strong>CGI Pack:</strong> LF ${escapeHtml(payroll.year)}</div>
      ${meta.paymentDate ? `<div><strong>Date:</strong> ${escapeHtml(meta.paymentDate)}</div>` : ""}
    </div>
  </header>

  <section class="meta-grid">
    <div class="box">
      <h3>Employeur · المشغل</h3>
      <strong>${escapeHtml(meta.companyName)}</strong>
      ${meta.companyIce ? `<div>ICE: <code>${escapeHtml(meta.companyIce)}</code></div>` : ""}
      ${meta.companyCnss ? `<div>CNSS: <code>${escapeHtml(meta.companyCnss)}</code></div>` : ""}
    </div>
    <div class="box">
      <h3>Salarié · الأجير</h3>
      <strong>${escapeHtml(meta.employeeName)}</strong>
      <div>${escapeHtml(meta.employeeRole)}</div>
      ${meta.employeeMatricule ? `<div>Matricule: <code>${escapeHtml(meta.employeeMatricule)}</code></div>` : ""}
    </div>
  </section>

  <table>
    <thead>
      <tr>
        <th>Rubrique</th>
        <th style="text-align:right">البيان</th>
        <th class="num">Base</th>
        <th class="num">Part Salariale</th>
        <th class="num">Part Patronale</th>
      </tr>
    </thead>
    <tbody>
      ${row("Salaire Brut Global", "الأجر الإجمالي", fmt(payroll.grossMonthlyMad), "", "", true)}
      ${payroll.exemptAllowancesMonthlyMad > 0 ? row("Indemnités exonérées", "تعويضات معفاة", fmt(payroll.exemptAllowancesMonthlyMad), "", "") : ""}
      ${row("CNSS Prestations Sociales", "الضمان الاجتماعي", fmt(payroll.cnssBaseMonthlyMad), `-${fmt(payroll.cnssEmployeeMad)}`, fmt(payroll.employer.cnssSocialBenefitsMad))}
      ${row("CNSS Allocations Familiales", "التعويضات العائلية", fmt(payroll.taxableGrossMonthlyMad), "—", fmt(payroll.employer.cnssFamilyAllowanceMad))}
      ${row("IPE (Perte d'emploi)", "التعويض عن فقدان الشغل", fmt(payroll.cnssBaseMonthlyMad), `-${fmt(payroll.ipeEmployeeMad)}`, fmt(payroll.employer.cnssIpeMad))}
      ${row("AMO (Assurance Maladie)", "التأمين الإجباري عن المرض", fmt(payroll.taxableGrossMonthlyMad), `-${fmt(payroll.amoEmployeeMad)}`, fmt(payroll.employer.amoBaseMad + payroll.employer.amoSolidarityMad))}
      ${row("TFP (Formation Pro.)", "التكوين المهني", fmt(payroll.taxableGrossMonthlyMad), "—", fmt(payroll.employer.tfpMad))}
      ${payroll.cimrEmployeeMad > 0 || payroll.employer.cimrMad > 0 ? row("CIMR Retraite", "التقاعد التكميلي", fmt(payroll.taxableGrossMonthlyMad), `-${fmt(payroll.cimrEmployeeMad)}`, fmt(payroll.employer.cimrMad)) : ""}
      ${payroll.mutuelleEmployeeMad > 0 ? row("Mutuelle complémentaire", "التأمين التكميلي", "—", `-${fmt(payroll.mutuelleEmployeeMad)}`, "—") : ""}
      ${row(`IR Net (Tranche ${payroll.irBracketRatePct}%)`, "الضريبة على الدخل", fmt(payroll.netTaxableMonthlyMad), `-${fmt(payroll.irNetMonthlyMad)}`, "—")}
      ${row("Total Retenues / Charges", "مجموع الاقتطاعات", "", `-${fmt(payroll.totalEmployeeDeductionsMad)}`, fmt(payroll.employer.totalEmployerChargesMad), true)}
    </tbody>
  </table>

  <div class="net-banner">
    <span>NET À PAYER · الصافي للأداء</span>
    <span>${fmt(payroll.netMonthlyMad)}</span>
  </div>

  <div class="summary">
    <div class="kpi"><span>Net Imposable</span><strong>${fmt(payroll.netTaxableMonthlyMad)}</strong></div>
    <div class="kpi"><span>Déduction Famille</span><strong>${fmt(payroll.familyDeductionMonthlyMad)}</strong></div>
    <div class="kpi"><span>Coût Total Entreprise</span><strong>${fmt(payroll.employer.totalCompanyCostMonthlyMad)}</strong></div>
    <div class="kpi"><span>Taux Effectif</span><strong>${payroll.effectiveTaxRatePct.toFixed(1)}%</strong></div>
  </div>

  <div class="foot">
    Simulation générée hors-ligne par Kharta v0.8 (Pack LF ${escapeHtml(payroll.year)}) · Document indicatif à vérifier avec votre comptable / fiduciaire.
  </div>
</div>
</body>
</html>`;
}

export interface SimplIrEmployeeLine {
  readonly fullName: string;
  readonly cnssNumber?: string;
  readonly grossAnnualMad: number;
  readonly netTaxableAnnualMad: number;
  readonly irWithheldAnnualMad: number;
  readonly dependents: number;
}

export interface SimplIrValidationReport {
  readonly valid: boolean;
  readonly employeeCount: number;
  readonly totalGrossAnnualMad: number;
  readonly totalNetTaxableAnnualMad: number;
  readonly totalIrAnnualMad: number;
  readonly errors: readonly string[];
  readonly xmlPreview: string;
}

/** Build and structurally validate a Simpl-IR annual summary payload & XML preview. */
export function buildSimplIrSummary(
  employerIce: string,
  fiscalYear: number,
  lines: readonly SimplIrEmployeeLine[]
): SimplIrValidationReport {
  const errors: string[] = [];
  const cleanIce = employerIce.replace(/\D/g, "");
  if (cleanIce.length !== 15) {
    errors.push(`Employer ICE must contain 15 digits (got ${cleanIce.length}).`);
  }
  if (!Number.isInteger(fiscalYear) || fiscalYear < 2015 || fiscalYear > 2050) {
    errors.push(`Fiscal year out of valid range: ${fiscalYear}.`);
  }
  if (lines.length === 0) {
    errors.push("At least one employee line is required.");
  }

  let totalGross = 0;
  let totalNetTax = 0;
  let totalIr = 0;
  const rowsXml: string[] = [];

  lines.forEach((l, i) => {
    if (!l.fullName.trim()) errors.push(`Row ${i + 1}: missing fullName.`);
    if (l.grossAnnualMad < 0 || l.netTaxableAnnualMad < 0 || l.irWithheldAnnualMad < 0) {
      errors.push(`Row ${i + 1}: negative monetary amount.`);
    }
    if (l.netTaxableAnnualMad > l.grossAnnualMad + 0.01) {
      errors.push(`Row ${i + 1}: netTaxableAnnualMad exceeds grossAnnualMad.`);
    }
    totalGross += Math.max(0, l.grossAnnualMad);
    totalNetTax += Math.max(0, l.netTaxableAnnualMad);
    totalIr += Math.max(0, l.irWithheldAnnualMad);
    rowsXml.push(
      `    <salarie><nom>${escapeHtml(l.fullName.trim())}</nom><brut>${roundMad(l.grossAnnualMad)}</brut><netImposable>${roundMad(l.netTaxableAnnualMad)}</netImposable><irPreleve>${roundMad(l.irWithheldAnnualMad)}</irPreleve><chargesFamille>${Math.max(0, Math.floor(l.dependents))}</chargesFamille></salarie>`
    );
  });

  const xmlPreview = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<declarationIR annee="${fiscalYear}" ice="${escapeHtml(cleanIce)}">`,
    `  <totaux brut="${roundMad(totalGross)}" netImposable="${roundMad(totalNetTax)}" ir="${roundMad(totalIr)}" effectif="${lines.length}" />`,
    `  <salaries>`,
    ...rowsXml,
    `  </salaries>`,
    `</declarationIR>`,
  ].join("\n");

  return {
    valid: errors.length === 0,
    employeeCount: lines.length,
    totalGrossAnnualMad: roundMad(totalGross),
    totalNetTaxableAnnualMad: roundMad(totalNetTax),
    totalIrAnnualMad: roundMad(totalIr),
    errors,
    xmlPreview,
  };
}
