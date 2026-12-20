import { getFiscalRulePack, roundMad, type FiscalYearPackId } from "./rule-packs.js";

export interface CorporateIsInput {
  readonly annualRevenueHtMad: number;
  readonly taxableProfitMad: number;
  readonly year?: FiscalYearPackId;
  /** Financial / bank / insurance sector applies 40% convergence ceiling. */
  readonly financialSector?: boolean;
  /** Essential commodities (flour, sugar, oil, fuel) apply 0.15% Cotisation Minimale. */
  readonly essentialCommodities?: boolean;
  /** First 36 months of activity exempt new companies from Cotisation Minimale. */
  readonly exemptFirst36Months?: boolean;
  /** Optional dividend payout ratio of after-tax profit (0..100%). */
  readonly dividendPayoutPct?: number;
}

export interface CorporateIsResult {
  readonly year: FiscalYearPackId;
  readonly taxableProfitMad: number;
  readonly isRatePct: number;
  readonly theoreticalIsMad: number;
  readonly cotisationMinimaleMad: number;
  readonly payableIsMad: number;
  readonly appliedRegime: "IS" | "COTISATION_MINIMALE" | "EXEMPT_LOSS";
  readonly quarterlyAcompteMad: number;
  readonly profitAfterIsMad: number;
  readonly effectiveTaxOnRevenuePct: number;
  readonly dividendGrossMad: number;
  readonly dividendWhtPct: number;
  readonly dividendWhtMad: number;
  readonly dividendNetMad: number;
  readonly quarterlySchedule: readonly { readonly quarter: string; readonly dueDateHint: string; readonly amountMad: number }[];
}

export function computeCorporateIs(input: CorporateIsInput): CorporateIsResult {
  const pack = getFiscalRulePack(input.year ?? "2026");
  const revenue = Math.max(0, input.annualRevenueHtMad);
  const profit = Math.max(0, input.taxableProfitMad);

  let isRatePct = pack.isBrackets[0]!.ratePct;
  if (input.financialSector) {
    isRatePct = 40;
  } else {
    for (const step of pack.isBrackets) {
      if (profit >= step.minProfitMad && (step.maxProfitMad === null || profit <= step.maxProfitMad)) {
        isRatePct = step.ratePct;
        break;
      }
    }
  }

  const theoreticalIs = profit * (isRatePct / 100);
  const cmRate = input.essentialCommodities ? pack.isCotisationMinimaleEssentialPct : pack.isCotisationMinimaleStandardPct;
  const cotisationMinimale = input.exemptFirst36Months
    ? 0
    : Math.max(pack.isCotisationMinimaleFloorMad, revenue * (cmRate / 100));

  let payableIs = Math.max(theoreticalIs, cotisationMinimale);
  let appliedRegime: CorporateIsResult["appliedRegime"] =
    theoreticalIs >= cotisationMinimale ? "IS" : "COTISATION_MINIMALE";
  if (profit === 0 && input.exemptFirst36Months) {
    payableIs = 0;
    appliedRegime = "EXEMPT_LOSS";
  }

  const acompte = payableIs / 4;
  const afterIs = Math.max(0, profit - payableIs);
  const payoutPct = Math.max(0, Math.min(100, input.dividendPayoutPct ?? 0));
  const divGross = afterIs * (payoutPct / 100);
  const divWht = divGross * (pack.dividendWhtPct / 100);

  return {
    year: pack.id,
    taxableProfitMad: roundMad(profit),
    isRatePct,
    theoreticalIsMad: roundMad(theoreticalIs),
    cotisationMinimaleMad: roundMad(cotisationMinimale),
    payableIsMad: roundMad(payableIs),
    appliedRegime,
    quarterlyAcompteMad: roundMad(acompte),
    profitAfterIsMad: roundMad(afterIs),
    effectiveTaxOnRevenuePct: revenue > 0 ? roundMad((payableIs / revenue) * 100) : 0,
    dividendGrossMad: roundMad(divGross),
    dividendWhtPct: pack.dividendWhtPct,
    dividendWhtMad: roundMad(divWht),
    dividendNetMad: roundMad(divGross - divWht),
    quarterlySchedule: [
      { quarter: "Acompte 1", dueDateHint: "31 Mar", amountMad: roundMad(acompte) },
      { quarter: "Acompte 2", dueDateHint: "30 Jun", amountMad: roundMad(acompte) },
      { quarter: "Acompte 3", dueDateHint: "30 Sep", amountMad: roundMad(acompte) },
      { quarter: "Acompte 4", dueDateHint: "31 Dec", amountMad: roundMad(acompte) },
    ],
  };
}

export interface AutoEntrepreneurInput {
  readonly activity: "services" | "commerce_industry";
  readonly quarterlyRevenuesMad: readonly [number, number, number, number];
  /** Largest single-client annual revenue in MAD (triggers 30% withholding alert above 80k). */
  readonly largestClientAnnualMad?: number;
  readonly year?: FiscalYearPackId;
}

export interface AutoEntrepreneurResult {
  readonly year: FiscalYearPackId;
  readonly activity: "services" | "commerce_industry";
  readonly annualRevenueMad: number;
  readonly annualCapMad: number;
  readonly utilizationPct: number;
  readonly taxRatePct: number;
  readonly quarterlyTaxMad: readonly number[];
  readonly totalAnnualTaxMad: number;
  readonly singleClientExcessMad: number;
  readonly singleClientWhtMad: number;
  readonly netAfterTaxMad: number;
  readonly exceedsCap: boolean;
  readonly alerts: readonly string[];
}

