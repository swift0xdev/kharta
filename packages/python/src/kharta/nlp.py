"""Zero-dependency Moroccan Darija, Arabizi, Arabic & Tifinagh NLP toolkit (Python parity)."""

from __future__ import annotations

import re
import unicodedata
from typing import Any

ARABIZI_DIGITS = {"2": "ء", "3": "ع", "4": "غ", "5": "خ", "6": "ط", "7": "ح", "8": "ق", "9": "ق"}
ARABIZI_DIGRAPHS = [
    ("tch", "تش"), ("tsh", "تش"), ("ch", "ش"), ("sh", "ش"), ("kh", "خ"),
    ("gh", "غ"), ("dh", "ذ"), ("th", "ث"), ("ou", "و"), ("oo", "و"),
    ("ee", "ي"), ("aa", "ا"), ("ii", "ي"),
]
AR_TO_ARABIZI = {
    "ا": "a", "أ": "a", "إ": "i", "آ": "aa", "ء": "2", "ؤ": "2", "ئ": "2",
    "ب": "b", "ت": "t", "ث": "th", "ج": "j", "ح": "7", "خ": "kh", "د": "d",
    "ذ": "dh", "ر": "r", "ز": "z", "س": "s", "ش": "ch", "ص": "s", "ض": "d",
    "ط": "t", "ظ": "dh", "ع": "3", "غ": "gh", "ف": "f", "ق": "9", "ك": "k",
    "گ": "g", "ڭ": "g", "ل": "l", "م": "m", "ن": "n", "ه": "h", "ة": "a",
    "و": "ou", "ي": "i", "ى": "a",
}
TIFINAGH_TO_LATIN = {
    "ⴰ": "a", "ⴱ": "b", "ⴳ": "g", "ⴷ": "d", "ⴹ": "d", "ⴻ": "e", "ⴼ": "f",
    "ⴽ": "k", "ⵀ": "h", "ⵃ": "7", "ⵄ": "3", "ⵅ": "kh", "ⵇ": "q", "ⵉ": "i",
    "ⵊ": "j", "ⵍ": "l", "ⵎ": "m", "ⵏ": "n", "ⵓ": "u", "ⵔ": "r", "ⵕ": "r",
    "ⵖ": "gh", "ⵙ": "s", "ⵚ": "s", "ⵛ": "ch", "ⵜ": "t", "ⵟ": "t", "ⵡ": "w",
    "ⵢ": "y", "ⵣ": "z", "ⵥ": "z",
}

CITY_LEXICON: list[dict[str, Any]] = [
    {"canonical": "Casablanca", "ar": "الدار البيضاء", "code": "06.141.01.0", "prefix": "20", "aliases": ["casa", "casablanca", "dar lbida", "kaza", "الدار البيضاء", "كازا"]},
    {"canonical": "Rabat", "ar": "الرباط", "code": "04.421.01.0", "prefix": "10", "aliases": ["rabat", "rbat", "الرباط", "رباط"]},
    {"canonical": "Fès", "ar": "فاس", "code": "03.231.01.0", "prefix": "30", "aliases": ["fes", "fès", "fez", "فاس"]},
    {"canonical": "Marrakech", "ar": "مراكش", "code": "07.351.01.0", "prefix": "40", "aliases": ["marrakech", "marrakesh", "kech", "mrakch", "مراكش"]},
    {"canonical": "Tanger", "ar": "طنجة", "code": "01.511.01.0", "prefix": "90", "aliases": ["tanger", "tangier", "tanja", "طنجة"]},
    {"canonical": "Agadir", "ar": "أكادير", "code": "09.001.01.01", "prefix": "80", "aliases": ["agadir", "agdir", "أكادير", "اكادير"]},
    {"canonical": "Meknès", "ar": "مكناس", "code": "03.061.01.01", "prefix": "50", "aliases": ["meknes", "meknès", "مكناس"]},
    {"canonical": "Oujda", "ar": "وجدة", "code": "02.411.01.23", "prefix": "60", "aliases": ["oujda", "wjda", "وجدة"]},
    {"canonical": "Laâyoune", "ar": "العيون", "code": "11.321.01.03", "prefix": "70", "aliases": ["laayoune", "l3youn", "العيون"]},
    {"canonical": "Dakhla", "ar": "الداخلة", "code": "12.391.01.01", "prefix": "73", "aliases": ["dakhla", "da5la", "الداخلة"]},
]

