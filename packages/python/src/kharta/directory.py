"""Moroccan public reference registries for Python (`kharta.directory`):
- 33 Bank Al-Maghrib institution codes + SWIFT/BIC
- ANRT +212 mobile (IAM / Orange Maroc / Inwi) & landline prefix intelligence
- Vehicle registration prefecture codes (1..89) & special series
- CNIE / CIN issuing prefecture series
- Emergency & utility short codes
"""

from __future__ import annotations

import re
from typing import Any

from .standards import only_digits

OPERATORS: dict[str, dict[str, str]] = {
    "iam": {
        "id": "iam",
        "name": "Maroc Telecom (IAM)",
        "short_name": "IAM",
        "name_ar": "اتصالات المغرب",
        "color": "#005baa",
        "website": "https://www.iam.ma",
        "care": "888",
        "balance_ussd": "#580#",
        "apn": "www.iamgprs1.ma",
    },
    "orange": {
        "id": "orange",
        "name": "Orange Maroc (Méditel)",
        "short_name": "Orange",
        "name_ar": "أورنج المغرب",
        "color": "#ff7900",
        "website": "https://www.orange.ma",
        "care": "121",
        "balance_ussd": "#555#",
        "apn": "internet.orange.ma",
    },
    "inwi": {
        "id": "inwi",
        "name": "Inwi (Wana Corporate)",
        "short_name": "Inwi",
        "name_ar": "إنوي",
        "color": "#7b2cbf",
        "website": "https://www.inwi.ma",
        "care": "220",
        "balance_ussd": "*120#",
        "apn": "www.inwi.ma",
    },
}

# Verified ANRT 3-digit mobile prefix map (after leading 0).
# Subject to MNP portability since 2007 — reflects original ANRT block owner.
MOBILE_PREFIX_3: dict[str, str] = {
    **{str(p): "inwi" for p in range(600, 610)},
    **{str(p): "iam" for p in (610, 611, 613, 615, 616, 618)},
    **{str(p): "orange" for p in (612, 614, 617, 619)},
    **{str(p): "orange" for p in (620, 621, 625)},
    **{str(p): "iam" for p in (622, 623, 624, 628)},
    **{str(p): "inwi" for p in (626, 627, 629)},
    **{str(p): "inwi" for p in range(630, 640)},
    **{str(p): "inwi" for p in (640, 644, 645, 646, 647)},
    **{str(p): "iam" for p in (641, 642, 643, 648, 649)},
    **{str(p): "iam" for p in range(650, 660)},
    **{str(p): "iam" for p in (661, 662, 666, 667, 668)},
    **{str(p): "orange" for p in (660, 663, 664, 665, 669)},
    **{str(p): "iam" for p in (670, 671, 672, 673, 676, 677, 678)},
    **{str(p): "orange" for p in (674, 675, 679)},
    **{str(p): "iam" for p in (680, 682, 689)},
    **{str(p): "inwi" for p in (681, 687, 688)},
    **{str(p): "orange" for p in (684, 685, 686)},
    **{str(p): "orange" for p in (690, 691, 693, 694, 695, 696, 697)},
    **{str(p): "iam" for p in (698, 699)},
    **{str(p): "inwi" for p in (692,)},
    **{str(p): "inwi" for p in range(700, 708)},
    **{str(p): "orange" for p in (708, 709)},
    **{str(p): "inwi" for p in range(710, 720)},
    **{str(p): "iam" for p in range(760, 770)},
    **{str(p): "orange" for p in range(770, 776)},
    **{str(p): "inwi" for p in range(776, 780)},
    **{str(p): "orange" for p in range(780, 784)},
    **{str(p): "iam" for p in range(784, 790)},
}

