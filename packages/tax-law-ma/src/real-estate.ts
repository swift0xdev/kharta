import { getFiscalRulePack, roundMad, type FiscalYearPackId, type NotaryFeeBand } from "./rule-packs.js";

export type PropertyKind = "built_residential" | "built_commercial" | "terrain_nu" | "social_housing";

export interface PropertyAcquisitionInput {
  readonly priceMad: number;
  readonly kind?: PropertyKind;
  /** Loan principal if mortgaged (triggers mortgage registration duty). */
  readonly loanAmountMad?: number;
  /** Estimated number of deed pages for stamp duty (default 15). */
  readonly deedPages?: number;
  /** Optional custom filing/certificate disbursements (default 1,500 MAD). */
  readonly disbursementsMad?: number;
  readonly year?: FiscalYearPackId;
}

export interface PropertyAcquisitionResult {
  readonly priceMad: number;
  readonly kind: PropertyKind;
  readonly registrationDutyPct: number;
  readonly registrationDutyMad: number;
  readonly ancfccConservationMad: number;
  readonly notaryFeeHtMad: number;
  readonly notaryVatMad: number;
  readonly notaryTotalTtcMad: number;
  readonly mortgageDutyMad: number;
  readonly stampDutyMad: number;
  readonly disbursementsMad: number;
  readonly totalAcquisitionFeesMad: number;
  readonly totalFeesPctOfPrice: number;
  readonly grandTotalCashMad: number;
}

function computeNotaryHt(price: number, bands: readonly NotaryFeeBand[]): number {
  let prev = 0;
  let total = 0;
  for (const band of bands) {
    if (price <= prev) break;
    const upper = band.upToMad === null ? price : Math.min(price, band.upToMad);
    const slice = upper - prev;
    if (band.flatMad !== undefined && band.upToMad !== null) {
      total += band.flatMad;
    } else if (slice > 0) {
      total += slice * (band.ratePct / 100);
    }
    prev = upper;
  }
  return total;
}

/**
 * Estimate Moroccan notary, registration, ANCFCC Conservation Foncière,
 * stamp duty, and optional mortgage registration fees on property purchase.
 */
export function computeAcquisitionCosts(input: PropertyAcquisitionInput): PropertyAcquisitionResult {
  const pack = getFiscalRulePack(input.year ?? "2026");
  const rule = pack.realEstate;
  const price = Math.max(0, Number.isFinite(input.priceMad) ? input.priceMad : 0);
  const kind = input.kind ?? "built_residential";

  const regPct =
    kind === "terrain_nu"
      ? rule.registrationTerrainNuPct
      : kind === "social_housing"
        ? rule.registrationSocialHousingPct
        : rule.registrationStandardPct;

  const regDuty = price * (regPct / 100);
  const ancfcc = price > 0 ? price * (rule.ancfccRatePct / 100) + rule.ancfccFixedMad : 0;
  const notaryHt = price > 0 ? computeNotaryHt(price, pack.notaryFeeBands) : 0;
  const notaryVat = notaryHt * (rule.notaryVatPct / 100);
  const mortgage = Math.max(0, input.loanAmountMad ?? 0) * (rule.mortgageDutyPct / 100);
  const pages = Math.max(1, Math.floor(input.deedPages ?? 15));
  const stamp = price > 0 ? pages * rule.stampDutyPerPageMad : 0;
  const disbursements = price > 0 ? Math.max(0, input.disbursementsMad ?? 1_500) : 0;

  const totalFees = regDuty + ancfcc + notaryHt + notaryVat + mortgage + stamp + disbursements;

  return {
    priceMad: roundMad(price),
    kind,
    registrationDutyPct: regPct,
    registrationDutyMad: roundMad(regDuty),
    ancfccConservationMad: roundMad(ancfcc),
    notaryFeeHtMad: roundMad(notaryHt),
    notaryVatMad: roundMad(notaryVat),
    notaryTotalTtcMad: roundMad(notaryHt + notaryVat),
    mortgageDutyMad: roundMad(mortgage),
    stampDutyMad: roundMad(stamp),
    disbursementsMad: roundMad(disbursements),
    totalAcquisitionFeesMad: roundMad(totalFees),
    totalFeesPctOfPrice: price > 0 ? roundMad((totalFees / price) * 100) : 0,
    grandTotalCashMad: roundMad(price + totalFees),
  };
}

