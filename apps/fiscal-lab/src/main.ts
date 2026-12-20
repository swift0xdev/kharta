import { renderBarChart, renderDonutChart } from "@kharta/charts";
import { estimateSolarPvYield, MOROCCO_SOLAR_PROFILES } from "@kharta/geo-sim";
import {
  comparePayrollYears,
  computeAcquisitionCosts,
  computeAutoEntrepreneurTax,
  computeCorporateIs,
  computeMortgageSchedule,
  computePayroll,
  computeTpiResaleTax,
  renderBulletinDePaieHtml,
  solveGrossFromNet,
  type FiscalYearPackId,
  type PropertyKind,
} from "@kharta/tax-law-ma";
import { buildSuiteNavHtml, downloadBlobSafe, escapeHtml, formatMad } from "@kharta/ui-kit";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const num = (id: string, fallback = 0) => {
  const v = Number(($<HTMLInputElement>(id)).value);
  return Number.isFinite(v) ? v : fallback;
};

$("suite-nav").innerHTML = buildSuiteNavHtml("fiscal-lab");

// Tab switcher
document.querySelectorAll<HTMLButtonElement>(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    const t = btn.dataset.tab!;
    document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b === btn));
    document.querySelectorAll<HTMLElement>("main > section").forEach((sec) => {
      sec.hidden = sec.id !== `tab-${t}`;
    });
  });
});

let lastPayroll = computePayroll({ grossMonthlyMad: 15000 });
function renderPayroll(): void {
  const mode = $<HTMLSelectElement>("pay-mode").value;
  const amount = Math.max(0, num("pay-amount", 15000));
  const year = $<HTMLSelectElement>("pay-year").value as FiscalYearPackId;
  const opts = {
    year,
    dependents: num("pay-deps", 0),
    exemptAllowancesMonthlyMad: num("pay-exempt", 0),
    cimrEmployeePct: num("pay-cimr", 0),
    mutuelleEmployeeMonthlyMad: num("pay-mut", 0),
    loanInterestMonthlyMad: num("pay-loan", 0),
  };

  const res = mode === "net" ? solveGrossFromNet(amount, opts) : computePayroll({ ...opts, grossMonthlyMad: amount });
  lastPayroll = res;
  const cmp = comparePayrollYears(res.grossMonthlyMad, {
    dependents: opts.dependents,
    exemptAllowancesMonthlyMad: opts.exemptAllowancesMonthlyMad,
    cimrEmployeePct: opts.cimrEmployeePct,
    mutuelleEmployeeMonthlyMad: opts.mutuelleEmployeeMonthlyMad,
    loanInterestMonthlyMad: opts.loanInterestMonthlyMad,
  });

  $("pay-kpis").innerHTML = [
    ["GROSS / MO", formatMad(res.grossMonthlyMad, 2), ""],
    ["NET TAKE-HOME", formatMad(res.netMonthlyMad, 2), "accent"],
    ["IR NET / MO", formatMad(res.irNetMonthlyMad, 2), ""],
    ["CNSS + IPE + AMO", formatMad(res.cnssEmployeeMad + res.ipeEmployeeMad + res.amoEmployeeMad, 2), ""],
    ["COMPANY COST", formatMad(res.employer.totalCompanyCostMonthlyMad, 2), "gold"],
    ["EFFECTIVE RATE", `${res.effectiveTaxRatePct.toFixed(1)}%`, ""],
  ]
    .map(([k, v, cls]) => `<div class="kpi ${cls}"><span>${k}</span><strong>${v}</strong></div>`)
    .join("");

  $("pay-diff").className = `callout${res.belowSmigWarning ? " warn" : ""}`;
  $("pay-diff").innerHTML = res.belowSmigWarning
    ? `⚠ Gross salary is below the LF ${res.year} SMIG reference.`
    : `<strong>LF 2026 vs LF 2024:</strong> employee keeps <strong>+${formatMad(cmp.monthlyNetGainVs2024Mad, 2)}/mo</strong> (<strong>${formatMad(cmp.annualIrSavingVs2024Mad, 0)}/yr</strong> lower IR).`;

  $("pay-donut").innerHTML = renderDonutChart(
    [
      { label: "Net Salary", value: res.netMonthlyMad },
      { label: "IR Tax", value: res.irNetMonthlyMad },
      { label: "CNSS / IPE / AMO", value: res.cnssEmployeeMad + res.ipeEmployeeMad + res.amoEmployeeMad },
      { label: "CIMR / Mutuelle", value: Math.max(0.01, res.cimrEmployeeMad + res.mutuelleEmployeeMad) },
    ],
    {
      title: `Monthly Gross Breakdown (LF ${res.year})`,
      subtitle: `Net Imposable: ${formatMad(res.netTaxableMonthlyMad, 2)} · Bracket ${res.irBracketRatePct}%`,
      centerLabel: "Gross MAD",
      width: 500,
      height: 290,
      theme: "obsidian",
    }
  );

  $("pay-table").innerHTML = `<table>
    <tr><th>Contribution</th><th style="text-align:right">Employee</th><th style="text-align:right">Employer</th></tr>
    <tr><td>CNSS (cap 6,000 MAD)</td><td class="num">${formatMad(res.cnssEmployeeMad, 2)}</td><td class="num">${formatMad(res.employer.cnssSocialBenefitsMad + res.employer.cnssFamilyAllowanceMad, 2)}</td></tr>
    <tr><td>IPE (Perte d'emploi)</td><td class="num">${formatMad(res.ipeEmployeeMad, 2)}</td><td class="num">${formatMad(res.employer.cnssIpeMad, 2)}</td></tr>
    <tr><td>AMO (Base + Solidarity)</td><td class="num">${formatMad(res.amoEmployeeMad, 2)}</td><td class="num">${formatMad(res.employer.amoBaseMad + res.employer.amoSolidarityMad, 2)}</td></tr>
    <tr><td>TFP (Formation Pro.)</td><td class="num">—</td><td class="num">${formatMad(res.employer.tfpMad, 2)}</td></tr>
    <tr><td>CIMR Retirement</td><td class="num">${formatMad(res.cimrEmployeeMad, 2)}</td><td class="num">${formatMad(res.employer.cimrMad, 2)}</td></tr>
    <tr><td>IR Net (${res.irBracketRatePct}%)</td><td class="num">${formatMad(res.irNetMonthlyMad, 2)}</td><td class="num">—</td></tr>
  </table>`;
}

