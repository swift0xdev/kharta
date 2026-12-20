"""Offline spatial analytics & interchange helpers for Python."""

from __future__ import annotations

import math

from . import haversine_km

_BASE32 = "0123456789bcdefghjkmnpqrstuvwxyz"


def geohash_encode(lon: float, lat: float, precision: int = 7) -> str:
    min_lat, max_lat = -90.0, 90.0
    min_lon, max_lon = -180.0, 180.0
    even = True
    bit = 0
    ch = 0
    out: list[str] = []
    while len(out) < precision:
        if even:
            mid = (min_lon + max_lon) * 0.5
            if lon >= mid:
                ch |= 1 << (4 - bit)
                min_lon = mid
            else:
                max_lon = mid
        else:
            mid = (min_lat + max_lat) * 0.5
            if lat >= mid:
                ch |= 1 << (4 - bit)
                min_lat = mid
            else:
                max_lat = mid
        even = not even
        if bit < 4:
            bit += 1
        else:
            out.append(_BASE32[ch])
            bit = 0
            ch = 0
    return "".join(out)


def geohash_decode(gh: str) -> tuple[float, float]:
    min_lat, max_lat = -90.0, 90.0
    min_lon, max_lon = -180.0, 180.0
    even = True
    for c in gh.lower():
        idx = _BASE32.index(c)
        for bit in range(4, -1, -1):
            mask = 1 << bit
            if even:
                mid = (min_lon + max_lon) * 0.5
                if idx & mask:
                    min_lon = mid
                else:
                    max_lon = mid
            else:
                mid = (min_lat + max_lat) * 0.5
                if idx & mask:
                    min_lat = mid
                else:
                    max_lat = mid
            even = not even
    return ((min_lon + max_lon) * 0.5, (min_lat + max_lat) * 0.5)


def convex_hull(points: list[tuple[float, float]]) -> list[tuple[float, float]]:
    pts = sorted(set(points))
    if len(pts) <= 2:
        return pts + ([pts[0]] if pts else [])

    def cross(o: tuple[float, float], a: tuple[float, float], b: tuple[float, float]) -> float:
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    lower: list[tuple[float, float]] = []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)
    upper: list[tuple[float, float]] = []
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)
    ring = lower[:-1] + upper[:-1]
    return ring + [ring[0]]


def gini_coefficient(values: list[float]) -> float:
    clean = sorted(v for v in values if math.isfinite(v) and v >= 0)
    n = len(clean)
    total = sum(clean)
    if n == 0 or total == 0:
        return 0.0
    weighted = sum((2 * (i + 1) - n - 1) * v for i, v in enumerate(clean))
    return round(weighted / (n * total), 4)


def point_to_wkt(lon: float, lat: float, precision: int = 6) -> str:
    return f"POINT ({lon:.{precision}f} {lat:.{precision}f})"


def distance_matrix(points: list[tuple[float, float]]) -> list[list[float]]:
    n = len(points)
    mat = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(i + 1, n):
            d = round(haversine_km(points[i], points[j]), 2)
            mat[i][j] = d
            mat[j][i] = d
    return mat
