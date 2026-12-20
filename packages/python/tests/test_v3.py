from kharta.finance import ht_to_ttc, simulate_cod_economics, ttc_to_ht
from kharta.zellige import build_rosette_svg


def test_zellige_svg():
    svg = build_rosette_svg(12, 100)
    assert svg.startswith("<svg ")
    assert svg.endswith("</svg>")
    assert svg.count("<path ") == 13


def test_finance_helpers():
    t1 = ht_to_ttc(1000, 20)
    assert t1 == {"ht": 1000.0, "tva": 200.0, "ttc": 1200.0}
    assert ttc_to_ht(1200, 20) == t1

    cod = simulate_cod_economics(
        raw_orders=1000,
        sale_price_mad=249,
        cogs_mad=75,
        packaging_mad=5,
        cpl_mad=22,
        confirmation_rate_pct=65,
        delivery_rate_pct=72,
        delivery_fee_mad=30,
        return_fee_mad=12,
    )
    assert cod["delivered_orders"] == 468
    assert cod["revenue_mad"] > cod["total_costs_mad"]
    assert cod["net_profit_mad"] > 0
