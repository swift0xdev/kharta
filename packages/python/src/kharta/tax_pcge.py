"""Moroccan PCGE Accounting (Loi 9-88), Investment Charter 03-22 & Regime Comparator (Python parity)."""
from __future__ import annotations

from typing import Dict, List

from .tax_ma import compute_auto_entrepreneur_tax, compute_corporate_is, compute_payroll

PCGE_CORE_ACCOUNTS: Dict[str, str] = {
    "1111": "Capital social",
    "1140": "Réserve légale",
    "1191": "Résultat net de l'exercice (bénéfice)",
    "1481": "Emprunts auprès des établissements de crédit",
    "2340": "Matériel de transport",
    "2355": "Matériel informatique",
    "3111": "Marchandises",
    "3421": "Clients",
    "3455": "État - TVA récupérable",
    "4411": "Fournisseurs",
    "4432": "Rémunérations dues au personnel",
    "4441": "CNSS",
    "4452": "État - IR salarié",
    "4455": "État - TVA facturée",
    "5141": "Banques (solde débiteur)",
    "5161": "Caisses",
    "6111": "Achats de marchandises",
    "6131": "Locations et charges locatives",
    "6142": "Transports",
    "6144": "Publicité et relations publiques",
    "6171": "Rémunération du personnel",
    "6174": "Charges sociales",
    "6701": "Impôts sur les bénéfices (IS)",
    "7111": "Ventes de marchandises au Maroc",
    "7124": "Ventes de services produits au Maroc",
    "7125": "Export de services",
}


def validate_pcge_journal(lines: List[Dict[str, object]]) -> Dict[str, object]:
    """Check strict Debit = Credit equilibrium and known PCGE codes."""
    debit = sum(max(0.0, float(l.get("debit", 0))) for l in lines)
    credit = sum(max(0.0, float(l.get("credit", 0))) for l in lines)
    unknown = sorted({str(l.get("code", "")) for l in lines if str(l.get("code", "")) not in PCGE_CORE_ACCOUNTS})
    diff = round(debit - credit, 2)
    return {
        "balanced": abs(diff) <= 0.01,
        "total_debit_mad": round(debit, 2),
        "total_credit_mad": round(credit, 2),
        "imbalance_mad": diff,
        "unknown_codes": unknown,
    }


def estimate_investment_grant(capex_mad: float, jobs: int, region_code: str, priority: bool = False) -> Dict[str, object]:
    """Indicative Moroccan Investment Charter (Loi-cadre 03-22) cash grant estimator."""
    eligible = capex_mad >= 50_000_000 or jobs >= 150
    ratio = jobs / max(1.0, capex_mad / 1_000_000.0)
    job_bonus = 10.0 if ratio >= 3.0 else (7.0 if ratio >= 1.5 else (5.0 if ratio >= 0.8 else 0.0))
    tier_map = {"04": 0.0, "06": 0.0, "01": 10.0, "03": 10.0, "07": 10.0, "09": 10.0}
    terr_bonus = tier_map.get(region_code, 15.0)
    prio_bonus = 5.0 if priority else 0.0
    total_pct = min(30.0, job_bonus + terr_bonus + prio_bonus) if eligible else 0.0
    grant = round(capex_mad * (total_pct / 100.0), 2)
    return {
        "eligible": eligible,
        "bonus_pct_capped": total_pct,
        "estimated_grant_mad": grant,
        "net_capex_mad": round(max(0.0, capex_mad - grant), 2),
    }


def compare_regimes_simple(annual_budget_mad: float, activity: str = "services", year: str = "2026") -> Dict[str, object]:
    """Compare CDI, Auto-Entrepreneur, and SARL AU on the same annual budget."""
    budget = max(0.0, float(annual_budget_mad))
    # CDI approximation matching monthly budget
    lo, hi = 0.0, budget / 12.0
    for _ in range(36):
        mid = (lo + hi) / 2.0
        cost = float(compute_payroll(mid, year=year)["total_company_cost_monthly_mad"])
        if cost < budget / 12.0:
            lo = mid
        else:
            hi = mid
    cdi_net = float(compute_payroll((lo + hi) / 2.0, year=year)["net_monthly_mad"]) * 12.0

    q = budget / 4.0
    ae = compute_auto_entrepreneur_tax([q, q, q, q], activity=activity, year=year)
    ae_net = None if ae["exceeds_cap"] else round(max(0.0, budget - 3600.0 - float(ae["total_annual_tax_mad"])), 2)

    mgr_gross = min(4500.0, budget / 24.0)
    mgr = compute_payroll(mgr_gross, year=year)
    profit = max(0.0, budget - 12000.0 - float(mgr["total_company_cost_monthly_mad"]) * 12.0)
    is_res = compute_corporate_is(budget, profit, year=year)
    after_is = max(0.0, profit - float(is_res["payable_is_mad"]))
    div_net = after_is * 0.90 if year == "2026" else after_is * 0.875
    sarl_net = round(float(mgr["net_monthly_mad"]) * 12.0 + div_net, 2)

    return {
        "annual_budget_mad": round(budget, 2),
        "cdi_net_annual_mad": round(cdi_net, 2),
        "ae_net_annual_mad": ae_net,
        "sarl_au_net_annual_mad": sarl_net,
    }
