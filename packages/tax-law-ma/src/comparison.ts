/**
 * Moroccan Legal-Structure Net Take-Home Comparator:
 * CDI Salarié vs Auto-Entrepreneur (AE) vs SARL AU (Gérant Majoritaire + Dividendes).
 */
import { computeAutoEntrepreneurTax, computeCorporateIs } from "./corporate.js";
import { computePayroll, solveGrossFromNet } from "./payroll.js";
import { getFiscalRulePack, roundMad, type FiscalYearPackId } from "./rule-packs.js";

export type RegimeChoice = "cdi" | "auto_entrepreneur" | "sarl_au";

export interface RegimeComparisonInput {
  /** Annual B2B billings or total company budget in MAD (HT). */
  readonly annualRevenueHtMad: number;
  /** Activity sector affects AE cap (200k services vs 500k commerce/industry) and tax rate. */
  readonly activity: "services" | "commerce_industry";
  /** Deductible annual business expenses (rent, cloud, accounting, hardware) in MAD. */
  readonly annualBusinessExpensesMad?: number;
  /** Desired monthly gross salary paid to the SARL AU manager (default: optimal low salary). */
  readonly sarlManagerGrossMonthlyMad?: number;
  /** Dependents count for IR family deduction (0..6). */
  readonly dependents?: number;
  /** Optional accounting firm annual fee for SARL AU in MAD (default: 12,000 MAD). */
  readonly sarlAccountingFeeAnnualMad?: number;
  /** Optional annual AMO/CNSS TNS flat estimate for Auto-Entrepreneur (default: 3,600 MAD). */
  readonly aeSocialAnnualMad?: number;
  /** Dividend payout percentage of post-IS profit in SARL AU (default: 100%). */
  readonly sarlDividendPayoutPct?: number;
  /** Optional largest single client revenue for AE 30% withholding alert. */
  readonly largestClientAnnualMad?: number;
  /** First 36 months of SARL AU exempts Cotisation Minimale. */
  readonly newCompanyFirst36Months?: boolean;
  /** Fiscal rule pack year (defaults to 2026). */
  readonly year?: FiscalYearPackId;
}

export interface RegimeOutcome {
  readonly regime: RegimeChoice;
  readonly label: string;
  readonly eligible: boolean;
  readonly grossBudgetMad: number;
  readonly socialAndOverheadMad: number;
  readonly taxTotalMad: number;
  readonly netAnnualTakeHomeMad: number;
  readonly netMonthlyEquivalentMad: number;
  readonly effectiveRetentionPct: number;
  readonly breakdown: Readonly<Record<string, number>>;
  readonly notes: readonly string[];
}

export interface RegimeComparisonResult {
  readonly year: FiscalYearPackId;
  readonly annualRevenueHtMad: number;
  readonly recommended: RegimeChoice;
  readonly outcomes: readonly RegimeOutcome[];
  readonly savingsVsWorstMad: number;
  readonly savingsVsCdiMad: number;
}

/**
 * Given a fixed annual employer budget, find the CDI monthly gross salary
 * whose annual total company cost matches that budget within 1 MAD.
 */
