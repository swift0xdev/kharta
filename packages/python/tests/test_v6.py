"""Tests for Kharta v0.6 Python modules: directory, lookup, calendar_ma, logistics."""

from kharta import calendar_ma, directory, logistics, lookup
from kharta.standards import build_rib, rib_to_iban, validate_moroccan_iban


def test_directory_operators_and_banks() -> None:
    assert directory.resolve_phone_detailed("0661234567")["operator"]["id"] == "iam"
    assert directory.resolve_phone_detailed("0663123456")["operator"]["id"] == "orange"
    assert directory.resolve_phone_detailed("0700123456")["operator"]["id"] == "inwi"
    assert directory.resolve_phone_detailed("0522201122")["kind"] == "landline"
    assert directory.resolve_phone_detailed("19")["category"] == "police"
    assert directory.find_bank("007")[0]["swift"] == "BCMAMAMC"
    assert directory.find_bank("CIH")[0]["code"] == "230"


def test_directory_plates_and_cin() -> None:
    p = directory.decode_plate("12345-أ-26")
    assert p["valid"] is True
    assert p["prefecture_code"] == 26
    assert "Marrakech" in p["city_fr"]

    sp = directory.decode_plate("WW 98421")
    assert sp["kind"] == "special"

    cin = directory.lookup_cin_prefix("BE123456")
    assert cin is not None and "Casablanca" in cin["city"]


def test_lookup_and_iban_validation() -> None:
    rib = build_rib("007", "810", "0000123456789234")
    iban = rib_to_iban(rib)
    assert validate_moroccan_iban(iban)["valid"] is True

    res_phone = lookup.omni_lookup("0700123456")
    assert res_phone["kind"] == "phone"
    assert res_phone["data"]["operator"]["id"] == "inwi"

    res_iban = lookup.omni_lookup(iban)
    assert res_iban["kind"] == "iban"
    assert res_iban["data"]["bank"]["code"] == "007"

    res_cin = lookup.omni_lookup("BE123456")
    assert res_cin["kind"] == "cin"
    assert res_cin["data"]["masked"] == "BE****56"


def test_calendar_and_logistics() -> None:
    h = calendar_ma.gregorian_to_hijri(2026, 12, 20)
    assert calendar_ma.hijri_to_gregorian(h["year"], h["month"], h["day"]).isoformat() == "2026-12-20"

    hols = calendar_ma.get_moroccan_holidays(2026)
    assert any(item["id"] == "yennayer" for item in hols)
    assert calendar_ma.is_working_day("2026-01-14") is False
    assert calendar_ma.add_business_days("2026-01-13", 2) == "2026-01-16"

    assert logistics.volumetric_weight_kg(40, 30, 20) == 4.8
    assert logistics.resolve_zone("Casablanca", "Dakhla")["zone"] == 4
    route = logistics.optimize_tsp(
        [
            ("casa", -7.5898, 33.5731),
            ("dakhla", -15.9399, 23.7152),
            ("tanger", -5.834, 35.7595),
            ("rabat", -6.8498, 34.0209),
        ],
        return_to_origin=True,
    )
    assert route["order"][0] == "casa"
    assert route["distance_km"] > 0