_GLOSSARY_AR = {
    "salam": "سلام", "labas": "لاباس", "bikhir": "بيخير", "chokran": "شكرا",
    "3afak": "عافاك", "wakha": "واخا", "safi": "صافي", "daba": "دابا",
    "ghda": "غدا", "lyoum": "اليوم", "mzyan": "مزيان", "bezaf": "بزاف",
    "bghit": "بغيت", "bchhal": "بشحال", "chhal": "شحال", "khoya": "خويا",
    "derhem": "درهم", "dh": "درهم", "dhs": "دراهم", "mad": "درهم",
    "imm": "عمارة", "bd": "شارع", "av": "شارع", "hay": "حي",
    "casa": "الدار البيضاء", "maarif": "المعاريف",
    "konfirmi": "كونفيرمي", "annuli": "أنولي", "l3onwan": "العنوان",
}
_AR_GLOSSARY = {v: k for k, v in _GLOSSARY_AR.items()}

_DARIJA_LAT = {
    "bghit", "mabghitch", "chhal", "bchhal", "wakha", "safi", "daba", "ghda",
    "lyoum", "mzyan", "bezaf", "khoya", "khti", "3afak", "chokran", "labas",
    "bikhir", "zen9a", "derb", "sift", "siftli", "konfirmi", "annuli", "bedel",
    "derhem", "flous", "mawsalnich", "wslni", "t3attel", "khaser", "dyal", "wach",
}
_FRENCH = {
    "bonjour", "bonsoir", "merci", "svp", "je", "veux", "commande", "livraison",
    "adresse", "quartier", "avenue", "boulevard", "immeuble", "appartement",
    "etage", "étage", "confirmer", "annuler", "changer", "demain", "prix", "colis",
}


def normalize_arabic(text: str) -> str:
    s = re.sub(r"[\u064B-\u065F\u0670\u0640]", "", text)
    s = re.sub(r"[أإآٱ]", "ا", s).replace("ى", "ي").replace("ة", "ه")
    return re.sub(r"\s+", " ", s).strip()


def normalize_latin(text: str) -> str:
    nfd = unicodedata.normalize("NFD", text)
    s = "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", " ", re.sub(r"[’'`]", "", s.lower())).strip()


def arabizi_to_arabic(text: str) -> str:
    parts = re.split(r"(\s+|[.,!?;:()]+)", text.strip())
    out: list[str] = []
    for tok in parts:
        if not tok or tok.isspace() or re.fullmatch(r"[.,!?;:()]+", tok):
            out.append(tok)
            continue
        if re.fullmatch(r"\+?\d+", tok):
            out.append(tok)
            continue
        low = normalize_latin(tok)
        if low in _GLOSSARY_AR:
            out.append(_GLOSSARY_AR[low])
            continue
        prefix = ""
        if low.startswith(("el-", "al-")):
            prefix, low = "ال", low[3:]
        elif low.startswith("l-"):
            prefix, low = "ال", low[2:]
        res, i = [], 0
        while i < len(low):
            hit = False
            for lat, ar in ARABIZI_DIGRAPHS:
                if low.startswith(lat, i):
                    res.append(ar)
                    i += len(lat)
                    hit = True
                    break
            if hit:
                continue
            ch = low[i]
            if ch in ARABIZI_DIGITS:
                res.append(ARABIZI_DIGITS[ch])
            else:
                res.append({
                    "a": "ا", "b": "ب", "c": "ك", "d": "د", "e": "", "f": "ف",
                    "g": "ك", "h": "ه", "i": "ي", "j": "ج", "k": "ك", "l": "ل",
                    "m": "م", "n": "ن", "o": "و", "p": "ب", "q": "ق", "r": "ر",
                    "s": "س", "t": "ت", "u": "و", "v": "ف", "w": "و", "x": "كس",
                    "y": "ي", "z": "ز",
                }.get(ch, ch))
            i += 1
        out.append(prefix + "".join(res))
    return "".join(out)


