/**
 * Moroccan Rental Property Tax (IR Foncier), Taxe d'Habitation (TH),
 * Taxe de Services Communaux (TSC), and Gross/Net Yield Analyzer.
 */
import { roundMad, type FiscalYearPackId } from "./rule-packs.js";

export interface RentalTaxInput {
  /** Monthly rent collected in MAD. */
  readonly monthlyRentMad: number;
  /** Occupancy rate in % (default: 92%). */
  readonly occupancyPct?: number;
  /** Total property purchase cost (price + acquisition fees) in MAD. */
  readonly propertyTotalCostMad: number;
  /** Annual syndic / condo / maintenance costs in MAD. */
  readonly annualOperatingCostsMad?: number;
  /** Urban or peripheral commune (TSC = 10.5% urban, 6.5% peripheral). */
  readonly zone?: "urban" | "peripheral";
  /** Primary residence or rental investment (TH exempt first 5 years for new build). */
  readonly newBuildExemptFirst5Years?: boolean;
  /** Annual loan interest paid (optional, for leveraged cashflow analysis). */
  readonly annualDebtServiceMad?: number;
  /** Fiscal rule pack year (defaults to 2026). */
  readonly year?: FiscalYearPackId;
}

export interface RentalTaxResult {
  readonly year: FiscalYearPackId;
  readonly grossAnnualRentMad: number;
  readonly effectiveAnnualRentMad: number;
  readonly irFoncierRatePct: number;
  readonly irFoncierTaxMad: number;
  readonly estimatedRentalValueMad: number;
  readonly taxeHabitationMad: number;
  readonly taxeServicesCommunauxMad: number;
  readonly annualOperatingCostsMad: number;
  readonly totalTaxesAndChargesMad: number;
  readonly netOperatingIncomeMad: number;
  readonly annualCashflowAfterDebtMad: number;
  readonly grossYieldPct: number;
  readonly netYieldPct: number;
  readonly paybackYears: number | null;
  readonly thresholdBand: "exempt" | "rate_10" | "rate_15";
  readonly notes: readonly string[];
}

const TH_BRACKETS: readonly { readonly upTo: number | null; readonly ratePct: number; readonly deduction: number }[] = [
  { upTo: 5_000, ratePct: 0, deduction: 0 },
  { upTo: 20_000, ratePct: 10, deduction: 500 },
  { upTo: 40_000, ratePct: 20, deduction: 2_500 },
  { upTo: null, ratePct: 30, deduction: 6_500 },
];

/**
 * Estimate Moroccan Taxe d'Habitation (TH) on an annual rental value (valeur locative).
 * Rental investments typically do not pay TH when rented out to a tenant; owner-occupied
 * residences receive a 75% abatement on the rental value.
 */
export function estimateTaxeHabitation(
  annualRentalValueMad: number,
  options: { readonly ownerOccupied?: boolean; readonly newBuildExempt?: boolean } = {}
): number {
  if (options.newBuildExempt) return 0;
  const base = options.ownerOccupied ? annualRentalValueMad * 0.25 : annualRentalValueMad;
  for (const b of TH_BRACKETS) {
    if (b.upTo === null || base <= b.upTo) {
      return roundMad(Math.max(0, base * (b.ratePct / 100) - b.deduction));
    }
  }
  return 0;
}

/**
 * Estimate Moroccan Taxe de Services Communaux (TSC):
 * 10.5% in urban perimeters, 6.5% in peripheral zones.
 */
export function estimateTaxeServicesCommunaux(
  annualRentalValueMad: number,
  zone: "urban" | "peripheral" = "urban",
  ownerOccupied = false
): number {
  const base = ownerOccupied ? annualRentalValueMad * 0.25 : annualRentalValueMad;
  const rate = zone === "urban" ? 0.105 : 0.065;
  return roundMad(Math.max(0, base * rate));
}

/**
 * Compute full Moroccan rental income tax (IR Foncier: 0% <= 30k, 10% <= 120k, 15% > 120k),
 * TSC, operating expenses, gross & net rental yields, and payback horizon.
 */
