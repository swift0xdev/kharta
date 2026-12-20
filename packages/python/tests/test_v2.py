from kharta.spatial import convex_hull, distance_matrix, geohash_decode, geohash_encode, gini_coefficient, point_to_wkt
from kharta.standards import build_rib, parse_phone, redact_pii, rehydrate_pii, rib_to_iban, validate_cin, validate_ice, validate_rib


def test_rib_iban_ice_cin_phone():
    rib = build_rib("007", "810", "0000123456789234")
    res = validate_rib(rib)
    assert res["valid"] is True
    assert res["bank_name"] == "Attijariwafa Bank"
    assert res["iban"] == rib_to_iban(rib)
    assert validate_rib(rib[:-1] + ("0" if rib[-1] != "0" else "1"))["valid"] is False

    assert validate_ice("003976749000084")["valid"] is True
    assert validate_ice("003976749000000")["valid"] is False

    cin = validate_cin("be 123456")
    assert cin["valid"] is True
    assert cin["normalized"] == "BE123456"

    ph = parse_phone("+212 6 61 23 45 67")
    assert ph["valid"] is True
    assert ph["e164"] == "+212661234567"


def test_pii_roundtrip():
    rib = build_rib("230", "780", "1234567890123456")
    txt = f"RIB {rib}, CIN BE654321, tel 0661234567, email test@0xswift.space"
    r = redact_pii(txt)
    assert rib not in r["redacted"]
    assert "BE654321" not in r["redacted"]
    assert "0661234567" not in r["redacted"]
    assert rehydrate_pii(r["redacted"], r["vault"]) == txt


def test_spatial_helpers():
    gh = geohash_encode(-7.5898, 33.5731, 7)
    lon, lat = geohash_decode(gh)
    assert abs(lon + 7.5898) < 0.01 and abs(lat - 33.5731) < 0.01
    assert point_to_wkt(-7.5, 33.5, 2) == "POINT (-7.50 33.50)"
    assert gini_coefficient([10, 10, 10, 10]) == 0.0
    assert gini_coefficient([0, 0, 0, 100]) == 0.75
    hull = convex_hull([(0, 0), (1, 0), (1, 1), (0, 1), (0.5, 0.5)])
    assert len(hull) == 5
    mat = distance_matrix([(-7.5898, 33.5731), (-6.8498, 34.0209)])
    assert mat[0][1] == mat[1][0] and 80 < mat[0][1] < 95
