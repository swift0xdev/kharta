import { describe, expect, test } from "bun:test";
import {
  centimesToMad,
  computeAutoEntrepreneurTax,
  computeInvoiceTotals,
  computeMonthlyPayroll,
  htToTtc,
  madToCentimes,
  simulateCodEconomics,
  ttcToHt,
  type PayrollRuleSet,
} from "@kharta/morocco-finance";

describe("@kharta/morocco-finance — decimal-safe TVA, payroll & COD economics", () => {
  test("centime arithmetic eliminates floating-point drift", () => {
    expect(madToCentimes(0.1) + madToCentimes(0.2)).toBe(30);
    expect(centimesToMad(30)).toBe(0.3);
    expect(htToTtc(1000, 20)).toEqual({ ht: 1000, tva: 200, ttc: 1200 });
    expect(ttcToHt(1200, 20)).toEqual({ ht: 1000, tva: 200, ttc: 1200 });
  });

  test("multi-rate Moroccan invoice breakdown reconciles exactly", () => {
    const inv = computeInvoiceTotals([
      { description: "SaaS Platform Engineering", quantity: 1, unitPriceHtMad: 10000, tvaRate: 20 },
      { description: "Logistics Integration", quantity: 2, unitPriceHtMad: 1500, tvaRate: 14, discountPct: 10 },
    ]);
    expect(inv.totalHtMad).toBe(12700);
    expect(inv.totalDiscountCentimes).toBe(30000);
    expect(inv.totalTvaMad).toBe(2378);
    expect(inv.totalTtcMad).toBe(15078);
    expect(inv.tvaBreakdown.length).toBe(2);
  });

  test("parameterized payroll rule-set and Auto-Entrepreneur calculators work deterministically", () => {
    const testRules: PayrollRuleSet = {
      label: "TEST-RULE-PACK",
      cnssEmployeeRatePct: 4.48,
      cnssSalaryCapMad: 6000,
      amoEmployeeRatePct: 2.26,
      professionalExpenseRatePct: 25,
      professionalExpenseAnnualCapMad: 35000,
      familyDeductionPerDependentAnnualMad: 500,
      maxDependents: 6,
      irAnnualBrackets: [
        { upToMad: 40000, ratePct: 0, deductionMad: 0 },
        { upToMad: 60000, ratePct: 10, deductionMad: 4000 },
        { upToMad: 80000, ratePct: 20, deductionMad: 10000 },
        { upToMad: 100000, ratePct: 30, deductionMad: 18000 },
        { upToMad: 180000, ratePct: 34, deductionMad: 22000 },
        { upToMad: Infinity, ratePct: 37, deductionMad: 27400 },
      ],
    };
    const r0 = computeMonthlyPayroll(15000, testRules, 0);
    const r2 = computeMonthlyPayroll(15000, testRules, 2);
    expect(r0.netMonthlyMad).toBeLessThan(15000);
    expect(r0.netMonthlyMad).toBeGreaterThan(10000);
    expect(r2.netMonthlyMad).toBeGreaterThan(r0.netMonthlyMad);

    const ae = computeAutoEntrepreneurTax({
      annualRevenueMad: 120000,
      activity: "services",
      commerceRatePct: 0.5,
      servicesRatePct: 1,
      annualCapMad: 200000,
    });
    expect(ae.taxAnnualMad).toBe(1200);
    expect(ae.taxQuarterlyMad).toBe(300);
    expect(ae.exceedsCap).toBe(false);
  });

  test("COD e-commerce unit-economics simulator computes break-even accurately", () => {
    const res = simulateCodEconomics({
      rawOrders: 1000,
      salePriceMad: 249,
      cogsMad: 75,
      packagingMad: 5,
      cplMad: 22,
      confirmationRatePct: 65,
      deliveryRatePct: 72,
      deliveryFeeMad: 30,
      returnFeeMad: 12,
    });
    expect(res.deliveredOrders).toBe(468);
    expect(res.netProfitMad).toBeGreaterThan(0);
    expect(res.roas).toBeGreaterThan(4);
    expect(res.breakEvenDeliveryRatePct).toBeGreaterThan(0);
    expect(res.breakEvenDeliveryRatePct).toBeLessThan(72);
  });
});