function solveCdiGrossFromEmployerBudget(
  annualBudgetMad: number,
  dependents: number,
  year: FiscalYearPackId
): number {
  const budgetMonthly = Math.max(0, annualBudgetMad / 12);
  let lo = 0;
  let hi = budgetMonthly;
  for (let i = 0; i < 42; i++) {
    const mid = (lo + hi) / 2;
    const res = computePayroll({ grossMonthlyMad: mid, dependents, year });
    if (res.employer.totalCompanyCostMonthlyMad < budgetMonthly) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return roundMad((lo + hi) / 2);
}

/**
 * Compare CDI, Auto-Entrepreneur, and SARL AU on the exact same annual budget.
 */
export function compareMoroccanRegimes(input: RegimeComparisonInput): RegimeComparisonResult {
  const pack = getFiscalRulePack(input.year ?? "2026");
  const budget = Math.max(0, Number.isFinite(input.annualRevenueHtMad) ? input.annualRevenueHtMad : 0);
  const expenses = Math.max(0, Math.min(budget, input.annualBusinessExpensesMad ?? 0));
  const dependents = Math.max(0, Math.min(pack.irMaxDependents, Math.floor(input.dependents ?? 0)));
  const accountingFee = Math.max(0, input.sarlAccountingFeeAnnualMad ?? 12_000);
  const aeSocial = Math.max(0, input.aeSocialAnnualMad ?? 3_600);
  const payoutPct = Math.max(0, Math.min(100, input.sarlDividendPayoutPct ?? 100));

  // 1) CDI equivalent (entire annual budget allocated to gross + employer charges)
  const cdiGrossMonthly = solveCdiGrossFromEmployerBudget(budget, dependents, pack.id);
  const cdiPayroll = computePayroll({ grossMonthlyMad: cdiGrossMonthly, dependents, year: pack.id });
  const cdiEmployeeSocial =
    (cdiPayroll.cnssEmployeeMad + cdiPayroll.ipeEmployeeMad + cdiPayroll.amoEmployeeMad + cdiPayroll.cimrEmployeeMad) * 12;
  const cdiEmployerSocial = cdiPayroll.employer.totalEmployerChargesMad * 12;
  const cdiIrAnnual = cdiPayroll.annual.irMad;
  const cdiOutcome: RegimeOutcome = {
    regime: "cdi",
    label: "CDI Salarié (Portage / Emploi)",
    eligible: true,
    grossBudgetMad: roundMad(budget),
    socialAndOverheadMad: roundMad(cdiEmployeeSocial + cdiEmployerSocial),
    taxTotalMad: roundMad(cdiIrAnnual),
    netAnnualTakeHomeMad: cdiPayroll.annual.netMad,
    netMonthlyEquivalentMad: cdiPayroll.netMonthlyMad,
    effectiveRetentionPct: budget > 0 ? roundMad((cdiPayroll.annual.netMad / budget) * 100) : 0,
    breakdown: {
      monthlyGrossMad: cdiGrossMonthly,
      annualEmployeeSocialMad: roundMad(cdiEmployeeSocial),
      annualEmployerSocialMad: roundMad(cdiEmployerSocial),
      annualIrMad: roundMad(cdiIrAnnual),
    },
    notes: [
      "Full CNSS/AMO/IPE retirement & family benefits coverage.",
      cdiPayroll.belowSmigWarning ? "Monthly gross falls below reference SMIG." : "Above reference SMIG threshold.",
    ],
  };

  // 2) Auto-Entrepreneur
  const q = roundMad(budget / 4);
  const aeRes = computeAutoEntrepreneurTax({
    activity: input.activity,
    quarterlyRevenuesMad: [q, q, q, Math.max(0, roundMad(budget - q * 3))],
    year: pack.id,
    ...(input.largestClientAnnualMad !== undefined ? { largestClientAnnualMad: input.largestClientAnnualMad } : {}),
  });
  const aeNetTakeHome = Math.max(0, budget - expenses - aeSocial - aeRes.totalAnnualTaxMad - aeRes.singleClientWhtMad);
  const aeNotes = [...aeRes.alerts];
  if (!aeRes.exceedsCap) {
    aeNotes.push("Ultra-low admin overhead; no TVA billing or deduction allowed under AE ceiling.");
  }
  const aeOutcome: RegimeOutcome = {
    regime: "auto_entrepreneur",
    label: "Auto-Entrepreneur (AE)",
    eligible: !aeRes.exceedsCap,
    grossBudgetMad: roundMad(budget),
    socialAndOverheadMad: roundMad(expenses + aeSocial),
    taxTotalMad: roundMad(aeRes.totalAnnualTaxMad + aeRes.singleClientWhtMad),
    netAnnualTakeHomeMad: roundMad(aeNetTakeHome),
    netMonthlyEquivalentMad: roundMad(aeNetTakeHome / 12),
    effectiveRetentionPct: budget > 0 ? roundMad((aeNetTakeHome / budget) * 100) : 0,
    breakdown: {
      aeAnnualCapMad: aeRes.annualCapMad,
      aeTaxMad: aeRes.totalAnnualTaxMad,
      singleClientWhtMad: aeRes.singleClientWhtMad,
      aeSocialEstimateMad: roundMad(aeSocial),
      businessExpensesMad: roundMad(expenses),
    },
    notes: aeNotes,
  };

  // 3) SARL AU (manager salary + corporate IS + net dividends)
  const desiredGross = input.sarlManagerGrossMonthlyMad ?? Math.min(pack.smigMonthlyApproxMad * 1.4, budget / 24);
  const maxSafeSalary = solveCdiGrossFromEmployerBudget(Math.max(0, budget - expenses - accountingFee), dependents, pack.id);
  const mgrGrossMonthly = Math.max(0, Math.min(desiredGross, maxSafeSalary));
  const mgrPayroll = computePayroll({ grossMonthlyMad: mgrGrossMonthly, dependents, year: pack.id });
  const totalMgrCostAnnual = mgrPayroll.annual.totalCompanyCostMad;
  const taxableProfit = Math.max(0, budget - expenses - accountingFee - totalMgrCostAnnual);
  const isRes = computeCorporateIs({
    annualRevenueHtMad: budget,
    taxableProfitMad: taxableProfit,
    year: pack.id,
    dividendPayoutPct: payoutPct,
    ...(input.newCompanyFirst36Months ? { exemptFirst36Months: true } : {}),
  });
  const retainedCash = Math.max(0, isRes.profitAfterIsMad - isRes.dividendGrossMad);
  const sarlNetPersonal = mgrPayroll.annual.netMad + isRes.dividendNetMad;
  const sarlTotalSocialOverhead =
    expenses +
    accountingFee +
    mgrPayroll.employer.totalEmployerChargesMad * 12 +
    (mgrPayroll.cnssEmployeeMad + mgrPayroll.ipeEmployeeMad + mgrPayroll.amoEmployeeMad) * 12;
  const sarlTotalTax = mgrPayroll.annual.irMad + isRes.payableIsMad + isRes.dividendWhtMad;
  const sarlOutcome: RegimeOutcome = {
    regime: "sarl_au",
    label: "SARL AU (Gérant + Dividendes)",
    eligible: true,
    grossBudgetMad: roundMad(budget),
    socialAndOverheadMad: roundMad(sarlTotalSocialOverhead),
    taxTotalMad: roundMad(sarlTotalTax),
    netAnnualTakeHomeMad: roundMad(sarlNetPersonal),
    netMonthlyEquivalentMad: roundMad(sarlNetPersonal / 12),
    effectiveRetentionPct: budget > 0 ? roundMad((sarlNetPersonal / budget) * 100) : 0,
    breakdown: {
      managerGrossMonthlyMad: roundMad(mgrGrossMonthly),
      managerNetAnnualMad: mgrPayroll.annual.netMad,
      corporateTaxableProfitMad: roundMad(taxableProfit),
      isPayableMad: isRes.payableIsMad,
      dividendNetMad: isRes.dividendNetMad,
      dividendWhtMad: isRes.dividendWhtMad,
      retainedInsideCompanyMad: roundMad(retainedCash),
      accountingFeeAnnualMad: roundMad(accountingFee),
    },
    notes: [
      `Corporate IS regime applied: ${isRes.appliedRegime} (${isRes.isRatePct}%).`,
      `Retained earnings left inside company treasury: ${roundMad(retainedCash)} MAD.`,
      "Can reclaim input TVA on eligible hardware, cloud & office expenses.",
    ],
  };

  const outcomes: RegimeOutcome[] = [cdiOutcome, aeOutcome, sarlOutcome];
  const eligible = outcomes.filter((o) => o.eligible);
  const sortedBest = [...eligible].sort((a, b) => b.netAnnualTakeHomeMad - a.netAnnualTakeHomeMad);
  const best = sortedBest[0] ?? sarlOutcome;
  const worst = [...outcomes].sort((a, b) => a.netAnnualTakeHomeMad - b.netAnnualTakeHomeMad)[0] ?? cdiOutcome;

  return {
    year: pack.id,
    annualRevenueHtMad: roundMad(budget),
    recommended: best.regime,
    outcomes,
    savingsVsWorstMad: roundMad(best.netAnnualTakeHomeMad - worst.netAnnualTakeHomeMad),
    savingsVsCdiMad: roundMad(best.netAnnualTakeHomeMad - cdiOutcome.netAnnualTakeHomeMad),
  };
}

export interface AnnualCompensationSweepRow {
  readonly annualBudgetMad: number;
  readonly cdiNetMad: number;
  readonly aeNetMad: number | null;
  readonly sarlNetMad: number;
  readonly bestRegime: RegimeChoice;
}

/**
 * Generate a curve comparing CDI, AE, and SARL AU across multiple revenue points.
 */
export function buildRegimeSweepCurve(
  activity: "services" | "commerce_industry",
  pointsMad: readonly number[] = [80_000, 120_000, 160_000, 200_000, 250_000, 350_000, 500_000, 750_000, 1_000_000],
  year: FiscalYearPackId = "2026"
): readonly AnnualCompensationSweepRow[] {
  return pointsMad.map((rev) => {
    const cmp = compareMoroccanRegimes({ annualRevenueHtMad: rev, activity, year });
    const cdi = cmp.outcomes.find((o) => o.regime === "cdi")!;
    const ae = cmp.outcomes.find((o) => o.regime === "auto_entrepreneur")!;
    const sarl = cmp.outcomes.find((o) => o.regime === "sarl_au")!;
    return {
      annualBudgetMad: rev,
      cdiNetMad: cdi.netAnnualTakeHomeMad,
      aeNetMad: ae.eligible ? ae.netAnnualTakeHomeMad : null,
      sarlNetMad: sarl.netAnnualTakeHomeMad,
      bestRegime: cmp.recommended,
    };
  });
}

/**
 * Compute required B2B daily rate (TJM) in MAD HT to match a target CDI net monthly salary.
 */
export function computeEquivalentFreelanceDailyRate(options: {
  readonly targetNetMonthlyMad: number;
  readonly billableDaysPerYear?: number;
  readonly annualExpensesMad?: number;
  readonly dependents?: number;
  readonly year?: FiscalYearPackId;
}): {
  readonly targetNetMonthlyMad: number;
  readonly equivalentCdiGrossMonthlyMad: number;
  readonly equivalentCdiAnnualCostMad: number;
  readonly billableDaysPerYear: number;
  readonly minDailyRateAeMad: number;
  readonly minDailyRateSarlMad: number;
  readonly recommendedDailyRateMad: number;
} {
  const year = options.year ?? "2026";
  const days = Math.max(60, Math.min(260, Math.floor(options.billableDaysPerYear ?? 210)));
  const expenses = Math.max(0, options.annualExpensesMad ?? 18_000);
  const solved = solveGrossFromNet(options.targetNetMonthlyMad, {
    dependents: options.dependents ?? 0,
    year,
  });
  const annualTargetNet = options.targetNetMonthlyMad * 12;
  const minDailyAe = (annualTargetNet + expenses + 3_600) / 0.99 / days;
  // SARL AU blended effective burden heuristic verified via bisection
  let lo = annualTargetNet;
  let hi = annualTargetNet * 2.5 + 100_000;
  for (let i = 0; i < 36; i++) {
    const mid = (lo + hi) / 2;
    const res = compareMoroccanRegimes({
      annualRevenueHtMad: mid,
      activity: "services",
      annualBusinessExpensesMad: expenses,
      dependents: options.dependents ?? 0,
      year,
    });
    const sarl = res.outcomes.find((o) => o.regime === "sarl_au")!;
    if (sarl.netAnnualTakeHomeMad < annualTargetNet) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const minDailySarl = (lo + hi) / 2 / days;
  return {
    targetNetMonthlyMad: roundMad(options.targetNetMonthlyMad),
    equivalentCdiGrossMonthlyMad: solved.grossMonthlyMad,
    equivalentCdiAnnualCostMad: solved.employer.totalCompanyCostMonthlyMad * 12,
    billableDaysPerYear: days,
    minDailyRateAeMad: roundMad(minDailyAe),
    minDailyRateSarlMad: roundMad(minDailySarl),
    recommendedDailyRateMad: roundMad(Math.max(minDailyAe, minDailySarl) * 1.15),
  };
}