["pay-mode", "pay-amount", "pay-year", "pay-deps", "pay-exempt", "pay-cimr", "pay-mut", "pay-loan"].forEach((id) =>
  $(id).addEventListener("input", renderPayroll)
);

const buildPayslip = () =>
  renderBulletinDePaieHtml(lastPayroll, {
    companyName: "Atlas Engineering SARL",
    companyNameAr: "شركة أطلس للهندسة",
    companyIce: "003976749 0000 84",
    companyCnss: "4581290",
    employeeName: "Salarié Démo",
    employeeRole: "Senior Software Engineer",
    employeeMatricule: "EMP-042",
    periodLabel: new Date().toISOString().slice(0, 7),
  });

$("btn-payslip-preview").addEventListener("click", () => {
  const wrap = $("payslip-wrap");
  wrap.hidden = false;
  $<HTMLIFrameElement>("payslip-frame").srcdoc = buildPayslip();
});
$("btn-payslip-dl").addEventListener("click", () => {
  downloadBlobSafe("kharta-bulletin-de-paie.html", buildPayslip(), "text/html;charset=utf-8");
});

function renderCorp(): void {
  const ae = computeAutoEntrepreneurTax({
    activity: $<HTMLSelectElement>("ae-act").value as "services" | "commerce_industry",
    quarterlyRevenuesMad: [num("ae-q1"), num("ae-q2"), num("ae-q3"), num("ae-q4")],
    largestClientAnnualMad: num("ae-client"),
  });
  $("ae-out").innerHTML =
    `<div class="kpis">` +
    `<div class="kpi"><span>Annual Revenue</span><strong>${formatMad(ae.annualRevenueMad)}</strong></div>` +
    `<div class="kpi gold"><span>Cap Used</span><strong>${ae.utilizationPct.toFixed(1)}%</strong></div>` +
    `<div class="kpi"><span>AE Tax (${ae.taxRatePct}%)</span><strong>${formatMad(ae.totalAnnualTaxMad)}</strong></div>` +
    `<div class="kpi accent"><span>Net After Tax</span><strong>${formatMad(ae.netAfterTaxMad)}</strong></div>` +
    `</div>` +
    (ae.alerts.length > 0 ? `<div class="callout warn">${ae.alerts.map(escapeHtml).join("<br/>")}</div>` : `<div class="callout">Within Auto-Entrepreneur limits with zero withholding alerts.</div>`);

  const corp = computeCorporateIs({
    annualRevenueHtMad: num("is-rev"),
    taxableProfitMad: num("is-prof"),
    year: $<HTMLSelectElement>("is-year").value as FiscalYearPackId,
    dividendPayoutPct: num("is-div"),
  });
  $("is-out").innerHTML =
    `<div class="kpis">` +
    `<div class="kpi"><span>IS Rate (${corp.year})</span><strong>${corp.isRatePct}%</strong></div>` +
    `<div class="kpi"><span>Payable (${corp.appliedRegime})</span><strong>${formatMad(corp.payableIsMad)}</strong></div>` +
    `<div class="kpi"><span>Quarterly Acompte</span><strong>${formatMad(corp.quarterlyAcompteMad)}</strong></div>` +
    `<div class="kpi accent"><span>Net Dividend</span><strong>${formatMad(corp.dividendNetMad)}</strong></div>` +
    `</div>` +
    `<table><tr><th>Quarter</th><th>Due Hint</th><th style="text-align:right">Amount</th></tr>` +
    corp.quarterlySchedule.map((q) => `<tr><td>${q.quarter}</td><td>${q.dueDateHint}</td><td class="num">${formatMad(q.amountMad, 2)}</td></tr>`).join("") +
    `</table>`;
}
["ae-act", "ae-q1", "ae-q2", "ae-q3", "ae-q4", "ae-client", "is-rev", "is-prof", "is-year", "is-div"].forEach((id) =>
  $(id).addEventListener("input", renderCorp)
);

