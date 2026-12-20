"""Unified Python omni-lookup (`kharta.lookup`) mirroring `@kharta/intel-lookup`."""

from __future__ import annotations

import re
from typing import Any

from .directory import decode_plate, find_bank, lookup_cin_prefix, resolve_phone_detailed
from .standards import only_digits, validate_cin, validate_ice, validate_moroccan_iban, validate_rib


def omni_lookup(raw_query: str) -> dict[str, Any]:
    """Auto-classify any Moroccan identifier or directory query and return enriched results."""
    q = raw_query.strip()
    if not q:
        return {"query": q, "kind": "unknown", "data": None}

    if re.match(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$", q):
        local, domain = q.split("@", 1)
        masked = f"{local[:2]}***@{domain}" if len(local) > 2 else f"**@{domain}"
        return {"query": q, "kind": "email", "data": {"masked": masked, "domain": domain.lower(), "is_ma": domain.lower().endswith(".ma")}}

    if re.match(r"^MA\d{2}[\s-]?(?:\d{4}[\s-]?){5}\d{4}$", q, re.IGNORECASE):
        ib = validate_moroccan_iban(q)
        bank = find_bank(ib["rib"][:3]) if ib.get("rib") else []
        return {"query": q, "kind": "iban", "data": {**ib, "bank": bank[0] if bank else None}}

    digits = only_digits(q)
    stripped = re.sub(r"[\s.()-]", "", q).lstrip("+")
    if stripped.isdigit():
        if digits in {"15", "17", "19", "112", "121", "141", "150", "160", "177", "220", "888", "5050"}:
            return {"query": q, "kind": "short_code", "data": resolve_phone_detailed(digits)}
        if len(digits) == 24:
            rib = validate_rib(digits)
            bank = find_bank(digits[:3])
            return {"query": q, "kind": "rib", "data": {**rib, "bank": bank[0] if bank else None}}
        if len(digits) == 15:
            return {"query": q, "kind": "ice", "data": {**validate_ice(digits), "official_portal": "https://www.directinfo.ma"}}
        if (
            (digits.startswith("00212") and len(digits) == 14)
            or (digits.startswith("212") and len(digits) == 12)
            or (digits.startswith("0") and len(digits) == 10 and digits[1] in "5678")
            or (len(digits) == 9 and digits[0] in "5678")
        ):
            return {"query": q, "kind": "phone", "data": resolve_phone_detailed(digits)}
        if len(digits) <= 3:
            banks = find_bank(digits)
            if banks:
                return {"query": q, "kind": "bank", "data": banks}

    plate = decode_plate(q)
    if plate.get("valid"):
        return {"query": q, "kind": "plate", "data": plate}

    cin_m = re.match(r"^(?:CIN|CNIE)?[\s:#-]*([A-Za-z]{1,2}\s?\d{3,7})$", q, re.IGNORECASE)
    if cin_m:
        cin = validate_cin(cin_m.group(1))
        series = lookup_cin_prefix(cin["series"]) if cin.get("series") else None
        return {"query": q, "kind": "cin", "data": {**cin, "series_info": series}}

    banks = find_bank(q)
    if banks:
        return {"query": q, "kind": "bank", "data": banks}

    return {"query": q, "kind": "unknown", "data": None}