export function computeAutoEntrepreneurTax(input: AutoEntrepreneurInput): AutoEntrepreneurResult {
  const pack = getFiscalRulePack(input.year ?? "2026");
  const rule = pack.autoEntrepreneur;
  const isServices = input.activity === "services";
  const cap = isServices ? rule.servicesAnnualCapMad : rule.commerceIndustryAnnualCapMad;
  const rate = isServices ? rule.servicesRatePct : rule.commerceIndustryRatePct;
  const qRevs = input.quarterlyRevenuesMad.map((v) => Math.max(0, Number.isFinite(v) ? v : 0));
  const annual = qRevs.reduce((s, v) => s + v, 0);
  const qTax = qRevs.map((v) => roundMad(v * (rate / 100)));
  const totalTax = qTax.reduce((s, v) => s + v, 0);

  const clientMax = Math.max(0, input.largestClientAnnualMad ?? 0);
  const excess = Math.max(0, clientMax - rule.singleClientAnnualCapMad);
  const wht = excess * (rule.singleClientExcessWhtPct / 100);

  const alerts: string[] = [];
  if (annual > cap) {
    alerts.push(
      `Revenue (${roundMad(annual).toLocaleString("en-US")} MAD) exceeds the ${cap.toLocaleString("en-US")} MAD Auto-Entrepreneur ceiling — plan SARL AU / SAS migration if repeated.`
    );
  }
  if (excess > 0) {
    alerts.push(
      `Single-client revenue exceeds ${rule.singleClientAnnualCapMad.toLocaleString("en-US")} MAD: excess ${roundMad(excess).toLocaleString("en-US")} MAD triggers ${rule.singleClientExcessWhtPct}% source withholding (LF 2023+ rule).`
    );
  }
  if (annual === 0) {
    alerts.push("Zero-revenue quarters still require mandatory declarations (nil filing) before the quarterly deadline.");
  }

  return {
    year: pack.id,
    activity: input.activity,
    annualRevenueMad: roundMad(annual),
    annualCapMad: cap,
    utilizationPct: roundMad((annual / cap) * 100),
    taxRatePct: rate,
    quarterlyTaxMad: qTax,
    totalAnnualTaxMad: roundMad(totalTax),
    singleClientExcessMad: roundMad(excess),
    singleClientWhtMad: roundMad(wht),
    netAfterTaxMad: roundMad(Math.max(0, annual - totalTax - wht)),
    exceedsCap: annual > cap,
    alerts,
  };
}

export interface TvaLedgerEntry {
  readonly kind: "sale" | "purchase";
  readonly amountHtMad: number;
  readonly tvaRatePct: number;
  readonly recoverable?: boolean;
  readonly label?: string;
}

export interface TvaLedgerSummary {
  readonly collectedTvaMad: number;
  readonly recoverableTvaMad: number;
  readonly nonRecoverableTvaMad: number;
  readonly prorataPct: number;
  readonly proratedDeductibleTvaMad: number;
  readonly tvaPayableMad: number;
  readonly tvaCreditCarryForwardMad: number;
  readonly salesHtMad: number;
  readonly purchasesHtMad: number;
}

export function computeTvaLedger(
  entries: readonly TvaLedgerEntry[],
  prorataPct = 100
): TvaLedgerSummary {
  const prorata = Math.max(0, Math.min(100, Number.isFinite(prorataPct) ? prorataPct : 100));
  let collected = 0;
  let recoverable = 0;
  let nonRecoverable = 0;
  let salesHt = 0;
  let purchasesHt = 0;

  for (const e of entries) {
    const ht = Math.max(0, Number.isFinite(e.amountHtMad) ? e.amountHtMad : 0);
    const rate = Math.max(0, Number.isFinite(e.tvaRatePct) ? e.tvaRatePct : 0);
    const tva = ht * (rate / 100);
    if (e.kind === "sale") {
      salesHt += ht;
      collected += tva;
    } else {
      purchasesHt += ht;
      if (e.recoverable === false) nonRecoverable += tva;
      else recoverable += tva;
    }
  }

  const proratedDed = recoverable * (prorata / 100);
  const diff = collected - proratedDed;

  return {
    collectedTvaMad: roundMad(collected),
    recoverableTvaMad: roundMad(recoverable),
    nonRecoverableTvaMad: roundMad(nonRecoverable),
    prorataPct: prorata,
    proratedDeductibleTvaMad: roundMad(proratedDed),
    tvaPayableMad: diff > 0 ? roundMad(diff) : 0,
    tvaCreditCarryForwardMad: diff < 0 ? roundMad(-diff) : 0,
    salesHtMad: roundMad(salesHt),
    purchasesHtMad: roundMad(purchasesHt),
  };
}

export function estimateTaxeProfessionnelle(params: {
  readonly annualRentalValueMad: number;
  readonly activityClass: "C1" | "C2" | "C3";
  readonly firstFiveYearsExempt?: boolean;
  readonly year?: FiscalYearPackId;
}): {
  readonly ratePct: number;
  readonly annualTaxMad: number;
  readonly exempt: boolean;
} {
  const pack = getFiscalRulePack(params.year ?? "2026");
  const rate = pack.taxeProfessionnelleClassRatesPct[params.activityClass];
  if (params.firstFiveYearsExempt) {
    return { ratePct: rate, annualTaxMad: 0, exempt: true };
  }
  return {
    ratePct: rate,
    annualTaxMad: roundMad(Math.max(0, params.annualRentalValueMad) * (rate / 100)),
    exempt: false,
  };
}