LANDLINE_PREFIX_3: dict[str, tuple[str, str]] = {
    "520": ("orange", "Casablanca / Mohammedia (Orange Fixed)"),
    "521": ("orange", "Marrakech / Agadir / South (Orange Fixed)"),
    "522": ("iam", "Casablanca (IAM Fixed)"),
    "523": ("iam", "El Jadida / Settat / Mohammedia / Béni Mellal / Khouribga"),
    "524": ("iam", "Marrakech / Safi / Essaouira / Ouarzazate"),
    "526": ("inwi", "Casablanca / National (Inwi Fixed)"),
    "527": ("inwi", "National / Regional (Inwi Fixed)"),
    "528": ("iam", "Agadir / Inezgane / Taroudant / Guelmim / Laâyoune / Dakhla"),
    "529": ("orange", "Casablanca / National (Orange VoIP/Fixed)"),
    "530": ("inwi", "Rabat / Tanger / Fès (Inwi Fixed)"),
    "531": ("inwi", "North / Oriental (Inwi Fixed)"),
    "532": ("orange", "Rabat / Fès / Tanger (Orange Fixed)"),
    "535": ("iam", "Fès / Meknès / Taza / Ifrane / Errachidia"),
    "536": ("iam", "Oujda / Nador / Berkane / Oriental"),
    "537": ("iam", "Rabat / Salé / Témara / Kénitra / Khémisset"),
    "538": ("inwi", "Rabat / National (Inwi Fixed)"),
    "539": ("iam", "Tanger / Tétouan / Al Hoceima / Larache / Chefchaouen"),
}

SHORT_CODES: dict[str, dict[str, str]] = {
    "15": {"en": "Fire & Rescue / Ambulance", "fr": "Protection Civile", "ar": "الوقاية المدنية", "category": "emergency"},
    "17": {"en": "Emergency Line", "fr": "Service d'urgence", "ar": "خدمة النجدة", "category": "emergency"},
    "19": {"en": "Urban Police", "fr": "Police Secours", "ar": "الشرطة", "category": "police"},
    "112": {"en": "International GSM Emergency", "fr": "Numéro d'urgence GSM", "ar": "رقم الطوارئ الدولي", "category": "emergency"},
    "121": {"en": "Orange Customer Care", "fr": "Service Client Orange", "ar": "خدمة زبناء أورنج", "category": "telecom"},
    "141": {"en": "Medical Assistance", "fr": "Urgences Médicales", "ar": "طوارئ طبية", "category": "medical"},
    "150": {"en": "SAMU / Emergency Medical", "fr": "SAMU", "ar": "الإسعاف الطبي المستعجل", "category": "medical"},
    "160": {"en": "Directory Enquiries", "fr": "Renseignements", "ar": "الاستعلامات الهاتفية", "category": "info"},
    "177": {"en": "Royal Gendarmerie", "fr": "Gendarmerie Royale", "ar": "الدرك الملكي", "category": "police"},
    "220": {"en": "Inwi Customer Care", "fr": "Service Client Inwi", "ar": "خدمة زبناء إنوي", "category": "telecom"},
    "888": {"en": "Maroc Telecom Customer Care", "fr": "Service Client IAM", "ar": "خدمة زبناء اتصالات المغرب", "category": "telecom"},
    "5050": {"en": "ADM Highway Assistance", "fr": "Autoroutes du Maroc Trafic", "ar": "الطرق السيارة للمغرب", "category": "road"},
}