function renderEstate(): void {
  const acq = computeAcquisitionCosts({
    priceMad: num("re-price"),
    kind: $<HTMLSelectElement>("re-kind").value as PropertyKind,
    loanAmountMad: num("re-loan"),
  });
  const mort = computeMortgageSchedule({
    principalMad: num("re-loan"),
    annualRatePct: num("re-rate"),
    years: num("re-years"),
  });
  $("re-out").innerHTML =
    `<div class="kpis">` +
    `<div class="kpi gold"><span>Total Fees (${acq.totalFeesPctOfPrice.toFixed(1)}%)</span><strong>${formatMad(acq.totalAcquisitionFeesMad)}</strong></div>` +
    `<div class="kpi accent"><span>Total Cash Needed</span><strong>${formatMad(acq.grandTotalCashMad)}</strong></div>` +
    `<div class="kpi"><span>Mortgage / Mo</span><strong>${formatMad(mort.monthlyPaymentMad, 2)}</strong></div>` +
    `<div class="kpi"><span>Total Interest</span><strong>${formatMad(mort.totalInterestMad)}</strong></div>` +
    `</div>` +
    `<table>` +
    `<tr><td>Registration (${acq.registrationDutyPct}%)</td><td class="num">${formatMad(acq.registrationDutyMad)}</td></tr>` +
    `<tr><td>ANCFCC Conservation Foncière</td><td class="num">${formatMad(acq.ancfccConservationMad)}</td></tr>` +
    `<tr><td>Notary Fees (TTC)</td><td class="num">${formatMad(acq.notaryTotalTtcMad)}</td></tr>` +
    `<tr><td>Mortgage Registration</td><td class="num">${formatMad(acq.mortgageDutyMad)}</td></tr>` +
    `<tr><td>Stamp &amp; Disbursements</td><td class="num">${formatMad(acq.stampDutyMad + acq.disbursementsMad)}</td></tr>` +
    `</table>`;

  const tpi = computeTpiResaleTax({
    purchasePriceMad: num("tpi-buy"),
    salePriceMad: num("tpi-sell"),
    yearsHeld: num("tpi-yrs"),
    isPrimaryResidence: ($<HTMLInputElement>("tpi-primary")).checked,
  });
  $("tpi-out").innerHTML = tpi.exempt
    ? `<div class="callout"><strong>EXEMPT:</strong> ${escapeHtml(tpi.exemptionReason ?? "")} · Net proceeds: <strong>${formatMad(tpi.netProceedsMad)}</strong></div>`
    : `<div class="kpis">` +
      `<div class="kpi"><span>Adjusted Cost</span><strong>${formatMad(tpi.adjustedPurchaseCostMad)}</strong></div>` +
      `<div class="kpi"><span>Taxable Gain</span><strong>${formatMad(tpi.taxableGainMad)}</strong></div>` +
      `<div class="kpi gold"><span>Payable TPI</span><strong>${formatMad(tpi.payableTpiMad)}</strong></div>` +
      `<div class="kpi accent"><span>Net Proceeds</span><strong>${formatMad(tpi.netProceedsMad)}</strong></div>` +
      `</div>`;
}
["re-price", "re-kind", "re-loan", "re-rate", "re-years", "tpi-buy", "tpi-sell", "tpi-yrs", "tpi-primary"].forEach((id) =>
  $(id).addEventListener("input", renderEstate)
);

