import {
  getFiscalRulePack,
  roundMad,
  type FiscalYearPackId,
  type MoroccanFiscalRulePack,
  type TaxBracket,
} from "./rule-packs.js";

export interface PayrollInput {
  /** Monthly gross salary in MAD (salaire brut global). */
  readonly grossMonthlyMad: number;
  /** Non-taxable & exempt allowances (transport/panier/representation) in MAD. */
  readonly exemptAllowancesMonthlyMad?: number;
  /** Taxable bonuses/benefits in kind (avantages en nature) included in gross. */
  readonly benefitsInKindMonthlyMad?: number;
  /** Number of dependents (spouse + children, capped per rule pack). */
  readonly dependents?: number;
  /** Optional monthly mortgage interest deduction (capped at 10% of net taxable). */
  readonly loanInterestMonthlyMad?: number;
  /** Optional employee CIMR % (e.g. 3, 4.5, 6). 0 = no CIMR. */
  readonly cimrEmployeePct?: number;
  /** Optional employer CIMR % (usually ~1.3× employee rate). */
  readonly cimrEmployerPct?: number;
  /** Optional supplemental health insurance employee deduction (MAD/month). */
  readonly mutuelleEmployeeMonthlyMad?: number;
  /** Fiscal rule pack year (defaults to 2026). */
  readonly year?: FiscalYearPackId;
  /** Optional full rule pack override. */
  readonly pack?: MoroccanFiscalRulePack;
}

export interface PayrollBreakdown {
  readonly year: FiscalYearPackId;
  readonly grossMonthlyMad: number;
  readonly exemptAllowancesMonthlyMad: number;
  readonly taxableGrossMonthlyMad: number;
  readonly cnssBaseMonthlyMad: number;
  readonly cnssEmployeeMad: number;
  readonly ipeEmployeeMad: number;
  readonly amoEmployeeMad: number;
  readonly cimrEmployeeMad: number;
  readonly mutuelleEmployeeMad: number;
  readonly professionalExpenseMonthlyMad: number;
  readonly loanInterestDeductedMonthlyMad: number;
  readonly netTaxableMonthlyMad: number;
  readonly netTaxableAnnualMad: number;
  readonly irBracketRatePct: number;
  readonly irGrossMonthlyMad: number;
  readonly familyDeductionMonthlyMad: number;
  readonly irNetMonthlyMad: number;
  readonly totalEmployeeDeductionsMad: number;
  readonly netMonthlyMad: number;
  readonly effectiveTaxRatePct: number;
  readonly marginalRatePct: number;
  readonly employer: {
    readonly cnssFamilyAllowanceMad: number;
    readonly cnssSocialBenefitsMad: number;
    readonly cnssIpeMad: number;
    readonly amoBaseMad: number;
    readonly amoSolidarityMad: number;
    readonly tfpMad: number;
    readonly cimrMad: number;
    readonly totalEmployerChargesMad: number;
    readonly totalCompanyCostMonthlyMad: number;
    readonly costToNetRatio: number;
  };
  readonly annual: {
    readonly grossMad: number;
    readonly netMad: number;
    readonly irMad: number;
    readonly totalCompanyCostMad: number;
  };
  readonly belowSmigWarning: boolean;
}

function resolveIrAnnual(annualNetTaxable: number, brackets: readonly TaxBracket[]): {
  readonly grossTax: number;
  readonly ratePct: number;
} {
  if (brackets.length === 0) {
    throw new Error("IR rule pack must contain at least one bracket.");
  }
  const taxable = Math.max(0, annualNetTaxable);
  for (const b of brackets) {
    if (b.upToMad === null || taxable <= b.upToMad) {
      const tax = Math.max(0, taxable * (b.ratePct / 100) - b.deductionMad);
      return { grossTax: tax, ratePct: b.ratePct };
    }
  }
  const last = brackets[brackets.length - 1]!;
  return {
    grossTax: Math.max(0, taxable * (last.ratePct / 100) - last.deductionMad),
    ratePct: last.ratePct,
  };
}

/**
 * Compute full monthly & annual Moroccan payroll (employee net + total employer cost).
 */
