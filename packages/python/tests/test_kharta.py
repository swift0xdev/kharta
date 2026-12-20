from kharta import Kharta, haversine_km


def test_layers_and_crc():
    k = Kharta()
    regs = k.load_layer("regions", 1)
    provs = k.load_layer("provinces", 1)
    coms = k.load_layer("communes", 1)
    assert len(regs.features) == 12
    assert len(provs.features) == 75
    assert len(coms.features) == 1502


def test_multilingual_search():
    k = Kharta()
    assert k.search("casa")[0]["entry"]["fr"] == "Casablanca"
    assert k.search("الدار البيضاء")[0]["entry"]["fr"] == "Casablanca"
    assert k.search("ⵎⵕⵕⴰⴽⵛ")[0]["entry"]["fr"] == "Marrakech"
    assert k.search("da5la")[0]["entry"]["fr"] == "Dakhla"
    assert k.search("l3ayoun")[0]["entry"]["fr"] == "Laâyoune"
    assert k.search("73000")[0]["entry"]["fr"] == "Dakhla"


def test_point_lookup_north_to_south():
    k = Kharta()
    assert k.point_lookup(-7.5898, 33.5731, "regions")["code"] == "06"
    assert k.point_lookup(-5.8327, 35.7595, "regions")["code"] == "01"
    assert k.point_lookup(-13.2033, 27.1536, "regions")["code"] == "11"
    assert k.point_lookup(-15.9399, 23.7152, "regions")["code"] == "12"
    assert k.point_lookup(2.3522, 48.8566, "regions") is None


def test_haversine_sanity():
    d = haversine_km((-7.5898, 33.5731), (-6.8498, 34.0209))
    assert 80 < d < 95
