"""Integer-centime decimal-safe Moroccan TVA & COD unit-economics engine."""

from __future__ import annotations

from typing import Any


def ht_to_ttc(ht_mad: float, tva_rate: int = 20) -> dict[str, float]:
    ht_c = round(ht_mad * 100)
    tva_c = round((ht_c * tva_rate) / 100)
    return {"ht": round(ht_c / 100, 2), "tva": round(tva_c / 100, 2), "ttc": round((ht_c + tva_c) / 100, 2)}


def ttc_to_ht(ttc_mad: float, tva_rate: int = 20) -> dict[str, float]:
    ttc_c = round(ttc_mad * 100)
    ht_c = round((ttc_c * 100) / (100 + tva_rate))
    tva_c = ttc_c - ht_c
    return {"ht": round(ht_c / 100, 2), "tva": round(tva_c / 100, 2), "ttc": round(ttc_c / 100, 2)}


def simulate_cod_economics(
    raw_orders: int,
    sale_price_mad: float,
    cogs_mad: float,
    packaging_mad: float,
    cpl_mad: float,
    confirmation_rate_pct: float,
    delivery_rate_pct: float,
    delivery_fee_mad: float,
    return_fee_mad: float,
) -> dict[str, Any]:
    conf = raw_orders * (confirmation_rate_pct / 100.0)
    deliv = conf * (delivery_rate_pct / 100.0)
    ret = conf - deliv

    rev_c = round(deliv * round(sale_price_mad * 100))
    ad_c = round(raw_orders * round(cpl_mad * 100))
    cogs_c = round(deliv * round(cogs_mad * 100))
    pack_c = round(conf * round(packaging_mad * 100))
    df_c = round(deliv * round(delivery_fee_mad * 100))
    rf_c = round(ret * round(return_fee_mad * 100))
    total_c = ad_c + cogs_c + pack_c + df_c + rf_c
    profit_c = rev_c - total_c

    return {
        "raw_orders": raw_orders,
        "confirmed_orders": round(conf),
        "delivered_orders": round(deliv),
        "returned_orders": round(ret),
        "revenue_mad": round(rev_c / 100, 2),
        "total_costs_mad": round(total_c / 100, 2),
        "net_profit_mad": round(profit_c / 100, 2),
        "roas": round(rev_c / ad_c, 2) if ad_c > 0 else 0.0,
        "net_margin_pct": round((profit_c / rev_c) * 100, 2) if rev_c > 0 else 0.0,
    }