def arabic_to_arabizi(text: str) -> str:
    parts = re.split(r"(\s+|[.,!?;:()،؟؛]+)", text.strip())
    out: list[str] = []
    for tok in parts:
        if not tok or tok.isspace() or re.fullmatch(r"[.,!?;:()]+", tok):
            out.append(tok)
            continue
        norm = normalize_arabic(tok)
        if norm in _AR_GLOSSARY:
            out.append(_AR_GLOSSARY[norm])
            continue
        body = re.sub(r"[\u064B-\u065F\u0670\u0640]", "", tok)
        res = []
        if body.startswith("ال") and len(body) > 3:
            res.append("l")
            body = body[2:]
        for ch in body:
            res.append(AR_TO_ARABIZI.get(ch, ch))
        out.append("".join(res))
    return "".join(out)


def tifinagh_to_latin(text: str) -> str:
    return re.sub(r"\s+", " ", "".join(TIFINAGH_TO_LATIN.get(ch, ch) for ch in text)).strip()


def phonetic_skeleton(text: str) -> str:
    s = text.strip()
    if re.search(r"[\u2D30-\u2D7F]", s):
        s = tifinagh_to_latin(s)
    if re.search(r"[\u0600-\u06FF]", s):
        s = arabic_to_arabizi(s)
    s = normalize_latin(s)
    s = re.sub(r"^(al|el|l)[-\s]+", "", s)
    for pat, rep in [(r"ou|oo|w", "u"), (r"tch|tsh|ch|sh", "c"), (r"kh|5", "x"), (r"gh|4", "g"), (r"9|8|q", "k"), (r"7", "h"), (r"3", "a"), (r"2", ""), (r"6", "t"), (r"z|s", "s"), (r"y|ee|ii", "i")]:
        s = re.sub(pat, rep, s)
    s = re.sub(r"[^a-z0-9]", "", s)
    s = re.sub(r"(.)\1+", r"\1", s)
    return re.sub(r"[aeiou]", "", s)


def detect_language(text: str) -> dict[str, Any]:
    s = text.strip()
    if not s:
        return {"primary": "unknown", "confidence": 0.0, "is_code_switched": False}
    latin = sum(1 for c in s if ("A" <= c <= "Z") or ("a" <= c <= "z") or (0xC0 <= ord(c) <= 0x24F))
    arabic = sum(1 for c in s if 0x0600 <= ord(c) <= 0x06FF)
    tifinagh = sum(1 for c in s if 0x2D30 <= ord(c) <= 0x2D7F)
    arabizi_digits = len(re.findall(r"(?:[a-z][2356789]|[2356789][a-z])", s, re.I))
    scores = {"darija-latin": 0.0, "darija-arabic": 0.0, "french": 0.0, "arabic-msa": 0.0, "tifinagh": 0.0}
    total_l = max(1, latin + arabic + tifinagh)
    scores["tifinagh"] += (tifinagh / total_l) * 1.4
    if arabizi_digits:
        scores["darija-latin"] += min(0.95, 0.35 + arabizi_digits * 0.25)
    for tok in re.split(r"[\s,.;:!?()،؟؛\"'/\\-]+", s):
        if not tok:
            continue
        if re.search(r"[\u0600-\u06FF]", tok):
            norm = normalize_arabic(tok)
            if norm in _AR_GLOSSARY or (norm.startswith("ما") and norm.endswith("ش")):
                scores["darija-arabic"] += 0.55
            else:
                scores["arabic-msa"] += 0.22
        elif re.search(r"[\u2D30-\u2D7F]", tok):
            scores["tifinagh"] += 0.45
        else:
            nl = normalize_latin(tok)
            if nl in _DARIJA_LAT:
                scores["darija-latin"] += 0.6
            if nl in _FRENCH:
                scores["french"] += 0.45
            if re.search(r"[éèêëàâùûôîïç]", tok, re.I):
                scores["french"] += 0.2
    tot = sum(scores.values())
    if tot <= 0:
        return {"primary": "unknown", "confidence": 0.0, "is_code_switched": False}
    norm_scores = {k: round(v / tot, 3) for k, v in scores.items()}
    ranked = sorted(norm_scores.items(), key=lambda kv: kv[1], reverse=True)
    mixed = (latin > 2 and arabic > 2) or (latin > 2 and tifinagh > 1)
    switched = mixed or (ranked[0][1] >= 0.25 and ranked[1][1] >= 0.22)
    return {
        "primary": "code-switched" if switched else ranked[0][0],
        "confidence": round(min(1.0, ranked[0][1] + ranked[1][1]) if switched else ranked[0][1], 3),
        "is_code_switched": switched,
        "scores": norm_scores,
    }


