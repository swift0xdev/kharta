"""Spatial Simulation: P-Median Warehouse Optimizer, Solar PV Yield & Wind Farm Estimator."""
from __future__ import annotations

import math
from typing import Dict, List

DEMAND_HUBS: List[Dict[str, object]] = [
    {"id": "casa", "name": "Casablanca", "region": "06", "lon": -7.5898, "lat": 33.5731, "weight": 7688967},
    {"id": "rabat", "name": "Rabat-Salé", "region": "04", "lon": -6.8498, "lat": 34.0209, "weight": 5132639},
    {"id": "marrakech", "name": "Marrakech", "region": "07", "lon": -7.9811, "lat": 31.6295, "weight": 4892393},
    {"id": "fes", "name": "Fès-Meknès", "region": "03", "lon": -4.9998, "lat": 34.0331, "weight": 4467911},
    {"id": "tanger", "name": "Tanger-Tétouan", "region": "01", "lon": -5.8327, "lat": 35.7595, "weight": 4030222},
    {"id": "agadir", "name": "Agadir", "region": "09", "lon": -9.5981, "lat": 30.4278, "weight": 3020431},
    {"id": "benimellal", "name": "Béni Mellal", "region": "05", "lon": -6.3498, "lat": 32.3373, "weight": 2525801},
    {"id": "oujda", "name": "Oujda", "region": "02", "lon": -1.9086, "lat": 34.6814, "weight": 2294665},
    {"id": "errachidia", "name": "Errachidia", "region": "08", "lon": -4.4266, "lat": 31.9314, "weight": 1655623},
    {"id": "laayoune", "name": "Laâyoune", "region": "11", "lon": -13.2033, "lat": 27.1536, "weight": 451028},
    {"id": "guelmim", "name": "Guelmim", "region": "10", "lon": -10.0574, "lat": 28.9870, "weight": 448685},
    {"id": "dakhla", "name": "Dakhla", "region": "12", "lon": -15.9399, "lat": 23.7152, "weight": 219965},
]

SOLAR_GHI: Dict[str, Dict[str, object]] = {
    "01": {"city": "Tanger", "lat": 35.76, "ghi": 1850.0, "pr": 0.80},
    "02": {"city": "Oujda", "lat": 34.68, "ghi": 1980.0, "pr": 0.79},
    "03": {"city": "Fès", "lat": 34.03, "ghi": 1960.0, "pr": 0.79},
    "04": {"city": "Rabat", "lat": 34.02, "ghi": 1910.0, "pr": 0.80},
    "05": {"city": "Béni Mellal", "lat": 32.34, "ghi": 2040.0, "pr": 0.78},
    "06": {"city": "Casablanca", "lat": 33.57, "ghi": 1920.0, "pr": 0.80},
    "07": {"city": "Marrakech", "lat": 31.63, "ghi": 2110.0, "pr": 0.78},
    "08": {"city": "Ouarzazate", "lat": 30.92, "ghi": 2340.0, "pr": 0.79},
    "09": {"city": "Agadir", "lat": 30.43, "ghi": 2150.0, "pr": 0.80},
    "10": {"city": "Guelmim", "lat": 28.99, "ghi": 2210.0, "pr": 0.79},
    "11": {"city": "Laâyoune", "lat": 27.15, "ghi": 2260.0, "pr": 0.79},
    "12": {"city": "Dakhla", "lat": 23.72, "ghi": 2290.0, "pr": 0.80},
}


def haversine_km(lon1: float, lat1: float, lon2: float, lat2: float) -> float:
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    return 6371.0088 * 2.0 * math.atan2(math.sqrt(a), math.sqrt(max(0.0, 1.0 - a)))


def _objective(chosen: List[int]) -> float:
    total_w = 0.0
    total_wd = 0.0
    for d in DEMAND_HUBS:
        best = min(haversine_km(float(d["lon"]), float(d["lat"]), float(DEMAND_HUBS[i]["lon"]), float(DEMAND_HUBS[i]["lat"])) for i in chosen)
        w = float(d["weight"])
        total_w += w
        total_wd += w * best
    return total_wd / max(1.0, total_w)


def optimize_warehouse_hubs(k: int = 3) -> Dict[str, object]:
    """Greedy + 1-swap Teitz-Bart P-Median optimization over Morocco's 12 regions."""
    kk = max(1, min(len(DEMAND_HUBS), int(k)))
    chosen: List[int] = []
    for _ in range(kk):
        best_i = -1
        best_val = float("inf")
        for i in range(len(DEMAND_HUBS)):
            if i in chosen:
                continue
            val = _objective(chosen + [i])
            if val < best_val:
                best_val = val
                best_i = i
        chosen.append(best_i)

    improved = True
    while improved:
        improved = False
        cur_val = _objective(chosen)
        for pos in range(len(chosen)):
            for cand in range(len(DEMAND_HUBS)):
                if cand in chosen:
                    continue
                trial = list(chosen)
                trial[pos] = cand
                if _objective(trial) + 1e-6 < cur_val:
                    chosen = trial
                    cur_val = _objective(chosen)
                    improved = True
    return {
        "k": kk,
        "selected_hubs": [DEMAND_HUBS[i]["id"] for i in chosen],
        "weighted_avg_distance_km": round(_objective(chosen), 2),
    }


def estimate_solar_pv_yield(city_or_region: str, system_kwp: float, tariff_mad: float = 1.25) -> Dict[str, object]:
    q = city_or_region.strip().lower()
    prof = SOLAR_GHI["06"]
    code = "06"
    for c, v in SOLAR_GHI.items():
        if c == q or q in str(v["city"]).lower():
            prof = v
            code = c
            break
    kwp = max(0.5, float(system_kwp))
    opt_tilt = round(float(prof["lat"]) * 0.87)
    annual_kwh = kwp * float(prof["ghi"]) * float(prof["pr"]) * 1.07
    return {
        "region_code": code,
        "city": prof["city"],
        "system_kwp": kwp,
        "optimal_tilt_deg": opt_tilt,
        "annual_yield_kwh": round(annual_kwh, 1),
        "annual_savings_mad": round(annual_kwh * tariff_mad, 2),
    }
