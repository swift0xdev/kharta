"""Lightweight zero-dependency SQL-like query helper over verified Kharta Morocco records."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

_ROOT = Path(__file__).resolve().parents[3]
_INTEL_DIR = _ROOT / "data-intel" / "data"


def load_tables() -> dict[str, list[dict[str, Any]]]:
    """Load verified RGPH 2024 tables directly from packages/data-intel/data."""
    tables: dict[str, list[dict[str, Any]]] = {}
    regions_raw = json.loads((_INTEL_DIR / "regions-intel.json").read_text(encoding="utf-8"))
    tables["regions"] = [
        {
            "code": r["code"],
            "fr": r["name"]["fr"],
            "ar": r["name"]["ar"],
            "population2024": r["population2024"],
            "growthPct": r["growthPct"],
            "businesses": r["economy"]["businesses"],
            "jobs": r["economy"]["jobs"],
            "deficitRate": r["housing"]["deficitRate"],
            "darija": r["localLanguages"].get("darija", 0),
        }
        for r in regions_raw
    ]
    prov_raw = json.loads((_INTEL_DIR / "provinces-indicators.json").read_text(encoding="utf-8"))
    tables["provinces"] = [
        {
            "code": p["code"],
            "fr": p["name"]["fr"],
            "ar": p["name"]["ar"],
            "population2024": p["population2024"],
            "unemploymentRate": p.get("unemploymentRate"),
            "higherEdPct": p.get("higherEdPct"),
        }
        for p in prov_raw
    ]
    com_raw = json.loads((_INTEL_DIR / "communes-intel.json").read_text(encoding="utf-8"))
    tables["communes"] = [
        {
            "code": c["code"],
            "fr": c["name"]["fr"],
            "ar": c["name"]["ar"],
            "businesses": c["businesses"],
            "jobs": c["jobs"],
            "dwellings": c["dwellings"],
        }
        for c in com_raw
    ]
    return tables


def query_table(
    rows: list[dict[str, Any]],
    *,
    columns: list[str] | None = None,
    where: str | None = None,
    order_by: str | None = None,
    desc: bool = False,
    limit: int | None = None,
) -> list[dict[str, Any]]:
    """Filter, sort, project, and limit in-memory Kharta records with safe operators."""
    result = list(rows)
    if where:
        m = re.fullmatch(r"\s*([a-zA-Z_][\w]*)\s*(>=|<=|!=|=|>|<|LIKE)\s*(.+?)\s*", where, re.I)
        if not m:
            raise ValueError(f"Unsupported where expression: {where!r}")
        col, op, raw_val = m.group(1), m.group(2).upper(), m.group(3).strip()
        if (raw_val.startswith("'") and raw_val.endswith("'")) or (raw_val.startswith('"') and raw_val.endswith('"')):
            val: Any = raw_val[1:-1]
        else:
            try:
                val = float(raw_val) if "." in raw_val else int(raw_val)
            except ValueError:
                val = raw_val

        def matches(row: dict[str, Any]) -> bool:
            rv = row.get(col)
            if rv is None:
                return False
            if op == "LIKE":
                pat = re.escape(str(val)).replace("%", ".*").replace("_", ".")
                return re.search(pat, str(rv), re.I) is not None
            if op == "=":
                return rv == val
            if op == "!=":
                return rv != val
            if op == ">":
                return rv > val
            if op == ">=":
                return rv >= val
            if op == "<":
                return rv < val
            if op == "<=":
                return rv <= val
            return False

        result = [r for r in result if matches(r)]

    if order_by:
        result.sort(key=lambda r: (r.get(order_by) is None, r.get(order_by) or 0), reverse=desc)
    if limit is not None:
        result = result[: max(0, limit)]
    if columns:
        result = [{c: r.get(c) for c in columns} for r in result]
    return result
