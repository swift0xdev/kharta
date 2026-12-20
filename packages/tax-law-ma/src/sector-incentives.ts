/**
 * Moroccan Investment Charter (Charte de l'Investissement — Loi-cadre 03-22),
 * Company Incorporation Cost Estimator (SARL / SARL AU / AE),
 * and Customs Import Duty / Landed-Cost Simulator.
 */
import { roundMad } from "./rule-packs.js";

export type TerritoryBonusTier = "A" | "B" | "C";

export interface InvestmentIncentiveInput {
  readonly capexMad: number;
  readonly permanentJobsCreated: number;
  readonly regionCode: string; // "01".."12"
  readonly prioritySector?: boolean; // Renewables, Tech, Health, Auto, Aero, Tourism, Water
  readonly sustainableProject?: boolean; // Green water/energy efficiency bonus
  readonly femaleLeadershipOrQuota?: boolean;
  readonly localIntegrationPct?: number; // 0..100
}

export interface InvestmentIncentiveResult {
  readonly eligibleForMainScheme: boolean;
  readonly territoryTier: TerritoryBonusTier;
  readonly jobBonusPct: number;
  readonly territoryBonusPct: number;
  readonly genderBonusPct: number;
  readonly sustainabilityBonusPct: number;
  readonly integrationBonusPct: number;
  readonly prioritySectorBonusPct: number;
  readonly totalBonusPctRaw: number;
  readonly totalBonusPctCapped: number;
  readonly estimatedGrantMad: number;
  readonly netInvestorCapexMad: number;
  readonly notes: readonly string[];
}

// Indicative territorial bonus classification by province/region (Tier C = 15%, Tier B = 10%, Tier A = 0%)
const REGION_DEFAULT_TIER: Readonly<Record<string, TerritoryBonusTier>> = {
  "01": "B",
  "02": "C",
  "03": "B",
  "04": "A",
  "05": "C",
  "06": "A",
  "07": "B",
  "08": "C",
  "09": "B",
  "10": "C",
  "11": "C",
  "12": "C",
};

/**
 * Simulate indicative Moroccan Investment Charter (Loi-cadre 03-22) cash grants.
 * Threshold: ≥ 50M MAD investment OR ≥ 150 stable jobs (indicative main-scheme rule).
 * Total cumulated cash grant capped at 30% of eligible investment.
 */
export function estimateInvestmentCharterGrants(input: InvestmentIncentiveInput): InvestmentIncentiveResult {
  const capex = Math.max(0, input.capexMad);
  const jobs = Math.max(0, Math.floor(input.permanentJobsCreated));
  const eligible = capex >= 50_000_000 || jobs >= 150;

  const jobRatio = capex > 0 ? jobs / (capex / 1_000_000) : 0;
  let jobBonusPct = 0;
  if (jobRatio >= 3.0) jobBonusPct = 10;
  else if (jobRatio >= 1.5) jobBonusPct = 7;
  else if (jobRatio >= 0.8) jobBonusPct = 5;

  const tier = REGION_DEFAULT_TIER[input.regionCode] ?? "A";
  const territoryBonusPct = tier === "C" ? 15 : tier === "B" ? 10 : 0;
  const genderBonusPct = input.femaleLeadershipOrQuota ? 3 : 0;
  const sustainabilityBonusPct = input.sustainableProject ? 3 : 0;
  const integrationBonusPct = (input.localIntegrationPct ?? 0) >= 40 ? 3 : (input.localIntegrationPct ?? 0) >= 20 ? 1.5 : 0;
  const priorityBonusPct = input.prioritySector ? 5 : 0;

  const rawSum = jobBonusPct + territoryBonusPct + genderBonusPct + sustainabilityBonusPct + integrationBonusPct + priorityBonusPct;
  const capped = eligible ? Math.min(30, rawSum) : 0;
  const grant = eligible ? capex * (capped / 100) : 0;

  const notes: string[] = [];
  if (!eligible) {
    notes.push("Below standard main-scheme threshold (50M MAD CAPEX or 150 jobs). Check TPME/regional support schemes at your CRI.");
  } else {
    notes.push(`Region ${input.regionCode} indicative territorial tier: ${tier} (${territoryBonusPct}%).`);
    if (rawSum > 30) notes.push("Combined bonus exceeded 30% statutory cap — clamped to 30%.");
    notes.push("Final eligibility requires formal CRI / CNIC commission approval.");
  }

  return {
    eligibleForMainScheme: eligible,
    territoryTier: tier,
    jobBonusPct,
    territoryBonusPct,
    genderBonusPct,
    sustainabilityBonusPct,
    integrationBonusPct,
    prioritySectorBonusPct: priorityBonusPct,
    totalBonusPctRaw: roundMad(rawSum),
    totalBonusPctCapped: roundMad(capped),
    estimatedGrantMad: roundMad(grant),
    netInvestorCapexMad: roundMad(Math.max(0, capex - grant)),
    notes,
  };
}

