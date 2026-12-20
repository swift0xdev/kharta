/**
 * Versioned Moroccan CGI & Social Contribution Rule Packs (2024, 2025, 2026).
 *
 * Notice: Statutory figures evolve with each Loi de Finances. Every pack is
 * explicit, inspectable, and overridable by accountants/auditors without
 * hiding magic constants inside calculation routines.
 */

export type FiscalYearPackId = "2024" | "2025" | "2026";

export interface TaxBracket {
  readonly upToMad: number | null; // null = unbounded top bracket
  readonly ratePct: number;
  readonly deductionMad: number; // somme à déduire (annual)
}

export interface ProgressiveIsStep {
  readonly minProfitMad: number;
  readonly maxProfitMad: number | null;
  readonly ratePct: number;
  readonly label: string;
}

export interface SocialRates {
  readonly cnssEmployeePct: number;
  readonly cnssSalaryCapMad: number;
  readonly cnssFamilyAllowanceEmployerPct: number;
  readonly cnssSocialBenefitsEmployerPct: number;
  readonly cnssIpeEmployeePct: number;
  readonly cnssIpeEmployerPct: number;
  readonly amoEmployeePct: number;
  readonly amoEmployerBasePct: number;
  readonly amoSolidarityEmployerPct: number;
  readonly tfpEmployerPct: number; // Taxe de Formation Professionnelle
  readonly cimrDefaultEmployeePct: number;
  readonly cimrDefaultEmployerPct: number;
}

export interface AutoEntrepreneurRule {
  readonly servicesAnnualCapMad: number;
  readonly commerceIndustryAnnualCapMad: number;
  readonly servicesRatePct: number;
  readonly commerceIndustryRatePct: number;
  readonly singleClientAnnualCapMad: number; // Loi de Finances 2023+ withholding trigger
  readonly singleClientExcessWhtPct: number;
  readonly minimumFilingMonthsPerYear: number;
}

export interface RealEstateRule {
  readonly registrationStandardPct: number;
  readonly registrationTerrainNuPct: number;
  readonly registrationSocialHousingPct: number;
  readonly ancfccRatePct: number;
  readonly ancfccFixedMad: number;
  readonly mortgageDutyPct: number;
  readonly notaryVatPct: number;
  readonly stampDutyPerPageMad: number;
  readonly tpiRatePct: number;
  readonly tpiMinOnSalePct: number;
  readonly tpiPrimaryResidenceExemptYears: number;
  readonly tpiSocialExemptYears: number;
  readonly tpiDefaultExpenseAllowancePct: number;
}

export interface NotaryFeeBand {
  readonly upToMad: number | null;
  readonly ratePct: number;
  readonly flatMad?: number;
}

export interface MoroccanFiscalRulePack {
  readonly id: FiscalYearPackId;
  readonly label: string;
  readonly sourceNote: string;
  readonly smigHourlyMad: number;
  readonly smigMonthlyApproxMad: number;
  readonly irAnnualBrackets: readonly TaxBracket[];
  readonly irProfessionalExpenseLowThresholdAnnualMad: number;
  readonly irProfessionalExpenseLowRatePct: number;
  readonly irProfessionalExpenseHighRatePct: number;
  readonly irProfessionalExpenseAnnualCapMad: number;
  readonly irFamilyDeductionPerDependentAnnualMad: number;
  readonly irMaxDependents: number;
  readonly irLoanInterestCapPctOfNet: number;
  readonly social: SocialRates;
  readonly isBrackets: readonly ProgressiveIsStep[];
  readonly isCotisationMinimaleStandardPct: number;
  readonly isCotisationMinimaleEssentialPct: number;
  readonly isCotisationMinimaleFloorMad: number;
  readonly dividendWhtPct: number;
  readonly vatRatesPct: readonly number[];
  readonly vatStandardPct: number;
  readonly autoEntrepreneur: AutoEntrepreneurRule;
  readonly realEstate: RealEstateRule;
  readonly notaryFeeBands: readonly NotaryFeeBand[];
  readonly taxeProfessionnelleClassRatesPct: Readonly<Record<"C1" | "C2" | "C3", number>>;
}