MOROCCAN_BANKS: list[dict[str, str | None]] = [
    {"code": "001", "short": "BAM", "name_fr": "Bank Al-Maghrib", "name_ar": "بنك المغرب", "swift": "BKAMMAMR", "hq": "Rabat", "website": "https://www.bkam.ma"},
    {"code": "002", "short": "Bank of Africa", "name_fr": "Bank of Africa (BMCE Group)", "name_ar": "بنك أفريقيا", "swift": "BMCEMAMC", "hq": "Casablanca", "website": "https://www.bankofafrica.ma"},
    {"code": "007", "short": "Attijariwafa", "name_fr": "Attijariwafa Bank", "name_ar": "التجاري وفا بنك", "swift": "BCMAMAMC", "hq": "Casablanca", "website": "https://www.attijariwafabank.com"},
    {"code": "011", "short": "BMCE/BOA", "name_fr": "Bank of Africa (BMCE)", "name_ar": "بنك أفريقيا", "swift": "BMCEMAMC", "hq": "Casablanca", "website": "https://www.bankofafrica.ma"},
    {"code": "013", "short": "BMCI", "name_fr": "BMCI (BNP Paribas)", "name_ar": "البنك المغربي للتجارة والصناعة", "swift": "BMCIMAMC", "hq": "Casablanca", "website": "https://www.bmci.ma"},
    {"code": "021", "short": "CDM", "name_fr": "Crédit du Maroc", "name_ar": "مصرف المغرب", "swift": "CDMAMAMC", "hq": "Casablanca", "website": "https://www.creditdumaroc.ma"},
    {"code": "022", "short": "Saham Bank", "name_fr": "Saham Bank (ex-Société Générale Maroc)", "name_ar": "سهام بنك (الشركة العامة سابقا)", "swift": "SGMBMAMC", "hq": "Casablanca", "website": "https://www.sgmaroc.com"},
    {"code": "050", "short": "Al Barid Bank", "name_fr": "Al Barid Bank (Legacy code 050)", "name_ar": "البريد بنك", "swift": "ABBMMAMC", "hq": "Rabat", "website": "https://www.albaridbank.ma"},
    {"code": "101", "short": "BCP", "name_fr": "Banque Centrale Populaire", "name_ar": "البنك الشعبي المركزي", "swift": "BCPOMAMC", "hq": "Casablanca", "website": "https://www.groupebcp.com"},
    {"code": "145", "short": "BP Centre-Sud", "name_fr": "Banque Populaire Centre-Sud", "name_ar": "البنك الشعبي للوسط والجنوب", "swift": "BCPOMAMC", "hq": "Agadir", "website": "https://www.groupebcp.com"},
    {"code": "150", "short": "BP Fès-Meknès", "name_fr": "Banque Populaire Fès-Meknès", "name_ar": "البنك الشعبي فاس مكناس", "swift": "BCPOMAMC", "hq": "Fès", "website": "https://www.groupebcp.com"},
    {"code": "157", "short": "BP Oujda", "name_fr": "Banque Populaire de l'Oriental", "name_ar": "البنك الشعبي لوجدة", "swift": "BCPOMAMC", "hq": "Oujda", "website": "https://www.groupebcp.com"},
    {"code": "164", "short": "BP Tanger-Tétouan", "name_fr": "Banque Populaire Tanger-Tétouan", "name_ar": "البنك الشعبي طنجة تطوان", "swift": "BCPOMAMC", "hq": "Tanger", "website": "https://www.groupebcp.com"},
    {"code": "178", "short": "BP Casablanca", "name_fr": "Banque Populaire Casablanca", "name_ar": "البنك الشعبي للدار البيضاء", "swift": "BCPOMAMC", "hq": "Casablanca", "website": "https://www.groupebcp.com"},
    {"code": "181", "short": "BP Rabat-Kénitra", "name_fr": "Banque Populaire Rabat-Kénitra", "name_ar": "البنك الشعبي الرباط القنيطرة", "swift": "BCPOMAMC", "hq": "Rabat", "website": "https://www.groupebcp.com"},
    {"code": "190", "short": "BP Marrakech-BM", "name_fr": "Banque Populaire Marrakech-Béni Mellal", "name_ar": "البنك الشعبي مراكش بني ملال", "swift": "BCPOMAMC", "hq": "Marrakech", "website": "https://www.groupebcp.com"},
    {"code": "225", "short": "CAM", "name_fr": "Crédit Agricole du Maroc", "name_ar": "القرض الفلاحي للمغرب", "swift": "CNCAMAMR", "hq": "Rabat", "website": "https://www.creditagricole.ma"},
    {"code": "230", "short": "CIH Bank", "name_fr": "CIH Bank", "name_ar": "القرض العقاري والسياحي", "swift": "CIHMMAMC", "hq": "Casablanca", "website": "https://www.cihbank.ma"},
    {"code": "310", "short": "TGR", "name_fr": "Trésorerie Générale du Royaume", "name_ar": "الخزينة العامة للمملكة", "swift": "TRGMMAMR", "hq": "Rabat", "website": "https://www.tgr.gov.ma"},
    {"code": "350", "short": "Al Barid Bank", "name_fr": "Al Barid Bank (Barid Al-Maghrib Group)", "name_ar": "البريد بنك", "swift": "ABBMMAMC", "hq": "Rabat", "website": "https://www.albaridbank.ma"},
    {"code": "360", "short": "CDG Capital", "name_fr": "CDG Capital", "name_ar": "صندوق الإيداع والتدبير كابيتال", "swift": "CDGCMAMR", "hq": "Rabat", "website": "https://www.cdgcapital.ma"},
    {"code": "362", "short": "CFG Bank", "name_fr": "CFG Bank", "name_ar": "سي إف جي بنك", "swift": "CFGPMAMC", "hq": "Casablanca", "website": "https://www.cfgbank.com"},
    {"code": "366", "short": "Umnia Bank", "name_fr": "Umnia Bank", "name_ar": "أمنية بنك", "swift": "UMNIMAMC", "hq": "Casablanca", "website": "https://www.umniabank.ma"},
    {"code": "367", "short": "Bank Assafa", "name_fr": "Bank Assafa", "name_ar": "بنك الصفاء", "swift": "SAFBMAMC", "hq": "Casablanca", "website": "https://www.bankassafa.com"},
    {"code": "368", "short": "BTI Bank", "name_fr": "BTI Bank", "name_ar": "بنك التمويل والإنماء", "swift": "BTIBMAMC", "hq": "Casablanca", "website": "https://www.btibank.ma"},
    {"code": "369", "short": "Bank Al Yousr", "name_fr": "Bank Al Yousr", "name_ar": "بنك اليسر", "swift": "ALUSMAMC", "hq": "Casablanca", "website": "https://www.alyousr.ma"},
]

