import { describe, expect, test } from "bun:test";
import {
  buildComplianceCalendar,
  buildRegimeSweepCurve,
  buildSimplIrSummary,
  buildSimplTvaXml,
  checkMinimumWage,
  compareMoroccanRegimes,
  comparePayrollYears,
  computeAcquisitionCosts,
  computeAnnualBonusImpact,
  computeAnnualLeaveDays,
  computeAutoEntrepreneurTax,
  computeCorporateIs,
  computeEquivalentFreelanceDailyRate,
  computeInvoiceTotals as computeTaxInvoiceTotals,
  computeMortgageSchedule,
  computeNoticePeriodMonths,
  computePayroll,
  computePrimeAnciennete,
  computeRentalIncomeTax,
  computeSeveranceIndemnity,
  computeTpiResaleTax,
  computeTvaLedger,
  estimateTaxeHabitation,
  estimateTaxeProfessionnelle,
  estimateTaxeServicesCommunaux,
  getFiscalRulePack,
  renderAttestationTravailHtml,
  renderBulletinDePaieHtml,
  renderMoroccanInvoiceHtml,
  solveGrossFromNet,
} from "../packages/tax-law-ma/src/index.js";

describe("@kharta/tax-law-ma v0.8", () => {
  test("loads CGI 2024, 2025, 2026 rule packs with expected brackets", () => {
    const p24 = getFiscalRulePack("2024");
    const p26 = getFiscalRulePack("2026");
    expect(p24.irAnnualBrackets[0]?.upToMad).toBe(30_000);
    expect(p26.irAnnualBrackets[0]?.upToMad).toBe(40_000);
    expect(p26.irFamilyDeductionPerDependentAnnualMad).toBeGreaterThan(p24.irFamilyDeductionPerDependentAnnualMad);
  });

  test("computes exact CNSS/IPE/AMO caps and net salary under LF 2026", () => {
    const r = computePayroll({ grossMonthlyMad: 12_000, dependents: 0, year: "2026" });
    expect(r.cnssBaseMonthlyMad).toBe(6_000);
    expect(r.cnssEmployeeMad).toBeCloseTo(257.4, 2);
    expect(r.ipeEmployeeMad).toBeCloseTo(11.4, 2);
    expect(r.amoEmployeeMad).toBeCloseTo(271.2, 2);
    expect(r.netMonthlyMad).toBeGreaterThan(8_000);
    expect(r.netMonthlyMad).toBeLessThan(12_000);
    expect(r.employer.totalCompanyCostMonthlyMad).toBeGreaterThan(12_000);
  });

  test("solveGrossFromNet round-trips within 0.05 MAD across salary tiers", () => {
    for (const target of [4_000, 8_500, 15_000, 28_000]) {
      const solved = solveGrossFromNet(target, { dependents: 1, year: "2026" });
      expect(Math.abs(solved.netMonthlyMad - target)).toBeLessThanOrEqual(0.05);
    }
  });

  test("LF 2026 improves take-home net vs LF 2024 at 18,000 MAD gross", () => {
    const cmp = comparePayrollYears(18_000, { dependents: 2 });
    expect(cmp.y2026.netMonthlyMad).toBeGreaterThan(cmp.y2024.netMonthlyMad);
    const bonus = computeAnnualBonusImpact(12_000, 20_000, { year: "2026" });
    expect(bonus.bonusNetTakeHomeMad).toBeGreaterThan(0);
    expect(bonus.bonusNetTakeHomeMad).toBeLessThan(20_000);
  });

  test("corporate IS & Cotisation Minimale floor & dividend withholding", () => {
    const normal = computeCorporateIs({ annualRevenueHtMad: 1_000_000, taxableProfitMad: 250_000, dividendPayoutPct: 50, year: "2026" });
    expect(normal.appliedRegime).toBe("IS");
    expect(normal.payableIsMad).toBe(50_000);
    expect(normal.dividendWhtMad).toBeGreaterThan(0);

    const low = computeCorporateIs({ annualRevenueHtMad: 2_000_000, taxableProfitMad: 5_000, year: "2026" });
    expect(low.appliedRegime).toBe("COTISATION_MINIMALE");
    expect(low.payableIsMad).toBe(5_000);
  });

  test("auto-entrepreneur caps & single-client 30% withholding alert", () => {
    const ok = computeAutoEntrepreneurTax({ activity: "services", quarterlyRevenuesMad: [40_000, 40_000, 40_000, 40_000], largestClientAnnualMad: 120_000 });
    expect(ok.exceedsCap).toBe(false);
    expect(ok.totalAnnualTaxMad).toBe(1_600);
    expect(ok.singleClientWhtMad).toBeGreaterThan(0);

    const over = computeAutoEntrepreneurTax({ activity: "services", quarterlyRevenuesMad: [60_000, 60_000, 60_000, 60_000] });
    expect(over.exceedsCap).toBe(true);
    expect(over.alerts.length).toBeGreaterThan(0);
  });

  test("TVA ledger and Taxe Professionnelle", () => {
    const tva = computeTvaLedger(
      [
        { label: "Sales", kind: "sale", amountHtMad: 200_000, tvaRatePct: 20 },
        { label: "Cloud", kind: "purchase", amountHtMad: 125_000, tvaRatePct: 20 },
      ],
      80
    );
    expect(tva.proratedDeductibleTvaMad).toBe(20_000);
    expect(tva.tvaPayableMad).toBe(20_000);
    const tp = estimateTaxeProfessionnelle({ annualRentalValueMad: 100_000, activityClass: "C2" });
    expect(tp.annualTaxMad).toBeGreaterThan(0);
  });

  test("real estate acquisition, TPI resale & mortgage amortization", () => {
    const acq = computeAcquisitionCosts({ priceMad: 1_000_000, kind: "built_residential" });
    expect(acq.registrationDutyMad).toBe(40_000);
    expect(acq.ancfccConservationMad).toBe(15_100);
    expect(acq.notaryFeeHtMad).toBe(14_500); // 4,000 flat (<=300k) + 1.5% on 700k

    const tpi = computeTpiResaleTax({ purchasePriceMad: 700_000, salePriceMad: 1_100_000, yearsHeld: 3 });
    expect(tpi.payableTpiMad).toBeGreaterThan(0);
    const exempt = computeTpiResaleTax({ purchasePriceMad: 700_000, salePriceMad: 1_100_000, yearsHeld: 7, isPrimaryResidence: true });
    expect(exempt.payableTpiMad).toBe(0);

    const loan = computeMortgageSchedule({ principalMad: 800_000, annualRatePct: 4.5, years: 20 });
    expect(loan.monthlyPaymentMad).toBeGreaterThan(4_000);
    expect(loan.totalPaidMad).toBeGreaterThan(800_000);
  });

  test("CDI vs AE vs SARL AU regime comparator & freelance TJM", () => {
    const low = compareMoroccanRegimes({ annualRevenueHtMad: 150_000, activity: "services", year: "2026" });
    expect(low.outcomes.length).toBe(3);
    expect(low.recommended).toBe("auto_entrepreneur");

    const high = compareMoroccanRegimes({ annualRevenueHtMad: 650_000, activity: "services", year: "2026" });
    expect(high.outcomes.find((o) => o.regime === "auto_entrepreneur")?.eligible).toBe(false);

    const curve = buildRegimeSweepCurve("services");
    expect(curve.length).toBe(9);
    const tjm = computeEquivalentFreelanceDailyRate({ targetNetMonthlyMad: 15_000 });
    expect(tjm.recommendedDailyRateMad).toBeGreaterThan(tjm.minDailyRateAeMad);
  });

  test("rental income IR Foncier, TH, TSC & benchmarks", () => {
    const r = computeRentalIncomeTax({ monthlyRentMad: 8_000, propertyTotalCostMad: 1_200_000, zone: "urban" });
    expect(r.grossYieldPct).toBeCloseTo(8.0, 1);
    expect(r.irFoncierRatePct).toBe(10);
    expect(estimateTaxeHabitation(40_000, { ownerOccupied: true })).toBeGreaterThanOrEqual(0);
    expect(estimateTaxeServicesCommunaux(100_000, "urban")).toBe(10_500);
    expect(estimateTaxeServicesCommunaux(100_000, "peripheral")).toBe(6_500);
  });

  test("XSS-safe HTML payslip, invoice, attestation & Simpl-TVA XML", () => {
    const p = computePayroll({ grossMonthlyMad: 10_000, year: "2026" });
    const slip = renderBulletinDePaieHtml(p, {
      employeeName: "<script>alert(1)</script>",
      employeeRole: "Engineer",
      periodLabel: "2026-12",
      companyName: "Atlas & Co",
    });
    expect(slip).not.toContain("<script>alert(1)</script>");
    expect(slip).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");

    const inv = computeTaxInvoiceTotals({ lines: [{ description: "Dev", quantity: 2, unitPriceHtMad: 1000, vatRatePct: 20 }], paymentMethod: "especes" });
    expect(inv.subtotalHtMad).toBe(2000);
    expect(inv.vatTotalMad).toBe(400);
    expect(inv.timbreMad).toBe(6);
    expect(inv.totalTtcMad).toBe(2406);

    const invHtml = renderMoroccanInvoiceHtml({
      kind: "FACTURE", number: "2026-001", issueDateIso: "2026-01-15",
      seller: { legalName: "Demo SARL", ice: "000000000000000", ifNumber: "12345678", rcNumber: "1234", address: "Maârif", city: "Casablanca" },
      client: { name: "<b>Client</b>", address: "Agdal", city: "Rabat" },
      lines: [{ description: "Consulting", quantity: 1, unitPriceHtMad: 5000 }],
    });
    expect(invHtml).toContain("&lt;b&gt;Client&lt;/b&gt;");

    const xml = buildSimplTvaXml({
      declarantIf: "12345678", year: 2026, period: 1, regime: "1",
      deductions: [{ orderNum: 1, invoiceNumber: "F-1", supplierName: "Cloud & Co", supplierIf: "99", supplierIce: "001", description: "Hosting", amountHtMad: 1000, vatRatePct: 20, vatAmountMad: 200, invoiceDateIso: "2026-01-10", paymentDateIso: "2026-01-12", paymentModeCode: 4 }],
    });
    expect(xml).toContain("<DeclarationReleveDeduction>");
    expect(xml).toContain("Cloud &amp; Co");

    const att = renderAttestationTravailHtml({
      companyName: "Demo SARL", companyIce: "000", companyCity: "Rabat",
      employeeFullName: "Test User", cinMasked: "BE****56", position: "Engineer",
      startDateIso: "2023-01-01", issueDateIso: "2026-01-10",
    });
    expect(att).toContain("ATTESTATION DE TRAVAIL");
    expect(buildSimplIrSummary("000000000000000", 2026, [{
      fullName: "Test User",
      grossAnnualMad: p.annual.grossMad,
      netTaxableAnnualMad: p.netTaxableAnnualMad,
      irWithheldAnnualMad: p.annual.irMad,
      dependents: 0,
    }]).valid).toBe(true);
  });

  test("compliance calendar shifts weekends and Labor Code invariants hold", () => {
    const cal = buildComplianceCalendar(2026);
    expect(cal.length).toBeGreaterThanOrEqual(40);
    for (const d of cal) {
      const dow = new Date(`${d.effectiveDateIso}T00:00:00Z`).getUTCDay();
      expect(dow).not.toBe(0);
      expect(dow).not.toBe(6);
    }
    expect(computePrimeAnciennete(10_000, 1).primeRatePct).toBe(0);
    expect(computePrimeAnciennete(10_000, 6).primeRatePct).toBe(10);
    expect(computePrimeAnciennete(10_000, 26).primeRatePct).toBe(25);
    expect(computeAnnualLeaveDays(10).totalWorkingDaysPerYear).toBe(21);
    expect(computeNoticePeriodMonths("cadre", 6)).toBe(3);
    expect(computeSeveranceIndemnity({ avgMonthlySalaryMad: 10_000, yearsOfService: 8, category: "cadre" }).legalSeveranceMad).toBeGreaterThan(0);
    expect(checkMinimumWage(2_000).meetsFloor).toBe(false);
    expect(checkMinimumWage(5_000).meetsFloor).toBe(true);
  });
});
