"""Deterministic Moroccan identifiers, banking, phone & CNDP Loi 09-08 PII vault."""

from __future__ import annotations

import re
from typing import Any

_AR_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹", "01234567890123456789")

MA_BANK_CODES = {
    "001": "Bank Al-Maghrib",
    "007": "Attijariwafa Bank",
    "011": "Bank of Africa",
    "013": "BMCI",
    "021": "Crédit du Maroc",
    "022": "Société Générale Maroc (Saham Bank)",
    "101": "Banque Centrale Populaire",
    "225": "Crédit Agricole du Maroc",
    "230": "CIH Bank",
    "310": "Trésorerie Générale du Royaume (TGR)",
    "350": "Al Barid Bank",
    "362": "CFG Bank",
}


def only_digits(text: str) -> str:
    return re.sub(r"\D", "", text.translate(_AR_DIGITS))


def compute_mod97_key(base_digits: str) -> str:
    key = 97 - ((int(base_digits) * 100) % 97)
    return f"{key:02d}"


def iso7064_mod97(text: str) -> int:
    rem = 0
    for ch in text.upper():
        if ch.isdigit():
            rem = (rem * 10 + (ord(ch) - 48)) % 97
        elif "A" <= ch <= "Z":
            rem = (rem * 100 + (ord(ch) - 55)) % 97
    return rem


def build_rib(bank_code: str, branch_code: str, account: str) -> str:
    base = f"{only_digits(bank_code).zfill(3)[-3:]}{only_digits(branch_code).zfill(3)[-3:]}{only_digits(account).zfill(16)[-16:]}"
    return f"{base}{compute_mod97_key(base)}"


def rib_to_iban(rib: str) -> str:
    d = only_digits(rib)
    if len(d) != 24:
        raise ValueError("RIB must be 24 digits")
    check = 98 - iso7064_mod97(f"{d}MA00")
    return f"MA{check:02d}{d}"


def validate_rib(text: str) -> dict[str, Any]:
    raw = only_digits(text)
    if len(raw) != 24:
        return {"valid": False, "raw": raw, "reason": f"Expected 24 digits, got {len(raw)}"}
    expected = compute_mod97_key(raw[:22])
    valid = raw[22:] == expected
    return {
        "valid": valid,
        "raw": raw,
        "bank_code": raw[:3],
        "bank_name": MA_BANK_CODES.get(raw[:3]),
        "branch_code": raw[3:6],
        "account": raw[6:22],
        "check_key": raw[22:],
        "expected_key": expected,
        "iban": rib_to_iban(raw) if valid else None,
    }


def validate_moroccan_iban(text: str) -> dict[str, Any]:
    """Validate a 28-character Moroccan IBAN (`MA` + 2 check digits + 24-digit RIB)."""
    clean = re.sub(r"[^A-Z0-9]", "", text.upper())
    if not clean.startswith("MA") or len(clean) != 28:
        return {"valid": False, "formatted": None, "rib_valid": False, "rib": None, "reason": "Expected 28 chars starting with MA."}
    rib = clean[4:]
    if not rib.isdigit():
        return {"valid": False, "formatted": None, "rib_valid": False, "rib": None, "reason": "IBAN body must be 24 numeric digits."}
    mod_ok = iso7064_mod97(f"{rib}{clean[:4]}") == 1
    rib_ok = bool(validate_rib(rib)["valid"])
    formatted = " ".join(clean[i:i+4] for i in range(0, 28, 4))
    return {"valid": mod_ok and rib_ok, "formatted": formatted, "rib_valid": rib_ok, "rib": rib}


def validate_ice(text: str) -> dict[str, Any]:
    raw = only_digits(text)
    if len(raw) != 15:
        return {"valid": False, "raw": raw, "reason": f"Expected 15 digits, got {len(raw)}"}
    expected = compute_mod97_key(raw[:13])
    return {
        "valid": raw[13:] == expected,
        "raw": raw,
        "company_root": raw[:9],
        "establishment_code": raw[9:13],
        "check_key": raw[13:],
        "expected_key": expected,
    }


def validate_cin(text: str) -> dict[str, Any]:
    clean = re.sub(r"[\s\-_.]", "", text.translate(_AR_DIGITS).upper())
    m = re.fullmatch(r"([A-Z]{1,2})(\d{3,7})", clean)
    if not m:
        return {"valid": False, "normalized": clean}
    series, num = m.group(1), m.group(2)
    return {
        "valid": True,
        "normalized": clean,
        "series": series,
        "number": num,
        "masked": f"{series}{'*' * max(0, len(num) - 2)}{num[-2:]}",
    }