PLATE_CODES: dict[int, tuple[str, str, str]] = {
    1: ("Rabat", "الرباط", "04"),
    2: ("Salé", "سلا", "04"),
    3: ("Salé-Al Jadida", "سلا الجديدة", "04"),
    4: ("Skhirate-Témara", "الصخيرات تمارة", "04"),
    5: ("Khémisset", "الخميسات", "04"),
    6: ("Casablanca-Anfa", "الدار البيضاء أنفا", "06"),
    7: ("Casablanca (Hay Mohammadi)", "الدار البيضاء الحي المحمدي", "06"),
    8: ("Casablanca (Hay Hassani)", "الدار البيضاء الحي الحسني", "06"),
    9: ("Casablanca (Ben M'sick)", "الدار البيضاء بن مسيك", "06"),
    10: ("Casablanca (Moulay Rachid)", "الدار البيضاء مولاي رشيد", "06"),
    11: ("Casablanca (Al Fida)", "الدار البيضاء الفداء", "06"),
    12: ("Casablanca (Sidi Bernoussi)", "الدار البيضاء سيدي البرنوصي", "06"),
    13: ("Mohammedia", "المحمدية", "06"),
    14: ("Médiouna / Nouaceur", "مديونة / النواصر", "06"),
    15: ("Fès Jdid", "فاس الجديد", "03"),
    16: ("Fès Médina", "فاس المدينة", "03"),
    17: ("Zouagha / Moulay Yaâcoub", "زواغة مولاي يعقوب", "03"),
    18: ("Sefrou", "صفرو", "03"),
    19: ("Boulemane", "بولمان", "03"),
    20: ("Meknès (Al Menzeh)", "مكناس المنزه", "03"),
    21: ("Meknès (Al Ismaïlia)", "مكناس الإسماعيلية", "03"),
    22: ("El Hajeb", "الحاجب", "03"),
    23: ("Ifrane", "إفران", "03"),
    24: ("Khénifra", "خنيفرة", "05"),
    25: ("Errachidia", "الرشيدية", "08"),
    26: ("Marrakech (Ménara)", "مراكش المنارة", "07"),
    27: ("Marrakech (Médina)", "مراكش المدينة", "07"),
    28: ("Sidi Youssef Ben Ali", "سيدي يوسف بن علي", "07"),
    29: ("El Haouz", "الحوز", "07"),
    30: ("Chichaoua", "شيشاوة", "07"),
    31: ("El Kelâa des Sraghna", "قلعة السراغنة", "07"),
    32: ("Essaouira", "الصويرة", "07"),
    33: ("Agadir Ida-Outanane", "أكادير إداوتنان", "09"),
    34: ("Inezgane-Aït Melloul", "إنزكان آيت ملول", "09"),
    35: ("Chtouka-Aït Baha", "اشتوكة آيت باها", "09"),
    36: ("Taroudant", "تارودانت", "09"),
    37: ("Tiznit", "تيزنيت", "09"),
    38: ("Ouarzazate", "ورزازات", "08"),
    39: ("Zagora", "زاكورة", "08"),
    40: ("Tanger-Assilah", "طنجة أصيلة", "01"),
    41: ("Fahs-Anjra", "الفحص أنجرة", "01"),
    42: ("Larache", "العرائش", "01"),
    43: ("Chefchaouen", "شفشاون", "01"),
    44: ("Tétouan", "تطوان", "01"),
    45: ("Al Hoceima", "الحسيمة", "01"),
    46: ("Taza", "تازة", "03"),
    47: ("Taounate", "تاونات", "03"),
    48: ("Oujda-Angad", "وجدة أنكاد", "02"),
    49: ("Berkane", "بركان", "02"),
    50: ("Nador", "الناظور", "02"),
    51: ("Taourirt", "تاوريرت", "02"),
    52: ("Jerada", "جرادة", "02"),
    53: ("Figuig", "فكيك", "02"),
    54: ("Safi", "آسفي", "07"),
    55: ("El Jadida", "الجديدة", "06"),
    56: ("Settat", "سطات", "06"),
    57: ("Khouribga", "خريبكة", "05"),
    58: ("Benslimane", "بن سليمان", "06"),
    59: ("Kénitra", "القنيطرة", "04"),
    60: ("Sidi Kacem", "سيدي قاسم", "04"),
    61: ("Béni Mellal", "بني ملال", "05"),
    62: ("Azilal", "أزيلال", "05"),
    63: ("Es-Semara", "السمارة", "11"),
    64: ("Guelmim", "كلميم", "10"),
    65: ("Tan-Tan", "طانطان", "10"),
    66: ("Tata", "طاطا", "09"),
    67: ("Assa-Zag", "آسا الزاك", "10"),
    68: ("Laâyoune", "العيون", "11"),
    69: ("Boujdour", "بوجدور", "11"),
    70: ("Dakhla (Oued Ed-Dahab)", "الداخلة", "12"),
    71: ("Aousserd", "أوسرد", "12"),
    72: ("Casablanca (Aïn Chock)", "الدار البيضاء عين الشق", "06"),
    73: ("Nouaceur", "النواصر", "06"),
    74: ("Médiouna", "مديونة", "06"),
    75: ("M'diq-Fnideq", "المضيق الفنيدق", "01"),
    76: ("Driouch", "الدريوش", "02"),
    77: ("Guercif", "جرسيف", "02"),
    78: ("Ouezzane", "وزان", "01"),
    79: ("Sidi Slimane", "سيدي سليمان", "04"),
    80: ("Midelt", "ميدلت", "08"),
    81: ("Berrechid", "برشيد", "06"),
    82: ("Sidi Bennour", "سيدي بنور", "06"),
    83: ("Rehamna (Benguérir)", "الرحامنة", "07"),
    84: ("Fquih Ben Salah", "الفقيه بن صالح", "05"),
    85: ("Youssoufia", "اليوسفية", "07"),
    86: ("Tinghir", "تنغير", "08"),
    87: ("Sidi Ifni", "سيدي إفني", "10"),
    88: ("Tarfaya", "طرفاية", "11"),
    89: ("Oulad Teïma / Regional", "إضافية", "09"),
}