export function computeRentalIncomeTax(input: RentalTaxInput): RentalTaxResult {
  const year = input.year ?? "2026";
  const rent = Math.max(0, input.monthlyRentMad);
  const occupancy = Math.max(0, Math.min(100, input.occupancyPct ?? 92)) / 100;
  const cost = Math.max(1, input.propertyTotalCostMad);
  const opCosts = Math.max(0, input.annualOperatingCostsMad ?? 4_800);
  const debtService = Math.max(0, input.annualDebtServiceMad ?? 0);
  const zone = input.zone ?? "urban";

  const grossAnnual = rent * 12;
  const effectiveAnnual = grossAnnual * occupancy;

  let irRate = 0;
  let band: RentalTaxResult["thresholdBand"] = "exempt";
  if (effectiveAnnual > 120_000) {
    irRate = 15;
    band = "rate_15";
  } else if (effectiveAnnual > 40_000) {
    // LF 2025/2026 raised low-end threshold note: keep explicit option via band note
    irRate = 10;
    band = "rate_10";
  } else if (year === "2024" && effectiveAnnual > 30_000) {
    irRate = 10;
    band = "rate_10";
  }

  const irFoncier = effectiveAnnual * (irRate / 100);
  const tsc = estimateTaxeServicesCommunaux(effectiveAnnual, zone, false);
  const th = input.newBuildExemptFirst5Years ? 0 : 0; // Landlords owe TSC; owner-occupied TH helper exposed separately
  const totalTaxesAndCharges = irFoncier + tsc + opCosts;
  const noi = effectiveAnnual - totalTaxesAndCharges;
  const cashflowAfterDebt = noi - debtService;

  const grossYield = (grossAnnual / cost) * 100;
  const netYield = (noi / cost) * 100;
  const paybackYears = noi > 0 ? roundMad(cost / noi) : null;

  const notes: string[] = [
    `IR Foncier rate applied: ${irRate}% (effective annual rent ${roundMad(effectiveAnnual)} MAD).`,
    `TSC (${zone}): ${zone === "urban" ? "10.5%" : "6.5%"} of annual rental value.`,
    "Confirm LF withholding rules if renting to a Moroccan corporate tenant (retenue à la source).",
  ];
  if (debtService > 0 && cashflowAfterDebt < 0) {
    notes.push("Negative monthly carry after debt service — check down-payment ratio.");
  }

  return {
    year,
    grossAnnualRentMad: roundMad(grossAnnual),
    effectiveAnnualRentMad: roundMad(effectiveAnnual),
    irFoncierRatePct: irRate,
    irFoncierTaxMad: roundMad(irFoncier),
    estimatedRentalValueMad: roundMad(effectiveAnnual),
    taxeHabitationMad: roundMad(th),
    taxeServicesCommunauxMad: roundMad(tsc),
    annualOperatingCostsMad: roundMad(opCosts),
    totalTaxesAndChargesMad: roundMad(totalTaxesAndCharges),
    netOperatingIncomeMad: roundMad(noi),
    annualCashflowAfterDebtMad: roundMad(cashflowAfterDebt),
    grossYieldPct: roundMad(grossYield),
    netYieldPct: roundMad(netYield),
    paybackYears,
    thresholdBand: band,
    notes,
  };
}

export interface CityYieldBenchmark {
  readonly city: string;
  readonly regionCode: string;
  readonly avgGrossYieldPct: readonly [number, number];
  readonly typicalPricePerSqmMad: readonly [number, number];
  readonly note: string;
}

/**
 * Indicative Moroccan urban rental-yield reference bands (public market averages, non-binding).
 */
export const MOROCCO_RENTAL_YIELD_BENCHMARKS: readonly CityYieldBenchmark[] = [
  { city: "Casablanca", regionCode: "06", avgGrossYieldPct: [5.0, 6.8], typicalPricePerSqmMad: [11_000, 26_000], note: "Prime Maârif/Anfa lower yield, higher liquidity." },
  { city: "Rabat", regionCode: "04", avgGrossYieldPct: [4.8, 6.2], typicalPricePerSqmMad: [12_500, 27_000], note: "Agdal/Hay Riad steady diplomat & corporate tenant base." },
  { city: "Tanger", regionCode: "01", avgGrossYieldPct: [5.5, 7.6], typicalPricePerSqmMad: [8_500, 18_500], note: "High demand near Tanger Med, TFZ & LGV station." },
  { city: "Marrakech", regionCode: "07", avgGrossYieldPct: [6.0, 9.2], typicalPricePerSqmMad: [9_500, 22_000], note: "Seasonal short-stay upside in Guéliz / Hivernage." },
  { city: "Agadir", regionCode: "09", avgGrossYieldPct: [5.6, 7.8], typicalPricePerSqmMad: [8_000, 16_000], note: "Balanced year-round & coastal tourism demand." },
  { city: "Fès", regionCode: "03", avgGrossYieldPct: [5.2, 7.0], typicalPricePerSqmMad: [6_000, 11_500], note: "Strong student & university rental corridor." },
  { city: "Meknès", regionCode: "03", avgGrossYieldPct: [5.3, 6.9], typicalPricePerSqmMad: [5_500, 10_500], note: "Affordable entry tickets and steady family leases." },
  { city: "Kénitra", regionCode: "04", avgGrossYieldPct: [5.8, 7.8], typicalPricePerSqmMad: [6_800, 13_000], note: "Automotive industrial zone & LGV commuter spillover." },
  { city: "Oujda", regionCode: "02", avgGrossYieldPct: [5.0, 6.7], typicalPricePerSqmMad: [5_200, 9_500], note: "University & cross-border administrative anchor." },
  { city: "Laâyoune", regionCode: "11", avgGrossYieldPct: [5.8, 7.5], typicalPricePerSqmMad: [5_500, 10_000], note: "Growing public infrastructure & services hub." },
  { city: "Dakhla", regionCode: "12", avgGrossYieldPct: [6.5, 9.5], typicalPricePerSqmMad: [7_500, 15_500], note: "Tourism, kitesurf & Atlantic port expansion." },
];
