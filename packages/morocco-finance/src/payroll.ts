import { centimesToMad, madToCentimes } from "./tva.js";

export interface TaxBracket {
  /** Upper annual bound in MAD (Infinity for top bracket). */
  upToMad: number;
  /** Marginal rate percentage (e.g. 10, 20, 30, 34, 37). */
  ratePct: number;
  /** Fixed annual deduction in MAD. */
  deductionMad: number;
}

/**
 * Explicitly parameterized payroll rule pack.
 * Callers supply the active Loi de Finances decree parameters so numbers never silently go stale.
 */
export interface PayrollRuleSet {
  label: string;
  cnssEmployeeRatePct: number;
  cnssSalaryCapMad: number;
  amoEmployeeRatePct: number;
  professionalExpenseRatePct: number;
  professionalExpenseAnnualCapMad: number;
  familyDeductionPerDependentAnnualMad: number;
  maxDependents: number;
  irAnnualBrackets: readonly TaxBracket[];
}

export interface PayrollResult {
  ruleSetLabel: string;
  grossMonthlyMad: number;
  cnssEmployeeMad: number;
  amoEmployeeMad: number;
  professionalExpenseMad: number;
  taxableMonthlyMad: number;
  irGrossMonthlyMad: number;
  familyDeductionMonthlyMad: number;
  irNetMonthlyMad: number;
  netMonthlyMad: number;
  effectiveTaxRatePct: number;
}

/** Compute deterministic monthly net salary given an explicit `PayrollRuleSet`. */
export function computeMonthlyPayroll(
  grossMonthlyMad: number,
  rules: PayrollRuleSet,
  dependents = 0
): PayrollResult {
  const grossC = madToCentimes(Math.max(0, grossMonthlyMad));
  const cnssBaseC = Math.min(grossC, madToCentimes(rules.cnssSalaryCapMad));
  const cnssC = Math.round((cnssBaseC * rules.cnssEmployeeRatePct) / 100);
  const amoC = Math.round((grossC * rules.amoEmployeeRatePct) / 100);

  const profCapMonthlyC = Math.round(madToCentimes(rules.professionalExpenseAnnualCapMad) / 12);
  const profC = Math.min(
    profCapMonthlyC,
    Math.round((grossC * rules.professionalExpenseRatePct) / 100)
  );

  const taxableMonthlyC = Math.max(0, grossC - cnssC - amoC - profC);
  const taxableAnnualMad = centimesToMad(taxableMonthlyC * 12);

  if (!rules.irAnnualBrackets || rules.irAnnualBrackets.length === 0) {
    throw new Error("PayrollRuleSet.irAnnualBrackets must contain at least one bracket.");
  }
  let bracket: TaxBracket = rules.irAnnualBrackets[rules.irAnnualBrackets.length - 1]!;
  for (const b of rules.irAnnualBrackets) {
    if (taxableAnnualMad <= b.upToMad) {
      bracket = b;
      break;
    }
  }

  const irAnnualGrossC = Math.max(
    0,
    Math.round(taxableMonthlyC * 12 * (bracket.ratePct / 100)) - madToCentimes(bracket.deductionMad)
  );
  const irGrossMonthlyC = Math.round(irAnnualGrossC / 12);

  const effDeps = Math.max(0, Math.min(rules.maxDependents, Math.floor(dependents)));
  const familyMonthlyC = Math.round(
    (effDeps * madToCentimes(rules.familyDeductionPerDependentAnnualMad)) / 12
  );
  const irNetMonthlyC = Math.max(0, irGrossMonthlyC - familyMonthlyC);
  const netMonthlyC = Math.max(0, grossC - cnssC - amoC - irNetMonthlyC);
  const effectivePct = grossC > 0 ? ((grossC - netMonthlyC) / grossC) * 100 : 0;

  return {
    ruleSetLabel: rules.label,
    grossMonthlyMad: centimesToMad(grossC),
    cnssEmployeeMad: centimesToMad(cnssC),
    amoEmployeeMad: centimesToMad(amoC),
    professionalExpenseMad: centimesToMad(profC),
    taxableMonthlyMad: centimesToMad(taxableMonthlyC),
    irGrossMonthlyMad: centimesToMad(irGrossMonthlyC),
    familyDeductionMonthlyMad: centimesToMad(familyMonthlyC),
    irNetMonthlyMad: centimesToMad(irNetMonthlyC),
    netMonthlyMad: centimesToMad(netMonthlyC),
    effectiveTaxRatePct: Number(effectivePct.toFixed(2)),
  };
}

export interface AutoEntrepreneurInput {
  annualRevenueMad: number;
  activity: "commerce-industry" | "services";
  commerceRatePct: number;
  servicesRatePct: number;
  annualCapMad: number;
}

export function computeAutoEntrepreneurTax(input: AutoEntrepreneurInput) {
  const revC = madToCentimes(Math.max(0, input.annualRevenueMad));
  const rate = input.activity === "commerce-industry" ? input.commerceRatePct : input.servicesRatePct;
  const taxC = Math.round((revC * rate) / 100);
  return {
    revenueMad: centimesToMad(revC),
    ratePct: rate,
    taxAnnualMad: centimesToMad(taxC),
    taxQuarterlyMad: centimesToMad(Math.round(taxC / 4)),
    exceedsCap: input.annualRevenueMad > input.annualCapMad,
    headroomMad: Number(Math.max(0, input.annualCapMad - input.annualRevenueMad).toFixed(2)),
  };
}