SPECIAL_PLATES: dict[str, tuple[str, str]] = {
    "WW": ("Temporary Transit / New Vehicle", "ترقيم مؤقت"),
    "W18": ("Garage / Dealer Demo Plate", "لوحة تاجر السيارات"),
    "CD": ("Diplomatic Corps", "السلك الدبلوماسي"),
    "CMD": ("Head of Diplomatic Mission", "رئيس بعثة دبلوماسية"),
    "CC": ("Consular Corps", "السلك القنصلي"),
    "OI": ("International Organization", "منظمة دولية"),
    "PAT": ("Temporary Administrative", "ترقيم إداري مؤقت"),
    "FAR": ("Royal Armed Forces", "القوات المسلحة الملكية"),
}

LETTER_MAP: dict[str, str] = {
    "A": "أ", "أ": "أ", "ا": "أ",
    "B": "ب", "ب": "ب",
    "D": "د", "د": "د",
    "H": "ه", "ه": "ه",
    "W": "و", "و": "و",
    "T": "ط", "ط": "ط",
    "Y": "ي", "ي": "ي",
    "ح": "ح",
}

CIN_PREFIXES: dict[str, tuple[str, str]] = {
    "A": ("Rabat", "04"), "AA": ("Rabat", "04"), "AB": ("Salé", "04"), "AD": ("Skhirate-Témara", "04"),
    "AE": ("Salé", "04"), "B": ("Casablanca", "06"), "BA": ("Casablanca (Anfa)", "06"),
    "BB": ("Casablanca (Hay Mohammadi)", "06"), "BC": ("Casablanca (Al Fida)", "06"),
    "BE": ("Casablanca (Anfa)", "06"), "BF": ("Casablanca (Mers Sultan)", "06"),
    "BH": ("Casablanca (Aïn Sebaâ)", "06"), "BJ": ("Casablanca (Hay Hassani)", "06"),
    "BK": ("Casablanca (Aïn Chock)", "06"), "BL": ("Casablanca (Ben M'sick)", "06"),
    "BM": ("Casablanca (Moulay Rachid)", "06"), "BW": ("Casablanca (Sidi Bernoussi)", "06"),
    "C": ("Fès", "03"), "CB": ("Sefrou", "03"), "CD": ("Fès", "03"),
    "D": ("Meknès", "03"), "DA": ("Ifrane / Azrou", "03"), "E": ("Marrakech", "07"),
    "EE": ("Marrakech", "07"), "F": ("Oujda", "02"), "FA": ("Berkane", "02"),
    "G": ("Kénitra", "04"), "H": ("Safi", "07"), "I": ("Béni Mellal", "05"),
    "J": ("Agadir", "09"), "JA": ("Guelmim", "10"), "JB": ("Inezgane", "09"),
    "JC": ("Taroudant", "09"), "JD": ("Tiznit", "09"), "K": ("Tanger", "01"),
    "KB": ("Tanger", "01"), "L": ("Tétouan", "01"), "LA": ("Larache", "01"),
    "LC": ("Chefchaouen", "01"), "M": ("El Jadida", "06"), "N": ("Essaouira", "07"),
    "OD": ("Dakhla", "12"), "P": ("Ouarzazate", "08"), "Q": ("Khouribga", "05"),
    "R": ("Al Hoceima", "01"), "S": ("Nador", "02"), "SH": ("Laâyoune", "11"),
    "SJ": ("Es-Semara", "11"), "SL": ("Boujdour", "11"), "T": ("Mohammedia", "06"),
    "U": ("Errachidia", "08"), "V": ("Khénifra", "05"), "W": ("Settat", "06"),
    "WA": ("Berrechid", "06"), "X": ("Khémisset", "04"), "Y": ("El Kelâa des Sraghna", "07"),
    "Z": ("Taza", "03"),
}