export interface IncorporationCostResult {
  readonly legalForm: "AE" | "SARL_AU" | "SARL" | "SA";
  readonly steps: readonly { readonly item: string; readonly costMad: number }[];
  readonly totalEstimatedMad: number;
  readonly typicalDays: string;
}

/**
 * Estimate typical Moroccan company setup administrative & registration fees (indicative).
 */
export function estimateCompanySetupCost(
  legalForm: IncorporationCostResult["legalForm"],
  shareCapitalMad = 10_000,
  includeDomiciliationYear = true
): IncorporationCostResult {
  if (legalForm === "AE") {
    return {
      legalForm,
      steps: [
        { item: "Online registration (rn.ae.gov.ma)", costMad: 0 },
        { item: "CNSS/AMO TNS initial affiliation (recurring later)", costMad: 0 },
      ],
      totalEstimatedMad: 0,
      typicalDays: "3–10 business days",
    };
  }
  const steps: { readonly item: string; readonly costMad: number }[] = [
    { item: "Certificat négatif (OMPIC)", costMad: 230 },
    { item: "Registration duty (statuts / capital <= 500k exempt)", costMad: shareCapitalMad > 500_000 ? roundMad(shareCapitalMad * 0.005) : 0 },
    { item: "Tribunal de Commerce RC filing", costMad: 350 },
    { item: "Bulletin Officiel & journal d'annonces légales", costMad: 650 },
    { item: "Stamp duty & legalization copies", costMad: 250 },
  ];
  if (includeDomiciliationYear) {
    steps.push({ item: "Commercial domiciliation (indicative 12 months)", costMad: 3_000 });
  }
  steps.push({ item: "Chartered accountant setup fee (optional range)", costMad: legalForm === "SA" ? 12_000 : 3_500 });

  return {
    legalForm,
    steps,
    totalEstimatedMad: roundMad(steps.reduce((a, s) => a + s.costMad, 0)),
    typicalDays: legalForm === "SA" ? "15–30 business days" : "5–15 business days",
  };
}

export interface CustomsCategoryBand {
  readonly category: string;
  readonly hsExample: string;
  readonly dutyPct: number;
  readonly tpiPct: number; // Taxe Parafiscale à l'Importation (0.25%)
  readonly vatPct: number;
}

export const MOROCCO_CUSTOMS_BANDS: readonly CustomsCategoryBand[] = [
  { category: "Computers / IT Hardware", hsExample: "8471", dutyPct: 2.5, tpiPct: 0.25, vatPct: 20 },
  { category: "Smartphones / Telecom", hsExample: "8517", dutyPct: 2.5, tpiPct: 0.25, vatPct: 20 },
  { category: "Industrial Machinery", hsExample: "8479", dutyPct: 2.5, tpiPct: 0.25, vatPct: 20 },
  { category: "Apparel / Finished Textiles", hsExample: "6204", dutyPct: 40, tpiPct: 0.25, vatPct: 20 },
  { category: "Footwear", hsExample: "6403", dutyPct: 30, tpiPct: 0.25, vatPct: 20 },
  { category: "Cosmetics & Skincare", hsExample: "3304", dutyPct: 25, tpiPct: 0.25, vatPct: 20 },
  { category: "Solar Panels / Inverters", hsExample: "8541", dutyPct: 2.5, tpiPct: 0.25, vatPct: 20 },
  { category: "Books & Printed Education", hsExample: "4901", dutyPct: 0, tpiPct: 0, vatPct: 0 },
];