def parse_address(raw: str) -> dict[str, Any]:
    text = re.sub(r"\s+", " ", raw).strip()
    phone_m = re.search(r"(?:\+212|00212|0)[\s.-]*([567])(?:[\s.-]*\d){8}\b", text)
    phone = re.sub(r"\D", "", phone_m.group(0)) if phone_m else None
    if phone and phone.startswith("00212"):
        phone = "0" + phone[5:]
    elif phone and phone.startswith("212"):
        phone = "0" + phone[3:]
    pc_m = re.search(r"\b([1-9]\d{4})\b", text)
    postcode = pc_m.group(1) if pc_m else None
    apt_m = re.search(r"(?:^|[\s,;])(?:appt|apt|appartement|cha9a|شقة)\s*[:.#°-]?\s*([A-Za-z0-9]+)", text, re.I)
    bld_m = re.search(r"(?:^|[\s,;])(?:imm|immeuble|3imara|عمارة)\s*[:.#°-]?\s*([A-Za-z0-9-]+)\b", text, re.I)
    flr_m = re.search(r"(?:^|[\s,;])(?:etage|étage|tabe9|طابق|الطابق)\s*[:.#°-]?\s*(rdc|\d+)", text, re.I)
    city_hit = None
    norm_lat = normalize_latin(text)
    norm_ar = normalize_arabic(text)
    for c in CITY_LEXICON:
        for alias in c["aliases"]:
            if re.search(r"[\u0600-\u06FF]", alias):
                if normalize_arabic(alias) in norm_ar:
                    city_hit = c
                    break
            elif re.search(rf"(?:^|[^a-z0-9]){re.escape(normalize_latin(alias))}(?:$|[^a-z0-9])", norm_lat):
                city_hit = c
                break
        if city_hit:
            break
    if not city_hit and postcode:
        city_hit = next((c for c in CITY_LEXICON if postcode.startswith(c["prefix"])), None)
    return {
        "raw": raw,
        "apartment": apt_m.group(1) if apt_m else None,
        "floor": flr_m.group(1) if flr_m else None,
        "building": bld_m.group(1) if bld_m else None,
        "city": city_hit["canonical"] if city_hit else None,
        "commune_code": city_hit["code"] if city_hit else None,
        "postcode": postcode,
        "phone": phone,
    }


def classify_cod_intent(text: str) -> dict[str, Any]:
    rules = [
        ("cancel", r"\b(annul\w*|cancel\w*|lghi\w*|mabghitch|blach)\b|(أنولي|الغي|مابغيتش|إلغاء)"),
        ("return_refund", r"\b(retour\w*|rembours\w*|refund|rjje3\w*)\b|(روطوور|استرجاع|تعويض|رجع)"),
        ("complaint", r"\b(khaser\w*|mkhsour|cass[eé]\w*|ghalt\w*|mochkil\w*)\b|(خاسر|مكسور|غلط|مشكل)"),
        ("reschedule", r"\b(ghda|demain|ajjel\w*|report\w*|l3chiya)\b|(غدا|تأجيل|أجل)"),
        ("address_change", r"\b(bdel.*l3onwan|bedel.*adresse|chang\w*.*adresse)\b|(بدل\s*العنوان|تغيير\s*العنوان)"),
        ("delivery_status", r"\b(mawsalnich|t3attel\w*|retard|fin\s*wssl|suivi)\b|(ماوصلنيش|تعطل|فين\s*وصل)"),
        ("price_inquiry", r"\b(bchhal|chhal|combien|prix|taman)\b|(بشحال|شحال|ثمن|سعر)"),
        ("confirm", r"\b(konfirm\w*|confirm\w*|wakha|safi|oui|ok+|d'?accord)\b|(كونفيرمي|واخا|صافي|تأكيد|(?:^|\s)أكد(?:\s|$))"),
    ]
    nl = normalize_latin(text)
    scores: dict[str, int] = {}
    for label, pat in rules:
        if re.search(pat, nl, re.I) or re.search(pat, text, re.I):
            scores[label] = 1
    intent = max(scores, key=scores.get) if scores else "unknown"
    amt_m = re.search(r"\b(\d+(?:[.,]\d+)?)\s*(?:dh|dhs|mad|درهم)\b", text, re.I)
    return {
        "intent": intent,
        "language": detect_language(text)["primary"],
        "amount_mad": float(amt_m.group(1).replace(",", ".")) if amt_m else None,
        "matched_intents": list(scores.keys()),
    }