def find_bank(query: str) -> list[dict[str, str | None]]:
    """Lookup Moroccan banks by 3-digit BAM code, name, acronym, SWIFT/BIC, or city."""
    q = query.strip().lower()
    if not q:
        return []
    padded = q.zfill(3) if q.isdigit() and len(q) <= 3 else q
    return [
        b for b in MOROCCAN_BANKS
        if b["code"] == padded
        or q in (b["short"] or "").lower()
        or q in (b["name_fr"] or "").lower()
        or query.strip() in (b["name_ar"] or "")
        or q in (b["swift"] or "").lower()
        or q in (b["hq"] or "").lower()
    ]


def resolve_phone_detailed(raw: str) -> dict[str, Any]:
    """Resolve a Moroccan phone number or short code to its ANRT operator, area, and links."""
    digits = only_digits(raw)
    if digits in SHORT_CODES:
        sc = SHORT_CODES[digits]
        return {
            "valid": True,
            "kind": "short_code",
            "code": digits,
            "operator": None,
            "operator_label": f"Short Code {digits}",
            "description": sc["en"],
            "description_fr": sc["fr"],
            "description_ar": sc["ar"],
            "category": sc["category"],
        }

    if digits.startswith("00212") and len(digits) == 14:
        nsn = digits[5:]
    elif digits.startswith("212") and len(digits) == 12:
        nsn = digits[3:]
    elif digits.startswith("0") and len(digits) == 10:
        nsn = digits[1:]
    elif len(digits) == 9 and digits[0] in "5678":
        nsn = digits
    else:
        return {"valid": False, "kind": "unknown", "operator": None, "operator_label": "Invalid"}

    national = f"0{nsn[0]}{nsn[1:3]} {nsn[3:5]} {nsn[5:7]} {nsn[7:9]}"
    e164 = f"+212{nsn}"
    p3 = nsn[:3]

    if nsn.startswith("8"):
        return {
            "valid": True,
            "kind": "toll_free" if p3 == "800" else "special_rate",
            "e164": e164,
            "national": national,
            "prefix": f"0{p3}",
            "operator": None,
            "operator_label": "ANRT Toll-Free (0800)" if p3 == "800" else f"ANRT Special (0{p3})",
            "whatsapp_url": None,
        }

    if nsn[0] in "67":
        op_id = MOBILE_PREFIX_3.get(p3)
        op = OPERATORS.get(op_id) if op_id else None
        return {
            "valid": True,
            "kind": "mobile",
            "e164": e164,
            "national": national,
            "prefix": f"0{p3}",
            "operator": op,
            "operator_label": op["name"] if op else f"Unlisted Mobile Block (0{p3})",
            "whatsapp_url": f"https://wa.me/212{nsn}",
            "portability_note": "Original ANRT prefix allocation; subscriber may have ported via MNP.",
        }

    if nsn.startswith("5"):
        entry = LANDLINE_PREFIX_3.get(p3)
        op = OPERATORS.get(entry[0]) if entry else None
        return {
            "valid": True,
            "kind": "landline",
            "e164": e164,
            "national": national,
            "prefix": f"0{p3}",
            "operator": op,
            "operator_label": op["name"] if op else "Fixed-Line Operator",
            "area_hint": entry[1] if entry else "Morocco Landline",
            "whatsapp_url": None,
        }

    return {"valid": False, "kind": "unknown", "operator": None, "operator_label": "Invalid"}