export function computePayroll(input: PayrollInput): PayrollBreakdown {
  const pack = input.pack ?? getFiscalRulePack(input.year ?? "2026");
  const gross = Math.max(0, Number.isFinite(input.grossMonthlyMad) ? input.grossMonthlyMad : 0);
  const exempt = Math.max(0, input.exemptAllowancesMonthlyMad ?? 0);
  const benefits = Math.max(0, input.benefitsInKindMonthlyMad ?? 0);
  const dependents = Math.max(0, Math.min(pack.irMaxDependents, Math.floor(input.dependents ?? 0)));
  const cimrEmpPct = Math.max(0, Math.min(12, input.cimrEmployeePct ?? 0));
  const cimrErPct = Math.max(0, Math.min(15, input.cimrEmployerPct ?? (cimrEmpPct > 0 ? cimrEmpPct * 1.3 : 0)));
  const mutuelle = Math.max(0, input.mutuelleEmployeeMonthlyMad ?? 0);

  const taxableGross = Math.max(0, gross + benefits - exempt);
  const cnssBase = Math.min(taxableGross, pack.social.cnssSalaryCapMad);

  const cnssEmp = cnssBase * (pack.social.cnssEmployeePct / 100);
  const ipeEmp = cnssBase * (pack.social.cnssIpeEmployeePct / 100);
  const amoEmp = taxableGross * (pack.social.amoEmployeePct / 100);
  const cimrEmp = taxableGross * (cimrEmpPct / 100);

  const annualGrossImposable = taxableGross * 12;
  const profRate =
    annualGrossImposable <= pack.irProfessionalExpenseLowThresholdAnnualMad
      ? pack.irProfessionalExpenseLowRatePct
      : pack.irProfessionalExpenseHighRatePct;
  const profExpAnnual = Math.min(
    pack.irProfessionalExpenseAnnualCapMad,
    annualGrossImposable * (profRate / 100)
  );
  const profExpMonthly = profExpAnnual / 12;

  const baseBeforeLoan = Math.max(0, taxableGross - cnssEmp - ipeEmp - amoEmp - cimrEmp - mutuelle - profExpMonthly);
  const requestedLoan = Math.max(0, input.loanInterestMonthlyMad ?? 0);
  const loanDeducted = Math.min(requestedLoan, baseBeforeLoan * (pack.irLoanInterestCapPctOfNet / 100));
  const netTaxableMonthly = Math.max(0, baseBeforeLoan - loanDeducted);
  const netTaxableAnnual = netTaxableMonthly * 12;

  const irAnnualRes = resolveIrAnnual(netTaxableAnnual, pack.irAnnualBrackets);
  const familyDeductionAnnual = dependents * pack.irFamilyDeductionPerDependentAnnualMad;
  const irNetAnnual = Math.max(0, irAnnualRes.grossTax - familyDeductionAnnual);
  const irNetMonthly = irNetAnnual / 12;

  const totalDeductions = cnssEmp + ipeEmp + amoEmp + cimrEmp + mutuelle + irNetMonthly;
  const netMonthly = Math.max(0, gross - totalDeductions);

  // Employer side
  const erFam = taxableGross * (pack.social.cnssFamilyAllowanceEmployerPct / 100);
  const erSoc = cnssBase * (pack.social.cnssSocialBenefitsEmployerPct / 100);
  const erIpe = cnssBase * (pack.social.cnssIpeEmployerPct / 100);
  const erAmoBase = taxableGross * (pack.social.amoEmployerBasePct / 100);
  const erAmoSol = taxableGross * (pack.social.amoSolidarityEmployerPct / 100);
  const erTfp = taxableGross * (pack.social.tfpEmployerPct / 100);
  const erCimr = taxableGross * (cimrErPct / 100);
  const totalErCharges = erFam + erSoc + erIpe + erAmoBase + erAmoSol + erTfp + erCimr;
  const totalCompanyCost = gross + benefits + totalErCharges;

  const effectiveRate = gross > 0 ? (totalDeductions / gross) * 100 : 0;

  return {
    year: pack.id,
    grossMonthlyMad: roundMad(gross),
    exemptAllowancesMonthlyMad: roundMad(exempt),
    taxableGrossMonthlyMad: roundMad(taxableGross),
    cnssBaseMonthlyMad: roundMad(cnssBase),
    cnssEmployeeMad: roundMad(cnssEmp),
    ipeEmployeeMad: roundMad(ipeEmp),
    amoEmployeeMad: roundMad(amoEmp),
    cimrEmployeeMad: roundMad(cimrEmp),
    mutuelleEmployeeMad: roundMad(mutuelle),
    professionalExpenseMonthlyMad: roundMad(profExpMonthly),
    loanInterestDeductedMonthlyMad: roundMad(loanDeducted),
    netTaxableMonthlyMad: roundMad(netTaxableMonthly),
    netTaxableAnnualMad: roundMad(netTaxableAnnual),
    irBracketRatePct: irAnnualRes.ratePct,
    irGrossMonthlyMad: roundMad(irAnnualRes.grossTax / 12),
    familyDeductionMonthlyMad: roundMad(familyDeductionAnnual / 12),
    irNetMonthlyMad: roundMad(irNetMonthly),
    totalEmployeeDeductionsMad: roundMad(totalDeductions),
    netMonthlyMad: roundMad(netMonthly),
    effectiveTaxRatePct: roundMad(effectiveRate),
    marginalRatePct: irAnnualRes.ratePct,
    employer: {
      cnssFamilyAllowanceMad: roundMad(erFam),
      cnssSocialBenefitsMad: roundMad(erSoc),
      cnssIpeMad: roundMad(erIpe),
      amoBaseMad: roundMad(erAmoBase),
      amoSolidarityMad: roundMad(erAmoSol),
      tfpMad: roundMad(erTfp),
      cimrMad: roundMad(erCimr),
      totalEmployerChargesMad: roundMad(totalErCharges),
      totalCompanyCostMonthlyMad: roundMad(totalCompanyCost),
      costToNetRatio: netMonthly > 0 ? roundMad(totalCompanyCost / netMonthly) : 0,
    },
    annual: {
      grossMad: roundMad(gross * 12),
      netMad: roundMad(netMonthly * 12),
      irMad: roundMad(irNetAnnual),
      totalCompanyCostMad: roundMad(totalCompanyCost * 12),
    },
    belowSmigWarning: gross > 0 && gross < pack.smigMonthlyApproxMad,
  };
}

