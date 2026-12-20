"""Kharta v0.8 Python SDK unit & parity tests."""
from kharta import darija_lexicon, geo_sim, open_data, tax_ma, transport


def test_payroll_2026_basic():
    res = tax_ma.compute_payroll(12000.0, dependents=0, year="2026")
    assert res["year"] == "2026"
    assert res["cnss_employee_mad"] == 257.4  # 6000 * 4.29%
    assert res["ipe_employee_mad"] == 11.4    # 6000 * 0.19%
    assert res["amo_employee_mad"] == 271.2   # 12000 * 2.26%
    assert 8000.0 < float(res["net_monthly_mad"]) < 11500.0
    assert float(res["total_company_cost_monthly_mad"]) > 12000.0


def test_payroll_year_delta_2024_vs_2026():
    p24 = tax_ma.compute_payroll(18000.0, dependents=2, year="2024")
    p26 = tax_ma.compute_payroll(18000.0, dependents=2, year="2026")
    assert float(p26["net_monthly_mad"]) > float(p24["net_monthly_mad"])


def test_gross_from_net_roundtrip():
    for target in (4500.0, 10000.0, 22000.0):
        solved = tax_ma.solve_gross_from_net(target, dependents=1, year="2026")
        assert abs(float(solved["net_monthly_mad"]) - target) <= 0.05


def test_auto_entrepreneur_caps():
    s_ok = tax_ma.compute_auto_entrepreneur_tax([40000, 40000, 40000, 40000], activity="services")
    assert s_ok["exceeds_cap"] is False
    assert s_ok["total_annual_tax_mad"] == 1600.0
    s_over = tax_ma.compute_auto_entrepreneur_tax([60000, 60000, 60000, 60000], activity="services")
    assert s_over["exceeds_cap"] is True
    c_ok = tax_ma.compute_auto_entrepreneur_tax([100000, 100000, 100000, 100000], activity="commerce_industry")
    assert c_ok["exceeds_cap"] is False
    assert c_ok["total_annual_tax_mad"] == 2000.0


def test_corporate_is_and_cm():
    is_res = tax_ma.compute_corporate_is(1_000_000.0, 250_000.0, year="2026")
    assert is_res["applied_regime"] == "IS"
    assert is_res["payable_is_mad"] == 50_000.0
    cm_res = tax_ma.compute_corporate_is(2_000_000.0, 5_000.0, year="2026")
    assert cm_res["applied_regime"] == "COTISATION_MINIMALE"
    assert cm_res["payable_is_mad"] == 5_000.0


def test_real_estate_acquisition():
    res = tax_ma.compute_acquisition_costs(1_000_000.0, "standard")
    assert res["registration_mad"] == 40_000.0
    assert res["ancfcc_mad"] == 15_100.0
    assert res["notary_ht_mad"] == 15_000.0
    assert res["notary_vat_mad"] == 1_500.0


def test_multimodal_route_objectives():
    fast = transport.find_multimodal_route("tanger", "casa", "fastest")
    assert fast is not None
    assert float(fast["total_duration_min"]) <= 140.0
    cheap = transport.find_multimodal_route("tanger", "casa", "cheapest")
    assert cheap is not None
    assert float(cheap["total_cost_mad"]) <= float(fast["total_cost_mad"])
    eco = transport.find_multimodal_route("tanger", "casa", "lowest_co2")
    assert eco is not None
    assert float(eco["total_co2_kg"]) < 20.0
    south = transport.find_multimodal_route("tanger", "dakhla", "fastest")
    assert south is not None


def test_reachable_hubs():
    reach = transport.reachable_hubs("rabat", 120.0)
    ids = {r["id"] for r in reach}
    assert "casa" in ids
    assert "kenitra" in ids


def test_p_median_and_solar():
    h1 = geo_sim.optimize_warehouse_hubs(1)
    h3 = geo_sim.optimize_warehouse_hubs(3)
    assert len(h1["selected_hubs"]) == 1
    assert len(h3["selected_hubs"]) == 3
    assert float(h3["weighted_avg_distance_km"]) < float(h1["weighted_avg_distance_km"])
    s_ouarz = geo_sim.estimate_solar_pv_yield("Ouarzazate", 5.0)
    s_tanger = geo_sim.estimate_solar_pv_yield("Tanger", 5.0)
    assert float(s_ouarz["annual_yield_kwh"]) > float(s_tanger["annual_yield_kwh"])


def test_darija_lexicon_and_cod_risk():
    assert darija_lexicon.rial_to_mad(2000) == 100.0
    assert darija_lexicon.mad_to_rial(100) == 2000.0
    assert len(darija_lexicon.search_darija_lexicon("livraison")) >= 1
    et = darija_lexicon.analyze_toponym_etymology("Marrakech")
    assert et and et[0]["origin"] == "Amazigh"
    risk_hi = darija_lexicon.score_cod_order_risk("bghit nannuli commande")
    risk_lo = darija_lexicon.score_cod_order_risk("wakha safi confirm sift")
    assert int(risk_hi["risk_score"]) > int(risk_lo["risk_score"])


def test_open_data_and_knowledge_graph():
    assert len(open_data.REGION_CROSSWALK) == 12
    assert len(open_data.find_education("ENSIAS")) == 1
    path = open_data.find_knowledge_path("port:MAPTM", "airport:VIL")
    assert path is not None
    assert path[0] == "port:MAPTM" and path[-1] == "airport:VIL"


def test_pcge_investment_and_regime_parity():
    from kharta import tax_pcge
    j = tax_pcge.validate_pcge_journal([
        {"code": "3421", "debit": 12000, "credit": 0},
        {"code": "7124", "debit": 0, "credit": 10000},
        {"code": "4455", "debit": 0, "credit": 2000},
    ])
    assert j["balanced"] is True
    assert j["unknown_codes"] == []
    g = tax_pcge.estimate_investment_grant(80_000_000.0, 200, "12", priority=True)
    assert g["eligible"] is True
    assert 0.0 < float(g["bonus_pct_capped"]) <= 30.0
    cmp_low = tax_pcge.compare_regimes_simple(150_000.0, "services", "2026")
    assert cmp_low["ae_net_annual_mad"] is not None
    cmp_hi = tax_pcge.compare_regimes_simple(400_000.0, "services", "2026")
    assert cmp_hi["ae_net_annual_mad"] is None
