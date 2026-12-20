"""Moroccan parcel shipping zone estimator and 2-opt TSP optimizer (`kharta.logistics`)."""

from __future__ import annotations

import math
from typing import Any

CITY_COORDS: dict[str, tuple[float, float, str]] = {
    "casablanca": (-7.5898, 33.5731, "06"),
    "rabat": (-6.8498, 34.0209, "04"),
    "sale": (-6.7985, 34.0531, "04"),
    "temara": (-6.9066, 33.9287, "04"),
    "fes": (-5.0003, 34.0331, "03"),
    "marrakech": (-7.9811, 31.6295, "07"),
    "tanger": (-5.834, 35.7595, "01"),
    "agadir": (-9.5981, 30.4278, "09"),
    "meknes": (-5.5473, 33.8935, "03"),
    "oujda": (-1.9086, 34.6814, "02"),
    "kenitra": (-6.5802, 34.261, "04"),
    "tetouan": (-5.3684, 35.5785, "01"),
    "laayoune": (-13.1999, 27.1536, "11"),
    "dakhla": (-15.9399, 23.7152, "12"),
}


def _haversine_km(lon1: float, lat1: float, lon2: float, lat2: float) -> float:
    r = 6371.0088
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = math.radians(lat2 - lat1), math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return r * 2 * math.atan2(math.sqrt(a), math.sqrt(max(0.0, 1.0 - a)))


def volumetric_weight_kg(length_cm: float, width_cm: float, height_cm: float, divisor: float = 5000.0) -> float:
    if length_cm <= 0 or width_cm <= 0 or height_cm <= 0 or divisor <= 0:
        return 0.0
    return round((length_cm * width_cm * height_cm) / divisor, 2)


def resolve_zone(origin: str, destination: str) -> dict[str, Any]:
    o = CITY_COORDS.get(origin.strip().lower())
    d = CITY_COORDS.get(destination.strip().lower())
    if not o or not d:
        return {"zone": 3, "distance_km": None}
    km = round(_haversine_km(o[0], o[1], d[0], d[1]), 1)
    if km <= 35:
        z = 1
    elif d[2] in {"10", "11", "12"} or km >= 650:
        z = 4
    elif destination.strip().lower() in {"casablanca", "rabat", "sale", "temara", "tanger", "marrakech", "fes", "meknes", "agadir"} and km < 420:
        z = 2
    else:
        z = 3
    return {"zone": z, "distance_km": km}


def optimize_tsp(stops: list[tuple[str, float, float]], return_to_origin: bool = False) -> dict[str, Any]:
    """Nearest-neighbor + 2-opt optimizer for `(id, lon, lat)` stops anchored at stop 0."""
    if len(stops) <= 2:
        return {"order": [s[0] for s in stops], "distance_km": 0.0}
    unvisited = stops[1:]
    path = [stops[0]]
    while unvisited:
        cur = path[-1]
        best_i = min(range(len(unvisited)), key=lambda i: _haversine_km(cur[1], cur[2], unvisited[i][1], unvisited[i][2]))
        path.append(unvisited.pop(best_i))

    improved = True
    while improved:
        improved = False
        for i in range(1, len(path) - 1):
            for k in range(i + 1, len(path)):
                before, a, b = path[i - 1], path[i], path[k]
                after = path[k + 1] if k + 1 < len(path) else (path[0] if return_to_origin else None)
                old_c = _haversine_km(before[1], before[2], a[1], a[2]) + (_haversine_km(b[1], b[2], after[1], after[2]) if after else 0.0)
                new_c = _haversine_km(before[1], before[2], b[1], b[2]) + (_haversine_km(a[1], a[2], after[1], after[2]) if after else 0.0)
                if new_c + 1e-6 < old_c:
                    path[i : k + 1] = reversed(path[i : k + 1])
                    improved = True

    total = sum(_haversine_km(path[i][1], path[i][2], path[i + 1][1], path[i + 1][2]) for i in range(len(path) - 1))
    if return_to_origin:
        total += _haversine_km(path[-1][1], path[-1][2], path[0][1], path[0][2])
    return {"order": [s[0] for s in path], "distance_km": round(total, 1)}
