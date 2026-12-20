/**
 * Moroccan Labor Code (Code du Travail — Loi 65-99) Calculators:
 * - Prime d'ancienneté (seniority bonus)
 * - Paid annual leave accrual
 * - Notice period (préavis)
 * - Statutory severance indemnity (indemnité de licenciement)
 * - SMIG / SMAG floor check
 */
import { getFiscalRulePack, roundMad, type FiscalYearPackId } from "./rule-packs.js";

export type EmployeeCategory = "cadre" | "employe" | "ouvrier";

export interface SeniorityResult {
  readonly yearsOfService: number;
  readonly primeRatePct: number;
  readonly monthlyBonusMad: number;
  readonly nextThresholdYears: number | null;
}

/**
 * Moroccan Code du Travail Art. 350 — Prime d'ancienneté tiers:
 * 5% after 2 yrs, 10% after 5 yrs, 15% after 12 yrs, 20% after 20 yrs, 25% after 25 yrs.
 */
export function computePrimeAnciennete(baseSalaryMonthlyMad: number, yearsOfService: number): SeniorityResult {
  const years = Math.max(0, yearsOfService);
  const salary = Math.max(0, baseSalaryMonthlyMad);
  let rate = 0;
  let next: number | null = 2;
  if (years >= 25) {
    rate = 25;
    next = null;
  } else if (years >= 20) {
    rate = 20;
    next = 25;
  } else if (years >= 12) {
    rate = 15;
    next = 20;
  } else if (years >= 5) {
    rate = 10;
    next = 12;
  } else if (years >= 2) {
    rate = 5;
    next = 5;
  }
  return {
    yearsOfService: years,
    primeRatePct: rate,
    monthlyBonusMad: roundMad(salary * (rate / 100)),
    nextThresholdYears: next,
  };
}

/**
 * Annual paid leave days under Art. 231 & 238:
 * Base: 1.5 working days / month (18 days/year), +1.5 days per 5 years of seniority (capped at 30 working days).
 */
export function computeAnnualLeaveDays(yearsOfService: number, ageYears = 25): {
  readonly baseDaysPerYear: number;
  readonly seniorityBonusDays: number;
  readonly totalWorkingDaysPerYear: number;
  readonly monthlyAccrualDays: number;
} {
  const years = Math.max(0, yearsOfService);
  const base = ageYears < 18 ? 24 : 18;
  const bonus = Math.floor(years / 5) * 1.5;
  const total = Math.min(30, base + bonus);
  return {
    baseDaysPerYear: base,
    seniorityBonusDays: roundMad(bonus),
    totalWorkingDaysPerYear: roundMad(total),
    monthlyAccrualDays: roundMad(total / 12),
  };
}

/**
 * Statutory notice period (préavis) for CDI termination (Décret 2-04-469).
 */
export function computeNoticePeriodMonths(category: EmployeeCategory, yearsOfService: number): number {
  const y = Math.max(0, yearsOfService);
  if (category === "cadre") {
    if (y < 1) return 1;
    if (y < 5) return 2;
    return 3;
  }
  // employé / ouvrier
  if (y < 1) return 0.25; // 8 days
  if (y < 5) return 1;
  return 2;
}

/**
 * Statutory severance indemnity (indemnité légale de licenciement, Art. 53):
 * - Years 1..5:    96 hours / year
 * - Years 6..10:  144 hours / year
 * - Years 11..15: 192 hours / year
 * - Years 16+:    240 hours / year
 * Reference hourly rate = monthly gross / 191 hours.
 */
export function computeSeveranceIndemnity(options: {
  readonly avgMonthlySalaryMad: number;
  readonly yearsOfService: number;
  readonly category: EmployeeCategory;
  readonly abusiveTermination?: boolean;
}): {
  readonly hourlyRateMad: number;
  readonly legalHoursTotal: number;
  readonly legalSeveranceMad: number;
  readonly noticePeriodMonths: number;
  readonly noticePayEstimateMad: number;
  readonly abusiveDamagesEstimateMad: number;
  readonly totalIndemnityMad: number;
} {
  const salary = Math.max(0, options.avgMonthlySalaryMad);
  const years = Math.max(0, options.yearsOfService);
  const hourly = salary / 191;

  const y1 = Math.min(years, 5);
  const y2 = Math.min(Math.max(0, years - 5), 5);
  const y3 = Math.min(Math.max(0, years - 10), 5);
  const y4 = Math.max(0, years - 15);
  const legalHours = y1 * 96 + y2 * 144 + y3 * 192 + y4 * 240;
  const legalSeverance = years >= 0.5 ? legalHours * hourly : 0;

  const noticeMonths = computeNoticePeriodMonths(options.category, years);
  const noticePay = salary * noticeMonths;
  // Art. 41 damages cap: 1.5 months per year of service, capped at 36 months
  const abusiveMonths = options.abusiveTermination ? Math.min(36, years * 1.5) : 0;
  const abusiveDamages = salary * abusiveMonths;

  return {
    hourlyRateMad: roundMad(hourly),
    legalHoursTotal: roundMad(legalHours),
    legalSeveranceMad: roundMad(legalSeverance),
    noticePeriodMonths: noticeMonths,
    noticePayEstimateMad: roundMad(noticePay),
    abusiveDamagesEstimateMad: roundMad(abusiveDamages),
    totalIndemnityMad: roundMad(legalSeverance + noticePay + abusiveDamages),
  };
}

export function checkMinimumWage(
  monthlyGrossMad: number,
  sector: "non_agricultural" | "agricultural" = "non_agricultural",
  year: FiscalYearPackId = "2026"
): {
  readonly meetsFloor: boolean;
  readonly floorMonthlyMad: number;
  readonly deltaMad: number;
  readonly hourlyEquivalentMad: number;
} {
  const pack = getFiscalRulePack(year);
  const floor = sector === "non_agricultural" ? pack.smigMonthlyApproxMad : roundMad(pack.smigMonthlyApproxMad * 0.75);
  const hours = sector === "non_agricultural" ? 191 : 208;
  return {
    meetsFloor: monthlyGrossMad >= floor,
    floorMonthlyMad: floor,
    deltaMad: roundMad(monthlyGrossMad - floor),
    hourlyEquivalentMad: roundMad(monthlyGrossMad / hours),
  };
}
