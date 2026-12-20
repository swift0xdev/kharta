"""Moroccan CGI 2024-2026 Payroll, Gross<->Net, Corporate IS, Auto-Entrepreneur & Real-Estate Tax."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple


@dataclass(frozen=True)
class FiscalPack:
    year: str
    smig_monthly: float
    ir_brackets: Tuple[Tuple[Optional[float], float, float], ...]
    prof_low_threshold: float
    prof_low_rate: float
    prof_high_rate: float
    prof_annual_cap: float
    family_deduction_annual: float
    max_dependents: int
    cnss_emp_pct: float
    cnss_cap: float
    ipe_emp_pct: float
    amo_emp_pct: float
    er_fam_pct: float
    er_soc_pct: float
    er_ipe_pct: float
    er_amo_base_pct: float
    er_amo_sol_pct: float
    er_tfp_pct: float
    ae_services_cap: float
    ae_commerce_cap: float
    ae_services_pct: float
    ae_commerce_pct: float
    cm_standard_pct: float
    cm_floor: float
    dividend_wht_pct: float
    is_rate_under_100m: float


FISCAL_PACKS: Dict[str, FiscalPack] = {
    "2024": FiscalPack(
        year="2024", smig_monthly=3111.39,
        ir_brackets=((30000.0, 0.0, 0.0), (50000.0, 10.0, 3000.0), (60000.0, 20.0, 8000.0), (80000.0, 30.0, 14000.0), (180000.0, 34.0, 17200.0), (None, 38.0, 24400.0)),
        prof_low_threshold=78000.0, prof_low_rate=35.0, prof_high_rate=25.0, prof_annual_cap=35000.0,
        family_deduction_annual=360.0, max_dependents=6,
        cnss_emp_pct=4.29, cnss_cap=6000.0, ipe_emp_pct=0.19, amo_emp_pct=2.26,
        er_fam_pct=6.40, er_soc_pct=8.60, er_ipe_pct=0.38, er_amo_base_pct=2.26, er_amo_sol_pct=1.85, er_tfp_pct=1.60,
        ae_services_cap=200000.0, ae_commerce_cap=500000.0, ae_services_pct=1.0, ae_commerce_pct=0.5,
        cm_standard_pct=0.25, cm_floor=3000.0, dividend_wht_pct=13.75, is_rate_under_100m=20.0,
    ),
    "2025": FiscalPack(
        year="2025", smig_monthly=3266.96,
        ir_brackets=((40000.0, 0.0, 0.0), (60000.0, 10.0, 4000.0), (80000.0, 20.0, 10000.0), (100000.0, 30.0, 18000.0), (180000.0, 34.0, 22000.0), (None, 37.0, 27400.0)),
        prof_low_threshold=78000.0, prof_low_rate=35.0, prof_high_rate=25.0, prof_annual_cap=35000.0,
        family_deduction_annual=500.0, max_dependents=6,
        cnss_emp_pct=4.29, cnss_cap=6000.0, ipe_emp_pct=0.19, amo_emp_pct=2.26,
        er_fam_pct=6.40, er_soc_pct=8.60, er_ipe_pct=0.38, er_amo_base_pct=2.26, er_amo_sol_pct=1.85, er_tfp_pct=1.60,
        ae_services_cap=200000.0, ae_commerce_cap=500000.0, ae_services_pct=1.0, ae_commerce_pct=0.5,
        cm_standard_pct=0.25, cm_floor=3000.0, dividend_wht_pct=12.5, is_rate_under_100m=20.0,
    ),
    "2026": FiscalPack(
        year="2026", smig_monthly=3266.96,
        ir_brackets=((40000.0, 0.0, 0.0), (60000.0, 10.0, 4000.0), (80000.0, 20.0, 10000.0), (100000.0, 30.0, 18000.0), (180000.0, 34.0, 22000.0), (None, 37.0, 27400.0)),
        prof_low_threshold=78000.0, prof_low_rate=35.0, prof_high_rate=25.0, prof_annual_cap=35000.0,
        family_deduction_annual=500.0, max_dependents=6,
        cnss_emp_pct=4.29, cnss_cap=6000.0, ipe_emp_pct=0.19, amo_emp_pct=2.26,
        er_fam_pct=6.40, er_soc_pct=8.60, er_ipe_pct=0.38, er_amo_base_pct=2.26, er_amo_sol_pct=1.85, er_tfp_pct=1.60,
        ae_services_cap=200000.0, ae_commerce_cap=500000.0, ae_services_pct=1.0, ae_commerce_pct=0.5,
        cm_standard_pct=0.25, cm_floor=3000.0, dividend_wht_pct=10.0, is_rate_under_100m=20.0,
    ),
}


def _round2(val: float) -> float:
    return round(float(val) + 1e-12, 2)


def compute_payroll(
    gross_monthly_mad: float,
    dependents: int = 0,
    year: str = "2026",
    exempt_allowances_mad: float = 0.0,
    cimr_employee_pct: float = 0.0,
) -> Dict[str, object]:
    """Compute monthly and annual Moroccan payroll breakdown matching @kharta/tax-law-ma."""
    pack = FISCAL_PACKS.get(year, FISCAL_PACKS["2026"])
    gross = max(0.0, float(gross_monthly_mad))
    exempt = max(0.0, float(exempt_allowances_mad))
    deps = max(0, min(pack.max_dependents, int(dependents)))
    taxable_gross = max(0.0, gross - exempt)
    cnss_base = min(taxable_gross, pack.cnss_cap)

    cnss_emp = cnss_base * (pack.cnss_emp_pct / 100.0)
    ipe_emp = cnss_base * (pack.ipe_emp_pct / 100.0)
    amo_emp = taxable_gross * (pack.amo_emp_pct / 100.0)
    cimr_emp = taxable_gross * (max(0.0, min(12.0, cimr_employee_pct)) / 100.0)

    annual_gross = taxable_gross * 12.0
    prof_rate = pack.prof_low_rate if annual_gross <= pack.prof_low_threshold else pack.prof_high_rate
    prof_exp_annual = min(annual_gross * (prof_rate / 100.0), pack.prof_annual_cap)
    prof_exp_monthly = prof_exp_annual / 12.0

    net_taxable_monthly = max(0.0, taxable_gross - cnss_emp - ipe_emp - amo_emp - cimr_emp - prof_exp_monthly)
    net_taxable_annual = net_taxable_monthly * 12.0

    ir_gross_annual = 0.0
    marginal = 0.0
    for up_to, rate_pct, deduction in pack.ir_brackets:
        if up_to is None or net_taxable_annual <= up_to:
            ir_gross_annual = max(0.0, net_taxable_annual * (rate_pct / 100.0) - deduction)
            marginal = rate_pct
            break

    family_ded_annual = deps * pack.family_deduction_annual
    ir_net_annual = max(0.0, ir_gross_annual - family_ded_annual)
    ir_net_monthly = ir_net_annual / 12.0

    total_ded = cnss_emp + ipe_emp + amo_emp + cimr_emp + ir_net_monthly
    net_monthly = max(0.0, gross - total_ded)

    er_charges = (
        taxable_gross * ((pack.er_fam_pct + pack.er_amo_base_pct + pack.er_amo_sol_pct + pack.er_tfp_pct) / 100.0)
        + cnss_base * ((pack.er_soc_pct + pack.er_ipe_pct) / 100.0)
    )
    total_cost = gross + er_charges

    return {
        "year": pack.year,
        "gross_monthly_mad": _round2(gross),
        "cnss_employee_mad": _round2(cnss_emp),
        "ipe_employee_mad": _round2(ipe_emp),
        "amo_employee_mad": _round2(amo_emp),
        "cimr_employee_mad": _round2(cimr_emp),
        "ir_net_monthly_mad": _round2(ir_net_monthly),
        "marginal_rate_pct": marginal,
        "net_monthly_mad": _round2(net_monthly),
        "total_employer_charges_mad": _round2(er_charges),
        "total_company_cost_monthly_mad": _round2(total_cost),
        "below_smig_warning": 0 < gross < pack.smig_monthly,
    }


def solve_gross_from_net(target_net_mad: float, dependents: int = 0, year: str = "2026") -> Dict[str, object]:
    """Bounded bisection solver returning monthly gross needed for target net salary."""
    target = max(0.0, float(target_net_mad))
    if target == 0:
        return compute_payroll(0.0, dependents=dependents, year=year)
    lo, hi = target, max(target * 2.2, 5000.0)
    while float(compute_payroll(hi, dependents=dependents, year=year)["net_monthly_mad"]) < target:
        hi *= 1.5
    for _ in range(52):
        mid = (lo + hi) / 2.0
        cur = float(compute_payroll(mid, dependents=dependents, year=year)["net_monthly_mad"])
        if cur < target:
            lo = mid
        else:
            hi = mid
    return compute_payroll((lo + hi) / 2.0, dependents=dependents, year=year)


def compute_auto_entrepreneur_tax(
    quarterly_revenues_mad: List[float],
    activity: str = "services",
    year: str = "2026",
) -> Dict[str, object]:
    pack = FISCAL_PACKS.get(year, FISCAL_PACKS["2026"])
    revs = [max(0.0, float(x)) for x in (quarterly_revenues_mad + [0.0] * 4)[:4]]
    annual = sum(revs)
    cap = pack.ae_services_cap if activity == "services" else pack.ae_commerce_cap
    rate = pack.ae_services_pct if activity == "services" else pack.ae_commerce_pct
    taxes = [_round2(r * (rate / 100.0)) for r in revs]
    return {
        "year": pack.year,
        "activity": activity,
        "annual_revenue_mad": _round2(annual),
        "annual_cap_mad": cap,
        "tax_rate_pct": rate,
        "quarterly_tax_mad": taxes,
        "total_annual_tax_mad": _round2(sum(taxes)),
        "exceeds_cap": annual > cap,
    }


def compute_corporate_is(
    annual_revenue_ht_mad: float,
    taxable_profit_mad: float,
    year: str = "2026",
    exempt_first_36_months: bool = False,
) -> Dict[str, object]:
    pack = FISCAL_PACKS.get(year, FISCAL_PACKS["2026"])
    rev = max(0.0, float(annual_revenue_ht_mad))
    prof = max(0.0, float(taxable_profit_mad))
    rate = 35.0 if prof >= 100_000_000 else pack.is_rate_under_100m
    theo = prof * (rate / 100.0)
    cm = 0.0 if exempt_first_36_months else max(pack.cm_floor, rev * (pack.cm_standard_pct / 100.0))
    payable = max(theo, cm)
    return {
        "year": pack.year,
        "is_rate_pct": rate,
        "theoretical_is_mad": _round2(theo),
        "cotisation_minimale_mad": _round2(cm),
        "payable_is_mad": _round2(payable),
        "applied_regime": "IS" if theo >= cm else "COTISATION_MINIMALE",
        "quarterly_acompte_mad": _round2(payable / 4.0),
    }


def compute_acquisition_costs(price_mad: float, property_type: str = "standard") -> Dict[str, float]:
    price = max(0.0, float(price_mad))
    reg_rate = 0.04 if property_type == "standard" else (0.05 if property_type == "terrain_nu" else 0.03)
    reg = price * reg_rate
    ancfcc = price * 0.015 + 100.0
    if price <= 300_000:
        notary = 4000.0
    elif price <= 1_000_000:
        notary = price * 0.015
    elif price <= 5_000_000:
        notary = price * 0.0125
    elif price <= 10_000_000:
        notary = price * 0.0075
    else:
        notary = price * 0.005
    notary_vat = notary * 0.10
    total_fees = reg + ancfcc + notary + notary_vat
    return {
        "price_mad": _round2(price),
        "registration_mad": _round2(reg),
        "ancfcc_mad": _round2(ancfcc),
        "notary_ht_mad": _round2(notary),
        "notary_vat_mad": _round2(notary_vat),
        "total_fees_mad": _round2(total_fees),
        "total_cost_mad": _round2(price + total_fees),
    }