const solCity = $<HTMLSelectElement>("sol-city");
solCity.innerHTML = MOROCCO_SOLAR_PROFILES.map(
  (p) => `<option value="${p.regionCode}"${p.regionCode === "08" ? " selected" : ""}>${escapeHtml(p.city)} (${p.annualGhiKwhM2} kWh/m²)</option>`
).join("");

function renderSolar(): void {
  const kwp = num("sol-kwp", 5);
  const res = estimateSolarPvYield({
    cityOrRegionCode: solCity.value,
    systemKwp: kwp,
    tariffMadPerKwh: num("sol-tar", 1.45),
    capexMadPerKwp: num("sol-capex", 11500),
  });
  $("sol-kpis").innerHTML = [
    ["OPTIMAL TILT", `${res.optimalTiltDeg}°`, ""],
    ["ANNUAL YIELD", `${res.annualYieldKwh.toLocaleString()} kWh`, "accent"],
    ["SAVINGS / YR", formatMad(res.annualSavingsMad), "gold"],
    ["EST. CAPEX", formatMad(res.estimatedCapexMad), ""],
    ["PAYBACK", `${res.paybackYears} yrs`, "accent"],
    ["CO2 OFFSET", `${res.annualCo2OffsetKg.toLocaleString()} kg/yr`, ""],
  ]
    .map(([k, v, cls]) => `<div class="kpi ${cls}"><span>${k}</span><strong>${v}</strong></div>`)
    .join("");

  const comparison = MOROCCO_SOLAR_PROFILES.map((p) => {
    const e = estimateSolarPvYield({ cityOrRegionCode: p.regionCode, systemKwp: kwp });
    return { label: p.city.split("/")[0]!.trim(), value: e.annualYieldKwh };
  });
  $("sol-chart").innerHTML = renderBarChart(comparison, {
    title: `Annual PV Yield Comparison (${kwp} kWp)`,
    subtitle: "Estimated kWh/year across Morocco's 12 regions",
    orientation: "horizontal",
    sort: "desc",
    suffix: " kWh",
    width: 600,
    height: 360,
    theme: "obsidian",
  });
}
["sol-city", "sol-kwp", "sol-tar", "sol-capex"].forEach((id) => $(id).addEventListener("input", renderSolar));

renderPayroll();
renderCorp();
renderEstate();
renderSolar();
