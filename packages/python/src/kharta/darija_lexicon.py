"""Moroccan Darija Corpus helpers: lexicon search, rial<->MAD, toponym etymology & COD risk."""
from __future__ import annotations

from typing import Dict, List

LEXICON: List[Dict[str, str]] = [
    {"arabizi": "salam", "ar": "سلام", "fr": "bonjour", "en": "hello", "region": "national"},
    {"arabizi": "labas", "ar": "لاباس", "fr": "ça va", "en": "how are you", "region": "national"},
    {"arabizi": "wakha", "ar": "واخا", "fr": "d'accord", "en": "okay", "region": "national"},
    {"arabizi": "tawsil", "ar": "توصيل", "fr": "livraison", "en": "delivery", "region": "national"},
    {"arabizi": "fabor", "ar": "فابور", "fr": "gratuit", "en": "free", "region": "national"},
    {"arabizi": "annuler", "ar": "أنولي", "fr": "annuler", "en": "cancel", "region": "national"},
    {"arabizi": "ntina", "ar": "نتينا", "fr": "toi (Shamal)", "en": "you (north)", "region": "shamal"},
    {"arabizi": "derwek", "ar": "دروك", "fr": "maintenant", "en": "now (oriental)", "region": "oriental"},
    {"arabizi": "tanmmirt", "ar": "تنميرت", "fr": "merci (amazigh)", "en": "thank you", "region": "souss"},
    {"arabizi": "azul", "ar": "أزول", "fr": "salut (amazigh)", "en": "hello", "region": "souss"},
]

TOPONYM_ROOTS: List[Dict[str, str]] = [
    {"prefix": "marrakech", "origin": "Amazigh", "meaning": "land of God (Amur n Wakush)"},
    {"prefix": "agadir", "origin": "Amazigh", "meaning": "fortified communal granary"},
    {"prefix": "tetouan", "origin": "Amazigh", "meaning": "the eyes / springs (Tittawin)"},
    {"prefix": "ifrane", "origin": "Amazigh", "meaning": "caves (plural of ifri)"},
    {"prefix": "tizi", "origin": "Amazigh", "meaning": "mountain pass"},
    {"prefix": "oued", "origin": "Arabic", "meaning": "river / dry valley"},
    {"prefix": "ait", "origin": "Amazigh", "meaning": "people / tribe of"},
    {"prefix": "bou", "origin": "Arabic", "meaning": "possessor of"},
    {"prefix": "sidi", "origin": "Arabic", "meaning": "lord / patron saint"},
    {"prefix": "dar", "origin": "Arabic", "meaning": "house / residence"},
]


def rial_to_mad(rial: float) -> float:
    return round(float(rial) / 20.0, 2)


def mad_to_rial(mad: float) -> float:
    return round(float(mad) * 20.0, 2)


def search_darija_lexicon(query: str) -> List[Dict[str, str]]:
    q = query.strip().lower()
    if not q:
        return list(LEXICON)
    return [
        row for row in LEXICON
        if q in row["arabizi"].lower() or q in row["ar"] or q in row["fr"].lower() or q in row["en"].lower()
    ]


def analyze_toponym_etymology(place: str) -> List[Dict[str, str]]:
    p = place.strip().lower()
    return [r for r in TOPONYM_ROOTS if r["prefix"] in p]


def score_cod_order_risk(message: str) -> Dict[str, object]:
    low = message.lower()
    cancel_hits = [w for w in ("annul", "cancel", "bghitch", "mabghitch", "lghi") if w in low]
    confirm_hits = [w for w in ("confirm", "wakha", "safi", "sift") if w in low]
    score = min(100, max(0, 20 + len(cancel_hits) * 45 - len(confirm_hits) * 15))
    band = "high" if score >= 60 else ("medium" if score >= 35 else "low")
    return {"risk_score": score, "risk_band": band, "cancel_signals": cancel_hits, "confirm_signals": confirm_hits}
