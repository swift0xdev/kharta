# `@kharta/tax-law-ma` — Moroccan Fiscal, Payroll & Real-Estate Compliance Engine

Zero-dependency, browser-safe TypeScript library implementing **versioned Moroccan CGI rule packs (`2024`, `2025`, `2026`)**, payroll calculations, Auto-Entrepreneur tracking, corporate IS/Cotisation Minimale, real-estate acquisition & TPI, rental IR Foncier, regime comparisons (`CDI vs AE vs SARL AU`), printable BiDi Arabic/French templates, Simpl-TVA XML builder, annual filing calendar, and Moroccan Labor Code calculators.

> **Disclaimer:** Statutory rates reflect publicly documented Moroccan Loi de Finances schedules. Always confirm special sector incentives or tax rulings with a chartered accountant (`Expert-Comptable`).

## Quick Examples

```ts
import {
  computePayroll,
  solveGrossFromNet,
  compareMoroccanRegimes,
  computeAcquisitionCosts,
  buildComplianceCalendar,
} from "@kharta/tax-law-ma";

const slip = computePayroll({ grossMonthlyMad: 12000, dependents: 1, year: "2026" });
const needed = solveGrossFromNet(10000, { dependents: 0, year: "2026" });
const best = compareMoroccanRegimes({ annualRevenueHtMad: 350000, activity: "services" });
const deed = computeAcquisitionCosts({ priceMad: 950000, propertyType: "standard" });
const cal = buildComplianceCalendar(2026);
```

## Key Exports
- **Rule Packs:** `FISCAL_RULE_PACKS`, `getFiscalRulePack`, `MOROCCO_NOTARY_FEE_BANDS`
- **Payroll & Solver:** `computePayroll`, `solveGrossFromNet`, `comparePayrollYears`, `computeAnnualBonusImpact`, `renderBulletinDePaieHtml`
- **Corporate & AE:** `computeCorporateIs`, `computeAutoEntrepreneurTax`, `computeTvaLedger`, `estimateTaxeProfessionnelle`, `buildSimplIrSummary`
- **Regime Comparator:** `compareMoroccanRegimes`, `buildRegimeSweepCurve`, `computeEquivalentFreelanceDailyRate`
- **Real Estate & Rental:** `computeAcquisitionCosts`, `computeTpiResaleTax`, `computeMortgageSchedule`, `computeRentalIncomeTax`, `estimateTaxeHabitation`, `estimateTaxeServicesCommunaux`
- **Templates & Labor:** `renderMoroccanInvoiceHtml`, `buildSimplTvaXml`, `renderAttestationTravailHtml`, `buildComplianceCalendar`, `computePrimeAnciennete`, `computeAnnualLeaveDays`, `computeSeveranceIndemnity`, `checkMinimumWage`