export const MOROCCO_NOTARY_FEE_BANDS: readonly NotaryFeeBand[] = [
  { upToMad: 300_000, ratePct: 0, flatMad: 4_000 },
  { upToMad: 1_000_000, ratePct: 1.5 },
  { upToMad: 5_000_000, ratePct: 1.25 },
  { upToMad: 10_000_000, ratePct: 0.75 },
  { upToMad: null, ratePct: 0.5 },
];

/**
 * Loi de Finances 2023 introduced 4-year IS rate convergence toward:
 * - 20% for net profit < 100M MAD
 * - 35% for net profit >= 100M MAD
 * - 40% for banks, insurers & BAM/CDG-tier credit institutions (handled via override).
 */
export const FISCAL_RULE_PACKS: Readonly<Record<FiscalYearPackId, MoroccanFiscalRulePack>> = {
  "2024": {
    id: "2024",
    label: "Morocco CGI — Loi de Finances 2024",
    sourceNote: "Reference LF 2024 schedule; confirm special sector incentives or tax rulings with a chartered accountant.",
    smigHourlyMad: 16.29,
    smigMonthlyApproxMad: 3_111.39,
    irAnnualBrackets: [
      { upToMad: 30_000, ratePct: 0, deductionMad: 0 },
      { upToMad: 50_000, ratePct: 10, deductionMad: 3_000 },
      { upToMad: 60_000, ratePct: 20, deductionMad: 8_000 },
      { upToMad: 80_000, ratePct: 30, deductionMad: 14_000 },
      { upToMad: 180_000, ratePct: 34, deductionMad: 17_200 },
      { upToMad: null, ratePct: 38, deductionMad: 24_400 },
    ],
    irProfessionalExpenseLowThresholdAnnualMad: 78_000,
    irProfessionalExpenseLowRatePct: 35,
    irProfessionalExpenseHighRatePct: 25,
    irProfessionalExpenseAnnualCapMad: 35_000,
    irFamilyDeductionPerDependentAnnualMad: 360,
    irMaxDependents: 6,
    irLoanInterestCapPctOfNet: 10,
    social: {
      cnssEmployeePct: 4.29,
      cnssSalaryCapMad: 6_000,
      cnssFamilyAllowanceEmployerPct: 6.4,
      cnssSocialBenefitsEmployerPct: 8.6,
      cnssIpeEmployeePct: 0.19,
      cnssIpeEmployerPct: 0.38,
      amoEmployeePct: 2.26,
      amoEmployerBasePct: 2.26,
      amoSolidarityEmployerPct: 1.85,
      tfpEmployerPct: 1.6,
      cimrDefaultEmployeePct: 3.0,
      cimrDefaultEmployerPct: 3.9,
    },
    isBrackets: [
      { minProfitMad: 0, maxProfitMad: 300_000, ratePct: 15, label: "≤ 300k MAD (2024 convergence)" },
      { minProfitMad: 300_000, maxProfitMad: 1_000_000, ratePct: 20, label: "300k–1M MAD" },
      { minProfitMad: 1_000_000, maxProfitMad: 100_000_000, ratePct: 25.5, label: "1M–100M MAD (2024 convergence)" },
      { minProfitMad: 100_000_000, maxProfitMad: null, ratePct: 33.5, label: "≥ 100M MAD (2024 convergence)" },
    ],
    isCotisationMinimaleStandardPct: 0.25,
    isCotisationMinimaleEssentialPct: 0.15,
    isCotisationMinimaleFloorMad: 3_000,
    dividendWhtPct: 12.5,
    vatRatesPct: [0, 7, 10, 14, 20],
    vatStandardPct: 20,
    autoEntrepreneur: {
      servicesAnnualCapMad: 200_000,
      commerceIndustryAnnualCapMad: 500_000,
      servicesRatePct: 1.0,
      commerceIndustryRatePct: 0.5,
      singleClientAnnualCapMad: 80_000,
      singleClientExcessWhtPct: 30,
      minimumFilingMonthsPerYear: 4,
    },
    realEstate: {
      registrationStandardPct: 4.0,
      registrationTerrainNuPct: 5.0,
      registrationSocialHousingPct: 3.0,
      ancfccRatePct: 1.5,
      ancfccFixedMad: 100,
      mortgageDutyPct: 1.5,
      notaryVatPct: 10,
      stampDutyPerPageMad: 20,
      tpiRatePct: 20,
      tpiMinOnSalePct: 3,
      tpiPrimaryResidenceExemptYears: 5,
      tpiSocialExemptYears: 4,
      tpiDefaultExpenseAllowancePct: 15,
    },
    notaryFeeBands: MOROCCO_NOTARY_FEE_BANDS,
    taxeProfessionnelleClassRatesPct: { C1: 30, C2: 20, C3: 10 },
  },

  "2025": {
    id: "2025",
    label: "Morocco CGI — Loi de Finances 2025",
    sourceNote: "LF 2025 reformed IR scale (40k MAD exempt, 37% top rate, 500 MAD/dependent deduction).",
    smigHourlyMad: 17.1,
    smigMonthlyApproxMad: 3_266.1,
    irAnnualBrackets: [
      { upToMad: 40_000, ratePct: 0, deductionMad: 0 },
      { upToMad: 60_000, ratePct: 10, deductionMad: 4_000 },
      { upToMad: 80_000, ratePct: 20, deductionMad: 10_000 },
      { upToMad: 100_000, ratePct: 30, deductionMad: 18_000 },
      { upToMad: 180_000, ratePct: 34, deductionMad: 22_000 },
      { upToMad: null, ratePct: 37, deductionMad: 27_400 },
    ],
    irProfessionalExpenseLowThresholdAnnualMad: 78_000,
    irProfessionalExpenseLowRatePct: 35,
    irProfessionalExpenseHighRatePct: 25,
    irProfessionalExpenseAnnualCapMad: 35_000,
    irFamilyDeductionPerDependentAnnualMad: 500,
    irMaxDependents: 6,
    irLoanInterestCapPctOfNet: 10,
    social: {
      cnssEmployeePct: 4.29,
      cnssSalaryCapMad: 6_000,
      cnssFamilyAllowanceEmployerPct: 6.4,
      cnssSocialBenefitsEmployerPct: 8.6,
      cnssIpeEmployeePct: 0.19,
      cnssIpeEmployerPct: 0.38,
      amoEmployeePct: 2.26,
      amoEmployerBasePct: 2.26,
      amoSolidarityEmployerPct: 1.85,
      tfpEmployerPct: 1.6,
      cimrDefaultEmployeePct: 3.0,
      cimrDefaultEmployerPct: 3.9,
    },
    isBrackets: [
      { minProfitMad: 0, maxProfitMad: 300_000, ratePct: 17.5, label: "≤ 300k MAD (2025 convergence)" },
      { minProfitMad: 300_000, maxProfitMad: 1_000_000, ratePct: 20, label: "300k–1M MAD" },
      { minProfitMad: 1_000_000, maxProfitMad: 100_000_000, ratePct: 22.75, label: "1M–100M MAD (2025 convergence)" },
      { minProfitMad: 100_000_000, maxProfitMad: null, ratePct: 34.25, label: "≥ 100M MAD (2025 convergence)" },
    ],
    isCotisationMinimaleStandardPct: 0.25,
    isCotisationMinimaleEssentialPct: 0.15,
    isCotisationMinimaleFloorMad: 3_000,
    dividendWhtPct: 11.25,
    vatRatesPct: [0, 10, 20],
    vatStandardPct: 20,
    autoEntrepreneur: {
      servicesAnnualCapMad: 200_000,
      commerceIndustryAnnualCapMad: 500_000,
      servicesRatePct: 1.0,
      commerceIndustryRatePct: 0.5,
      singleClientAnnualCapMad: 80_000,
      singleClientExcessWhtPct: 30,
      minimumFilingMonthsPerYear: 4,
    },
    realEstate: {
      registrationStandardPct: 4.0,
      registrationTerrainNuPct: 5.0,
      registrationSocialHousingPct: 3.0,
      ancfccRatePct: 1.5,
      ancfccFixedMad: 100,
      mortgageDutyPct: 1.5,
      notaryVatPct: 10,
      stampDutyPerPageMad: 20,
      tpiRatePct: 20,
      tpiMinOnSalePct: 3,
      tpiPrimaryResidenceExemptYears: 5,
      tpiSocialExemptYears: 4,
      tpiDefaultExpenseAllowancePct: 15,
    },
    notaryFeeBands: MOROCCO_NOTARY_FEE_BANDS,
    taxeProfessionnelleClassRatesPct: { C1: 30, C2: 20, C3: 10 },
  },

  "2026": {
    id: "2026",
    label: "Morocco CGI — Loi de Finances 2026 (Target Convergence)",
    sourceNote: "LF 2026 full convergence pack (IS 20% / 35%, dividend WHT 10%, IR 40k exempt / 37% top). Always verify final published DGI circular.",
    smigHourlyMad: 17.92,
    smigMonthlyApproxMad: 3_422.72,
    irAnnualBrackets: [
      { upToMad: 40_000, ratePct: 0, deductionMad: 0 },
      { upToMad: 60_000, ratePct: 10, deductionMad: 4_000 },
      { upToMad: 80_000, ratePct: 20, deductionMad: 10_000 },
      { upToMad: 100_000, ratePct: 30, deductionMad: 18_000 },
      { upToMad: 180_000, ratePct: 34, deductionMad: 22_000 },
      { upToMad: null, ratePct: 37, deductionMad: 27_400 },
    ],
    irProfessionalExpenseLowThresholdAnnualMad: 78_000,
    irProfessionalExpenseLowRatePct: 35,
    irProfessionalExpenseHighRatePct: 25,
    irProfessionalExpenseAnnualCapMad: 35_000,
    irFamilyDeductionPerDependentAnnualMad: 500,
    irMaxDependents: 6,
    irLoanInterestCapPctOfNet: 10,
    social: {
      cnssEmployeePct: 4.29,
      cnssSalaryCapMad: 6_000,
      cnssFamilyAllowanceEmployerPct: 6.4,
      cnssSocialBenefitsEmployerPct: 8.6,
      cnssIpeEmployeePct: 0.19,
      cnssIpeEmployerPct: 0.38,
      amoEmployeePct: 2.26,
      amoEmployerBasePct: 2.26,
      amoSolidarityEmployerPct: 1.85,
      tfpEmployerPct: 1.6,
      cimrDefaultEmployeePct: 3.0,
      cimrDefaultEmployerPct: 3.9,
    },
    isBrackets: [
      { minProfitMad: 0, maxProfitMad: 100_000_000, ratePct: 20, label: "< 100M MAD (2026 unified rate)" },
      { minProfitMad: 100_000_000, maxProfitMad: null, ratePct: 35, label: "≥ 100M MAD (2026 unified rate)" },
    ],
    isCotisationMinimaleStandardPct: 0.25,
    isCotisationMinimaleEssentialPct: 0.15,
    isCotisationMinimaleFloorMad: 3_000,
    dividendWhtPct: 10.0,
    vatRatesPct: [0, 10, 20],
    vatStandardPct: 20,
    autoEntrepreneur: {
      servicesAnnualCapMad: 200_000,
      commerceIndustryAnnualCapMad: 500_000,
      servicesRatePct: 1.0,
      commerceIndustryRatePct: 0.5,
      singleClientAnnualCapMad: 80_000,
      singleClientExcessWhtPct: 30,
      minimumFilingMonthsPerYear: 4,
    },
    realEstate: {
      registrationStandardPct: 4.0,
      registrationTerrainNuPct: 5.0,
      registrationSocialHousingPct: 3.0,
      ancfccRatePct: 1.5,
      ancfccFixedMad: 100,
      mortgageDutyPct: 1.5,
      notaryVatPct: 10,
      stampDutyPerPageMad: 20,
      tpiRatePct: 20,
      tpiMinOnSalePct: 3,
      tpiPrimaryResidenceExemptYears: 5,
      tpiSocialExemptYears: 4,
      tpiDefaultExpenseAllowancePct: 15,
    },
    notaryFeeBands: MOROCCO_NOTARY_FEE_BANDS,
    taxeProfessionnelleClassRatesPct: { C1: 30, C2: 20, C3: 10 },
  },
};

export function getFiscalRulePack(year: FiscalYearPackId = "2026"): MoroccanFiscalRulePack {
  return FISCAL_RULE_PACKS[year];
}

export function roundMad(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
