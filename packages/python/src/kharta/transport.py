"""Offline Multi-Modal Morocco Transport Graph & Dijkstra Router."""
from __future__ import annotations

import heapq
from typing import Dict, List, Optional, Tuple

NODES: Dict[str, Dict[str, object]] = {
    "tanger": {"name": "Tanger", "lon": -5.8327, "lat": 35.7595, "region": "01"},
    "kenitra": {"name": "Kénitra", "lon": -6.5802, "lat": 34.2610, "region": "04"},
    "rabat": {"name": "Rabat", "lon": -6.8498, "lat": 34.0209, "region": "04"},
    "casa": {"name": "Casablanca", "lon": -7.5898, "lat": 33.5731, "region": "06"},
    "fes": {"name": "Fès", "lon": -4.9998, "lat": 34.0331, "region": "03"},
    "oujda": {"name": "Oujda", "lon": -1.9086, "lat": 34.6814, "region": "02"},
    "marrakech": {"name": "Marrakech", "lon": -7.9811, "lat": 31.6295, "region": "07"},
    "agadir": {"name": "Agadir", "lon": -9.5981, "lat": 30.4278, "region": "09"},
    "laayoune": {"name": "Laâyoune", "lon": -13.2033, "lat": 27.1536, "region": "11"},
    "dakhla": {"name": "Dakhla", "lon": -15.9399, "lat": 23.7152, "region": "12"},
}

# (from, to, mode, distance_km, duration_min, cost_mad, co2_per_km_g)
EDGES: List[Tuple[str, str, str, float, float, float, float]] = [
    ("tanger", "kenitra", "lgv", 200, 50, 115, 14),
    ("kenitra", "rabat", "lgv", 42, 30, 40, 14),
    ("rabat", "casa", "lgv", 88, 48, 55, 14),
    ("tanger", "kenitra", "highway", 207, 118, 84, 145),
    ("kenitra", "rabat", "highway", 42, 30, 16, 145),
    ("rabat", "casa", "highway", 89, 58, 25, 145),
    ("rabat", "fes", "highway", 201, 122, 71, 145),
    ("fes", "oujda", "highway", 323, 192, 116, 145),
    ("rabat", "fes", "rail", 205, 165, 95, 28),
    ("fes", "oujda", "rail", 345, 330, 138, 35),
    ("casa", "marrakech", "rail", 240, 165, 105, 28),
    ("casa", "marrakech", "highway", 238, 143, 87, 145),
    ("marrakech", "agadir", "highway", 238, 148, 94, 145),
    ("marrakech", "agadir", "coach", 238, 195, 110, 27),
    ("agadir", "laayoune", "coach", 638, 560, 260, 27),
    ("laayoune", "dakhla", "coach", 530, 460, 220, 27),
    ("casa", "agadir", "air", 460, 75, 520, 210),
    ("casa", "laayoune", "air", 860, 115, 790, 210),
    ("casa", "dakhla", "air", 1360, 145, 1090, 210),
    ("tanger", "casa", "air", 295, 65, 480, 215),
]


def _build_adj() -> Dict[str, List[Tuple[str, str, float, float, float, float]]]:
    adj: Dict[str, List[Tuple[str, str, float, float, float, float]]] = {k: [] for k in NODES}
    for u, v, mode, dist, dur, cost, co2_g in EDGES:
        adj[u].append((v, mode, dist, dur, cost, co2_g))
        adj[v].append((u, mode, dist, dur, cost, co2_g))
    return adj


def find_multimodal_route(origin: str, destination: str, objective: str = "fastest") -> Optional[Dict[str, object]]:
    """Find optimal multi-modal Morocco path by fastest, cheapest, lowest_co2, or shortest."""
    src = origin.strip().lower()
    dst = destination.strip().lower()
    if src not in NODES or dst not in NODES:
        return None
    adj = _build_adj()
    seq = 0
    pq: List[Tuple[float, int, str, List[Dict[str, object]]]] = [(0.0, seq, src, [])]
    best: Dict[str, float] = {}

    while pq:
        score, _tie, node, legs = heapq.heappop(pq)
        if node in best and best[node] <= score:
            continue
        best[node] = score
        if node == dst:
            total_dist = sum(float(l["distance_km"]) for l in legs)
            total_dur = sum(float(l["duration_min"]) for l in legs)
            total_cost = sum(float(l["cost_mad"]) for l in legs)
            total_co2 = sum(float(l["co2_kg"]) for l in legs)
            return {
                "origin": src,
                "destination": dst,
                "objective": objective,
                "total_distance_km": round(total_dist, 1),
                "total_duration_min": round(total_dur, 1),
                "total_cost_mad": round(total_cost, 2),
                "total_co2_kg": round(total_co2, 2),
                "legs": legs,
            }
        for nxt, mode, dist, dur, cost, co2_g in adj[node]:
            co2_kg = (dist * co2_g) / 1000.0
            if objective == "cheapest":
                w = cost
            elif objective == "lowest_co2":
                w = co2_kg
            elif objective == "shortest":
                w = dist
            else:
                w = dur
            leg = {
                "from": node, "to": nxt, "mode": mode,
                "distance_km": dist, "duration_min": dur,
                "cost_mad": cost, "co2_kg": round(co2_kg, 2),
            }
            seq += 1
            heapq.heappush(pq, (score + w, seq, nxt, legs + [leg]))
    return None


def reachable_hubs(origin: str, max_minutes: float = 120.0) -> List[Dict[str, object]]:
    """Return Moroccan transport hubs reachable within max_minutes from origin."""
    src = origin.strip().lower()
    if src not in NODES:
        return []
    out: List[Dict[str, object]] = []
    for target in NODES:
        if target == src:
            continue
        r = find_multimodal_route(src, target, "fastest")
        if r and float(r["total_duration_min"]) <= max_minutes:
            out.append({"id": target, "name": NODES[target]["name"], "minutes": r["total_duration_min"]})
    return sorted(out, key=lambda x: float(x["minutes"]))
