"""High-level Python API for Kharta Morocco geospatial data."""

from __future__ import annotations

import json
import math
import re
import unicodedata
from pathlib import Path
from typing import Any

from .khb import KhbFeature, KhbLayer, decode_khb, load_khb

_DATA_DIR = Path(__file__).resolve().parents[3] / "data" / "data"

_AR_DIACRITICS = re.compile(r"[\u0610-\u061A\u064B-\u065F\u0670\u0640]")
_NON_WORD = re.compile(r"[^a-z0-9\s]")


def _norm_ar(text: str) -> str:
    s = _AR_DIACRITICS.sub("", text)
    s = s.replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ة", "ه").replace("ى", "ي")
    return " ".join(s.split())


def _norm_lat(text: str) -> str:
    s = unicodedata.normalize("NFD", text.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"[-_'’`/.,()]+", " ", s)
    s = _NON_WORD.sub("", s)
    return " ".join(s.split())


def _arabizi_skeleton(text: str) -> str:
    s = _norm_lat(text)
    if re.fullmatch(r"\d{5}", s):
        return s
    for src, dst in (("3", "a"), ("7", "h"), ("9", "q"), ("5", "kh"), ("8", "gh"), ("2", "a")):
        s = s.replace(src, dst)
    s = re.sub(r"ch|sh", "s", s)
    s = s.replace("kh", "x").replace("gh", "g").replace("ou", "u").replace("oo", "u").replace("y", "i")
    s = re.sub(r"[qk]", "k", s)
    s = re.sub(r"\s+", "", s)
    s = re.sub(r"(.)\1+", r"\1", s)
    return s


def haversine_km(a: tuple[float, float], b: tuple[float, float]) -> float:
    """Spherical WGS84 distance in km between (lon, lat) tuples."""
    r = 6371.0088
    lat1, lat2 = math.radians(a[1]), math.radians(b[1])
    dlat = lat2 - lat1
    dlon = math.radians(b[0] - a[0])
    h = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    return r * 2 * math.atan2(math.sqrt(h), math.sqrt(max(0.0, 1.0 - h)))


def _point_in_ring(lon: float, lat: float, ring: list[tuple[float, float]]) -> bool:
    inside = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i]
        xj, yj = ring[j]
        if (yi > lat) != (yj > lat) and lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi:
            inside = not inside
        j = i
    return inside


def _point_in_feature(lon: float, lat: float, feat: KhbFeature) -> bool:
    b = feat.bbox
    if not (b[0] <= lon <= b[2] and b[1] <= lat <= b[3]):
        return False
    for poly in feat.polygons:
        if not poly:
            continue
        if _point_in_ring(lon, lat, poly[0]):
            if not any(_point_in_ring(lon, lat, hole) for hole in poly[1:]):
                return True
    return False


class Kharta:
    """Offline Python interface to verified Kharta Morocco `.khb` layers & gazetteer."""

    def __init__(self, data_dir: str | Path | None = None) -> None:
        self.data_dir = Path(data_dir) if data_dir else _DATA_DIR
        self._layers: dict[str, KhbLayer] = {}
        self._gaz: list[dict[str, Any]] | None = None

    def load_layer(self, name: str = "regions", lod: int = 1) -> KhbLayer:
        key = f"{name}.lod{lod}.khb"
        if key not in self._layers:
            self._layers[key] = load_khb(self.data_dir / key)
        return self._layers[key]

    def gazetteer(self) -> list[dict[str, Any]]:
        if self._gaz is None:
            self._gaz = json.loads((self.data_dir / "gazetteer.json").read_text(encoding="utf-8"))
        return self._gaz

    def search(self, query: str, limit: int = 5) -> list[dict[str, Any]]:
        q = query.strip()
        if not q:
            return []
        q_lat = _norm_lat(q)
        q_ar = _norm_ar(q)
        q_sk = _arabizi_skeleton(q)
        scored: list[tuple[float, dict[str, Any]]] = []
        for entry in self.gazetteer():
            score = 0.0
            if q.lower() == str(entry["code"]).lower():
                score = 1.0
            elif q in entry.get("postcodes", ()):
                score = 0.97
            elif q == entry.get("zgh"):
                score = 1.0
            elif q_ar and q_ar == _norm_ar(entry.get("ar", "")):
                score = 1.0
            elif q_lat and q_lat == _norm_lat(entry.get("fr", "")):
                score = 1.0
            elif q_lat and any(q_lat == _norm_lat(a) for a in entry.get("aliases", ())):
                score = 0.96
            elif q_sk and q_sk == _arabizi_skeleton(entry.get("fr", "")):
                score = 0.91
            elif q_sk and any(q_sk == _arabizi_skeleton(a) for a in entry.get("aliases", ())):
                score = 0.9
            elif q_lat and _norm_lat(entry.get("fr", "")).startswith(q_lat):
                score = 0.82
            if score > 0:
                pop = float(entry.get("pop", 0) or 0)
                level = entry.get("level", "")
                level_boost = {"commune": 0.04, "province": 0.02, "region": 0.01, "arrondissement": 0.0}.get(level, 0.0)
                urban_bonus = 0.025 if level == "commune" and entry.get("type") == "urban" else 0.0
                score = min(1.0, score * 0.9 + min(0.1, math.log10(max(10.0, pop)) * 0.015) + level_boost + urban_bonus)
                scored.append((score, entry))
        scored.sort(key=lambda item: (-item[0], -(item[1].get("pop", 0) or 0)))
        return [{"score": round(s, 4), "entry": e} for s, e in scored[:limit]]

    def point_lookup(self, lon: float, lat: float, level: str = "regions", lod: int = 1) -> dict[str, Any] | None:
        layer = self.load_layer(level, lod)
        for feat in layer.features:
            if _point_in_feature(lon, lat, feat):
                return feat.meta
        return None


from . import calendar_ma, charts, darija_lexicon, directory, geo_sim, logistics, lookup, nlp, open_data, sql, tax_ma, tax_pcge, transport

__all__ = [
    "Kharta",
    "KhbFeature",
    "KhbLayer",
    "decode_khb",
    "load_khb",
    "haversine_km",
    "nlp",
    "sql",
    "charts",
    "directory",
    "lookup",
    "calendar_ma",
    "logistics",
    "tax_ma",
    "tax_pcge",
    "transport",
    "geo_sim",
    "darija_lexicon",
    "open_data",
]
