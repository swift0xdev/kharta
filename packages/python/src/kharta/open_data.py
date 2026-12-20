"""Morocco Open Data Crosswalk, Education & Simple BFS Knowledge Graph."""
from __future__ import annotations

from collections import deque
from typing import Dict, List, Optional

REGION_CROSSWALK: List[Dict[str, object]] = [
    {"code": "01", "name": "Tanger-Tétouan-Al Hoceïma", "capital": "Tanger", "airport": "TNG", "port": "MAPTM"},
    {"code": "02", "name": "Oriental", "capital": "Oujda", "airport": "OUD", "port": "MANDR"},
    {"code": "03", "name": "Fès-Meknès", "capital": "Fès", "airport": "FEZ", "port": ""},
    {"code": "04", "name": "Rabat-Salé-Kénitra", "capital": "Rabat", "airport": "RBA", "port": "MAKEN"},
    {"code": "05", "name": "Béni Mellal-Khénifra", "capital": "Béni Mellal", "airport": "BEM", "port": ""},
    {"code": "06", "name": "Casablanca-Settat", "capital": "Casablanca", "airport": "CMN", "port": "MACAS"},
    {"code": "07", "name": "Marrakech-Safi", "capital": "Marrakech", "airport": "RAK", "port": "MASFI"},
    {"code": "08", "name": "Drâa-Tafilalet", "capital": "Errachidia", "airport": "ERH", "port": ""},
    {"code": "09", "name": "Souss-Massa", "capital": "Agadir", "airport": "AGA", "port": "MAAGA"},
    {"code": "10", "name": "Guelmim-Oued Noun", "capital": "Guelmim", "airport": "GLN", "port": "MATTA"},
    {"code": "11", "name": "Laâyoune-Sakia El Hamra", "capital": "Laâyoune", "airport": "EUN", "port": "MAEUN"},
    {"code": "12", "name": "Dakhla-Oued Ed-Dahab", "capital": "Dakhla", "airport": "VIL", "port": "MAVIL"},
]

EDUCATION: List[Dict[str, str]] = [
    {"acronym": "UM5", "name": "Université Mohammed V de Rabat", "city": "Rabat", "region": "04"},
    {"acronym": "UH2C", "name": "Université Hassan II de Casablanca", "city": "Casablanca", "region": "06"},
    {"acronym": "ENSIAS", "name": "École Nationale Supérieure d'Informatique", "city": "Rabat", "region": "04"},
    {"acronym": "EMI", "name": "École Mohammadia d'Ingénieurs", "city": "Rabat", "region": "04"},
    {"acronym": "UM6P", "name": "Université Mohammed VI Polytechnique", "city": "Ben Guerir", "region": "07"},
    {"acronym": "1337", "name": "1337 Coding School", "city": "Khouribga", "region": "05"},
]


def find_education(query: str) -> List[Dict[str, str]]:
    q = query.strip().lower()
    if not q:
        return list(EDUCATION)
    return [e for e in EDUCATION if q in e["acronym"].lower() or q in e["name"].lower() or q in e["city"].lower()]


def find_knowledge_path(start: str, goal: str) -> Optional[List[str]]:
    """Find shortest path across the Morocco region/capital/airport/port graph."""
    adj: Dict[str, List[str]] = {}

    def link(a: str, b: str) -> None:
        adj.setdefault(a, []).append(b)
        adj.setdefault(b, []).append(a)

    for r in REGION_CROSSWALK:
        rid = f"region:{r['code']}"
        link(rid, f"city:{r['capital']}")
        if r["airport"]:
            link(rid, f"airport:{r['airport']}")
        if r["port"]:
            link(rid, f"port:{r['port']}")
    for a, b in [("01", "04"), ("04", "06"), ("04", "03"), ("03", "02"), ("06", "05"), ("06", "07"), ("07", "09"), ("09", "10"), ("10", "11"), ("11", "12"), ("05", "08"), ("03", "08")]:
        link(f"region:{a}", f"region:{b}")

    if start not in adj or goal not in adj:
        return None
    q: deque[List[str]] = deque([[start]])
    seen = {start}
    while q:
        path = q.popleft()
        cur = path[-1]
        if cur == goal:
            return path
        for nxt in adj.get(cur, []):
            if nxt not in seen:
                seen.add(nxt)
                q.append(path + [nxt])
    return None