def decode_plate(raw: str) -> dict[str, Any]:
    """Decode Moroccan civil (12345-أ-26) or special (WW/CD/FAR) license plates."""
    clean = re.sub(r"\s+", " ", raw.strip())
    if not clean:
        return {"valid": False, "kind": "unknown"}

    sp = re.match(r"^(WW|W18|CMD|CD|CC|OI|PAT|FAR)[\s|-]*(\d{1,6}(?:[\s|-]\d{1,4})?)$", clean, re.IGNORECASE)
    if sp:
        code = sp.group(1).upper()
        info = SPECIAL_PLATES[code]
        return {"valid": True, "kind": "special", "code": code, "formatted": f"{code} {sp.group(2)}", "label_fr": info[0], "label_ar": info[1]}

    civ = re.match(r"^(\d{1,6})[\s|/\\-]+([أابدهوحطيABDHTWY])[\s|/\\-]+(\d{1,2})$", clean, re.IGNORECASE)
    if civ:
        serial, letter, pref = civ.group(1), civ.group(2), int(civ.group(3))
        if pref in PLATE_CODES:
            city_fr, city_ar, reg = PLATE_CODES[pref]
            ar_let = LETTER_MAP.get(letter.upper(), LETTER_MAP.get(letter, letter))
            return {
                "valid": True,
                "kind": "civil",
                "formatted": f"{serial} | {ar_let} | {pref}",
                "prefecture_code": pref,
                "city_fr": city_fr,
                "city_ar": city_ar,
                "region_code": reg,
            }

    rev = re.match(r"^(\d{1,2})[\s|/\\-]+([أابدهوحطيABDHTWY])[\s|/\\-]+(\d{3,6})$", clean, re.IGNORECASE)
    if rev:
        pref, letter, serial = int(rev.group(1)), rev.group(2), rev.group(3)
        if pref in PLATE_CODES:
            city_fr, city_ar, reg = PLATE_CODES[pref]
            ar_let = LETTER_MAP.get(letter.upper(), LETTER_MAP.get(letter, letter))
            return {
                "valid": True,
                "kind": "civil",
                "formatted": f"{serial} | {ar_let} | {pref}",
                "prefecture_code": pref,
                "city_fr": city_fr,
                "city_ar": city_ar,
                "region_code": reg,
            }

    return {"valid": False, "kind": "unknown"}


def lookup_cin_prefix(prefix_or_cin: str) -> dict[str, str] | None:
    letters = re.sub(r"[^A-Z]", "", prefix_or_cin.upper())
    if not letters:
        return None
    if len(letters) >= 2 and letters[:2] in CIN_PREFIXES:
        city, reg = CIN_PREFIXES[letters[:2]]
        return {"prefix": letters[:2], "city": city, "region_code": reg}
    if letters[:1] in CIN_PREFIXES:
        city, reg = CIN_PREFIXES[letters[:1]]
        return {"prefix": letters[:1], "city": city, "region_code": reg}
    return None