def parse_phone(text: str) -> dict[str, Any]:
    d = only_digits(text)
    nsn: str | None = None
    if d.startswith("00212") and len(d) == 14:
        nsn = d[5:]
    elif d.startswith("212") and len(d) == 12:
        nsn = d[3:]
    elif d.startswith("0") and len(d) == 10:
        nsn = d[1:]
    elif len(d) == 9 and d[0] in "567":
        nsn = d
    if not nsn or not re.fullmatch(r"[567]\d{8}", nsn):
        return {"valid": False, "e164": None}
    return {
        "valid": True,
        "e164": f"+212{nsn}",
        "national": f"0{nsn[0]} {nsn[1:3]} {nsn[3:5]} {nsn[5:7]} {nsn[7:9]}",
        "type": "landline" if nsn[0] == "5" else "mobile",
    }


def redact_pii(text: str) -> dict[str, Any]:
    """Reversibly tokenize Moroccan PII (RIB, ICE, +212 phone, email, CIN)."""
    cin_hints = {
        "A", "AB", "AD", "AE", "AG", "AJ", "AS", "AY", "B", "BA", "BB", "BE", "BF", "BH", "BJ", "BK", "BL", "BM", "BW",
        "C", "CB", "CD", "CN", "D", "DA", "DB", "DC", "DJ", "DN", "DO", "E", "EA", "EC", "EE", "EF", "F", "FA", "FB", "FC",
        "FH", "FL", "G", "GA", "GB", "GK", "GM", "GN", "GY", "H", "HA", "HH", "I", "IA", "IB", "IC", "ID", "IE", "J", "JA",
        "JB", "JC", "JD", "JE", "JF", "JH", "JK", "JM", "JT", "K", "KA", "KB", "L", "LA", "LB", "LC", "LE", "M", "MA", "MC",
        "MD", "ME", "N", "O", "OD", "P", "PA", "PB", "Q", "QA", "R", "S", "SA", "SB", "SH", "SJ", "SL", "T", "TA", "TC",
        "TK", "U", "UA", "UB", "UC", "V", "VA", "VM", "W", "WA", "WB", "X", "XA", "Y", "Z", "ZG", "ZH", "ZT",
    }
    cin_ctx = re.compile(r"\b(cin|cnie|carte|identit[eé]|بطاقة)\b", re.I)
    patterns = [
        ("IBAN_MA", re.compile(r"\bMA\d{2}[\s-]?(?:\d{4}[\s-]?){5}\d{4}\b", re.I)),
        ("RIB", re.compile(r"(?<!\d)\d{3}[\s-]?\d{3}[\s-]?\d{16}[\s-]?\d{2}(?!\d)")),
        ("ICE", re.compile(r"(?<!\d)\d{9}[\s-]?\d{4}[\s-]?\d{2}(?!\d)")),
        ("PHONE_MA", re.compile(r"(?:\+|00)212[\s.-]?[567](?:[\s.-]?\d){8}\b|\b0[567](?:[\s.-]?\d){8}\b")),
        ("EMAIL", re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")),
        ("CIN", re.compile(r"\b([A-Za-z]{1,2})(\s?)(\d{4,7})\b")),
    ]
    spans: list[tuple[int, int, str, str]] = []
    for kind, pat in patterns:
        for m in pat.finditer(text):
            s, e = m.span()
            if any(s < oe and e > os_ for os_, oe, _, _ in spans):
                continue
            val = m.group(0)
            if kind == "RIB" and not validate_rib(val)["valid"]:
                continue
            if kind == "ICE" and not validate_ice(val)["valid"]:
                continue
            if kind == "PHONE_MA" and not parse_phone(val)["valid"]:
                continue
            if kind == "CIN":
                series = m.group(1).upper()
                has_space = bool(m.group(2))
                window = text[max(0, s - 24):e + 12]
                if has_space and not cin_ctx.search(window):
                    continue
                if series not in cin_hints and not cin_ctx.search(window):
                    continue
            spans.append((s, e, kind, val))
    spans.sort(key=lambda x: x[0])
    vault: dict[str, str] = {}
    counts: dict[str, int] = {}
    out: list[str] = []
    cur = 0
    for s, e, kind, val in spans:
        out.append(text[cur:s])
        counts[kind] = counts.get(kind, 0) + 1
        tok = f"<MA_{kind}_{counts[kind]}>"
        vault[tok] = val
        out.append(tok)
        cur = e
    out.append(text[cur:])
    return {"redacted": "".join(out), "vault": vault, "count": len(spans)}


def rehydrate_pii(text: str, vault: dict[str, str]) -> str:
    out = text
    for tok, raw in vault.items():
        out = out.replace(tok, raw)
    return out
