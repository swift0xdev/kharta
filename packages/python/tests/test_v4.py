"""Tests for Kharta Python SDK v0.4 (nlp, sql, charts, and CIN false-positive guard)."""

from __future__ import annotations

from kharta import charts, nlp, sql
from kharta.standards import redact_pii


def test_cin_guard_matches_ts_parity() -> None:
    res = redact_pii("Event hosted on 2026 in Casablanca; client CIN BE123456")
    assert "on 2026" in res["redacted"]
    assert "BE123456" not in res["redacted"]
    assert res["count"] == 1


def test_nlp_translit_detect_address_intent() -> None:
    assert "سلام" in nlp.arabizi_to_arabic("salam khoya")
    assert "chhal" in nlp.arabic_to_arabizi("شحال")
    assert nlp.tifinagh_to_latin("ⴰⴳⴰⴷⵉⵔ") == "agadir"
    assert nlp.phonetic_skeleton("da5la") == nlp.phonetic_skeleton("Dakhla")
    assert nlp.detect_language("salam khoya 3afak bghit chhal")["primary"] == "darija-latin"
    assert nlp.detect_language("bonjour khoya عافاك livraison")["is_code_switched"] is True

    addr = nlp.parse_address("cha9a 4 imm 12 hay Agdal Rabat 10000 0661234567")
    assert addr["apartment"] == "4"
    assert addr["building"] == "12"
    assert addr["city"] == "Rabat"
    assert addr["commune_code"] == "04.421.01.0"
    assert addr["phone"] == "0661234567"

    intent = nlp.classify_cod_intent("wakha konfirmi commande b 299 dh")
    assert intent["intent"] == "confirm"
    assert intent["amount_mad"] == 299.0


def test_sql_and_charts_modules() -> None:
    tables = sql.load_tables()
    assert len(tables["regions"]) == 12
    assert len(tables["provinces"]) == 83
    assert len(tables["communes"]) == 1503

    top = sql.query_table(tables["regions"], where="growthPct > 10", order_by="growthPct", desc=True, limit=3)
    assert top[0]["code"] == "12"

    bar = charts.render_bar_svg([(r["fr"], float(r["growthPct"])) for r in top], title="Top Growth", suffix="%")
    assert "<svg" in bar and "Dakhla" in bar
    sp = charts.render_sparkline_svg([1.0, 4.0, 2.0, 9.0])
    assert "<polyline" in sp
