"""Zero-dependency SVG bar & sparkline chart generators (Python parity)."""

from __future__ import annotations

import html
from typing import Sequence


def render_bar_svg(
    items: Sequence[tuple[str, float]],
    *,
    title: str = "Chart",
    width: int = 720,
    suffix: str = "",
    sort_desc: bool = True,
) -> str:
    rows = sorted(items, key=lambda x: x[1], reverse=True) if sort_desc else list(items)
    height = max(200, 96 + len(rows) * 32)
    pad_l, pad_r, top = 165, 72, 66
    inner_w = max(120, width - pad_l - pad_r)
    peak = max([abs(v) for _, v in rows] or [1.0]) or 1.0
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}" font-family="Inter,system-ui,sans-serif">',
        f'<rect width="{width}" height="{height}" rx="10" fill="#090b10"/>',
        f'<text x="22" y="34" fill="#f1f5f9" font-size="18" font-weight="700">{html.escape(title)}</text>',
    ]
    for i, (label, val) in enumerate(rows):
        y = top + i * 32
        bw = max(2.0, (abs(val) / peak) * inner_w)
        color = "#00a896" if val >= 0 else "#ef4444"
        parts.append(f'<text x="{pad_l - 10}" y="{y + 16}" fill="#e2e8f0" font-size="12" text-anchor="end">{html.escape(label[:22])}</text>')
        parts.append(f'<rect x="{pad_l}" y="{y + 3}" width="{bw:.1f}" height="20" rx="3" fill="{color}"/>')
        parts.append(f'<text x="{pad_l + bw + 6:.1f}" y="{y + 16}" fill="#94a3b8" font-size="11" font-weight="600">{val:,.1f}{html.escape(suffix)}</text>')
    parts.append("</svg>")
    return "\n".join(parts)


def render_sparkline_svg(values: Sequence[float], *, width: int = 160, height: int = 38, color: str = "#d4af37") -> str:
    if not values:
        return f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}"></svg>'
    lo, hi = min(values), max(values)
    span = (hi - lo) or 1.0
    pts = [
        (width / 2 if len(values) == 1 else (i / (len(values) - 1)) * (width - 6) + 3, height - 4 - ((v - lo) / span) * (height - 8))
        for i, v in enumerate(values)
    ]
    poly = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    lx, ly = pts[-1]
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}"><polyline points="{poly}" fill="none" stroke="{color}" stroke-width="2"/><circle cx="{lx:.1f}" cy="{ly:.1f}" r="2.6" fill="{color}"/></svg>'