/**
 * Invert computePayroll() via bounded bisection to solve the exact monthly gross
 * required to deliver a target monthly net salary within 0.01 MAD.
 */
export function solveGrossFromNet(
  targetNetMonthlyMad: number,
  options: Omit<PayrollInput, "grossMonthlyMad"> = {}
): PayrollBreakdown {
  const target = Math.max(0, Number.isFinite(targetNetMonthlyMad) ? targetNetMonthlyMad : 0);
  if (target === 0) return computePayroll({ ...options, grossMonthlyMad: 0 });

  let low = 0;
  let high = Math.max(target * 1.6, 5_000);
  while (computePayroll({ ...options, grossMonthlyMad: high }).netMonthlyMad < target && high < 5_000_000) {
    high *= 2;
  }
  for (let i = 0; i < 64; i++) {
    const mid = (low + high) * 0.5;
    const net = computePayroll({ ...options, grossMonthlyMad: mid }).netMonthlyMad;
    if (Math.abs(net - target) <= 0.01) {
      return computePayroll({ ...options, grossMonthlyMad: roundMad(mid) });
    }
    if (net < target) low = mid;
    else high = mid;
  }
  return computePayroll({ ...options, grossMonthlyMad: roundMad((low + high) * 0.5) });
}

/** Compare net salary & IR savings across CGI rule packs (e.g. LF 2024 vs LF 2025/2026). */
export function comparePayrollYears(
  grossMonthlyMad: number,
  options: Omit<PayrollInput, "grossMonthlyMad" | "year" | "pack"> = {}
): {
  readonly y2024: PayrollBreakdown;
  readonly y2025: PayrollBreakdown;
  readonly y2026: PayrollBreakdown;
  readonly monthlyNetGainVs2024Mad: number;
  readonly annualIrSavingVs2024Mad: number;
} {
  const y2024 = computePayroll({ ...options, grossMonthlyMad, year: "2024" });
  const y2025 = computePayroll({ ...options, grossMonthlyMad, year: "2025" });
  const y2026 = computePayroll({ ...options, grossMonthlyMad, year: "2026" });
  return {
    y2024,
    y2025,
    y2026,
    monthlyNetGainVs2024Mad: roundMad(y2026.netMonthlyMad - y2024.netMonthlyMad),
    annualIrSavingVs2024Mad: roundMad(y2024.annual.irMad - y2026.annual.irMad),
  };
}

/** Measure how much of a one-off gross bonus the employee actually takes home after IR/social. */
export function computeAnnualBonusImpact(
  baseGrossMonthlyMad: number,
  bonusGrossMad: number,
  options: Omit<PayrollInput, "grossMonthlyMad"> = {}
): {
  readonly baseNetAnnualMad: number;
  readonly bonusNetTakeHomeMad: number;
  readonly bonusEffectiveTaxPct: number;
  readonly employerExtraCostMad: number;
} {
  const base = computePayroll({ ...options, grossMonthlyMad: baseGrossMonthlyMad });
  const spread = Math.max(0, bonusGrossMad) / 12;
  const bumped = computePayroll({ ...options, grossMonthlyMad: baseGrossMonthlyMad + spread });
  const netDelta = bumped.annual.netMad - base.annual.netMad;
  const erDelta = bumped.annual.totalCompanyCostMad - base.annual.totalCompanyCostMad;
  const effPct = bonusGrossMad > 0 ? ((bonusGrossMad - netDelta) / bonusGrossMad) * 100 : 0;
  return {
    baseNetAnnualMad: base.annual.netMad,
    bonusNetTakeHomeMad: roundMad(netDelta),
    bonusEffectiveTaxPct: roundMad(effPct),
    employerExtraCostMad: roundMad(erDelta),
  };
}
