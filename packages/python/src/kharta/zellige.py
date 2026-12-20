"""Pure-Python Moroccan Zellige rosette geometry & SVG/DXF exporters."""

from __future__ import annotations

import math


def build_rosette_svg(
    fold: int = 12,
    radius: float = 100.0,
    inner_ratio: float = 0.56,
    core_color: str = "#0e3b82",
    petal_color: str = "#1d5fa7",
    mortar: str = "#e8e2d5",
) -> str:
    sector = (2 * math.pi) / fold
    star_pts: list[tuple[float, float]] = []
    for i in range(fold):
        a = i * sector - math.pi / 2
        star_pts.append((math.cos(a) * radius * 0.85, math.sin(a) * radius * 0.85))
        va = a + sector * 0.5
        star_pts.append((math.cos(va) * radius * 0.85 * inner_ratio, math.sin(va) * radius * 0.85 * inner_ratio))

    d_core = "".join(f"{'M' if i == 0 else 'L'}{x:.2f},{y:.2f}" for i, (x, y) in enumerate(star_pts)) + "Z"
    petals: list[str] = []
    for i in range(fold):
        p = star_pts[i * 2]
        vl = star_pts[(i * 2 - 1) % (fold * 2)]
        vr = star_pts[(i * 2 + 1) % (fold * 2)]
        a = i * sector - math.pi / 2
        tip = (math.cos(a) * radius * 0.96, math.sin(a) * radius * 0.96)
        dp = f"M{vl[0]:.2f},{vl[1]:.2f}L{p[0]:.2f},{p[1]:.2f}L{vr[0]:.2f},{vr[1]:.2f}L{tip[0]:.2f},{tip[1]:.2f}Z"
        petals.append(f'<path d="{dp}" fill="{petal_color}" stroke="{mortar}" stroke-width="1"/>')

    vb = f"{-radius - 10:.1f} {-radius - 10:.1f} {(radius + 10) * 2:.1f} {(radius + 10) * 2:.1f}"
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{int((radius + 10) * 2)}" height="{int((radius + 10) * 2)}">'
        f'<rect x="{-radius - 10:.1f}" y="{-radius - 10:.1f}" width="{(radius + 10) * 2:.1f}" height="{(radius + 10) * 2:.1f}" fill="{mortar}"/>'
        + "".join(petals)
        + f'<path d="{d_core}" fill="{core_color}" stroke="{mortar}" stroke-width="1.2"/></svg>'
    )