export interface TpiSaleInput {
  readonly purchasePriceMad: number;
  readonly salePriceMad: number;
  readonly yearsHeld: number;
  /** Optional revaluation coefficient (defaults to 1 + 0.02 * yearsHeld capped conservatively). */
  readonly revaluationCoefficient?: number;
  /** Override default 15% purchase/transfer expense allowance. */
  readonly documentedExpensesMad?: number;
  readonly isPrimaryResidence?: boolean;
  readonly isSocialHousing?: boolean;
  readonly year?: FiscalYearPackId;
}

export interface TpiSaleResult {
  readonly exempt: boolean;
  readonly exemptionReason: string | null;
  readonly adjustedPurchaseCostMad: number;
  readonly taxableGainMad: number;
  readonly theoreticalTpiMad: number;
  readonly minimumContributionMad: number;
  readonly payableTpiMad: number;
  readonly netProceedsMad: number;
}

/**
 * Estimate Moroccan TPI (Taxe sur les Profits Immobiliers) due on property resale.
 */
export function computeTpiResaleTax(input: TpiSaleInput): TpiSaleResult {
  const pack = getFiscalRulePack(input.year ?? "2026");
  const rule = pack.realEstate;
  const buy = Math.max(0, input.purchasePriceMad);
  const sell = Math.max(0, input.salePriceMad);
  const years = Math.max(0, input.yearsHeld);

  if (input.isPrimaryResidence && years >= rule.tpiPrimaryResidenceExemptYears) {
    return {
      exempt: true,
      exemptionReason: `Primary residence held ≥ ${rule.tpiPrimaryResidenceExemptYears} years (verify DGI utility/occupancy proof).`,
      adjustedPurchaseCostMad: roundMad(buy),
      taxableGainMad: 0,
      theoreticalTpiMad: 0,
      minimumContributionMad: 0,
      payableTpiMad: 0,
      netProceedsMad: roundMad(sell),
    };
  }
  if (input.isSocialHousing && years >= rule.tpiSocialExemptYears) {
    return {
      exempt: true,
      exemptionReason: `Social housing held ≥ ${rule.tpiSocialExemptYears} years.`,
      adjustedPurchaseCostMad: roundMad(buy),
      taxableGainMad: 0,
      theoreticalTpiMad: 0,
      minimumContributionMad: 0,
      payableTpiMad: 0,
      netProceedsMad: roundMad(sell),
    };
  }

  const coeff = input.revaluationCoefficient ?? Math.min(1.6, 1 + 0.02 * years);
  const expenseAllowance =
    input.documentedExpensesMad !== undefined
      ? Math.max(0, input.documentedExpensesMad)
      : buy * (rule.tpiDefaultExpenseAllowancePct / 100);

  const adjustedCost = (buy + expenseAllowance) * coeff;
  const gain = Math.max(0, sell - adjustedCost);
  const theoretical = gain * (rule.tpiRatePct / 100);
  const minContrib = sell * (rule.tpiMinOnSalePct / 100);
  const payable = Math.max(theoretical, minContrib);

  return {
    exempt: false,
    exemptionReason: null,
    adjustedPurchaseCostMad: roundMad(adjustedCost),
    taxableGainMad: roundMad(gain),
    theoreticalTpiMad: roundMad(theoretical),
    minimumContributionMad: roundMad(minContrib),
    payableTpiMad: roundMad(payable),
    netProceedsMad: roundMad(Math.max(0, sell - payable)),
  };
}

/** Standard Moroccan amortizing mortgage monthly payment & total interest summary. */
export function computeMortgageSchedule(params: {
  readonly principalMad: number;
  readonly annualRatePct: number;
  readonly years: number;
}): {
  readonly monthlyPaymentMad: number;
  readonly totalPaidMad: number;
  readonly totalInterestMad: number;
  readonly interestToPrincipalPct: number;
} {
  const p = Math.max(0, params.principalMad);
  const n = Math.max(1, Math.round(params.years * 12));
  const r = Math.max(0, params.annualRatePct) / 100 / 12;
  const monthly = r === 0 ? p / n : (p * r) / (1 - Math.pow(1 + r, -n));
  const totalPaid = monthly * n;
  const totalInterest = Math.max(0, totalPaid - p);
  return {
    monthlyPaymentMad: roundMad(monthly),
    totalPaidMad: roundMad(totalPaid),
    totalInterestMad: roundMad(totalInterest),
    interestToPrincipalPct: p > 0 ? roundMad((totalInterest / p) * 100) : 0,
  };
}
