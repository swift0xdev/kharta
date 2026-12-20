"""Moroccan Hijri calendar converter, fixed & estimated lunar holidays, and business-day SLA (`kharta.calendar_ma`)."""

from __future__ import annotations

import math
from datetime import date, timedelta
from typing import Any

HIJRI_MONTHS_FR = [
    "Mouharram", "Safar", "Rabia al-Awwal", "Rabia ath-Thani",
    "Joumada al-Oula", "Joumada ath-Thania", "Rajab", "Chaâbane",
    "Ramadan", "Chawwal", "Dhou al-Qi'da", "Dhou al-Hijja",
]
HIJRI_MONTHS_AR = [
    "محرم", "صفر", "ربيع الأول", "ربيع الثاني",
    "جمادى الأولى", "جمادى الثانية", "رجب", "شعبان",
    "رمضان", "شوال", "ذو القعدة", "ذو الحجة",
]

FIXED_HOLIDAYS = [
    ("new-year", 1, 1, "Jour de l'An", "رأس السنة الميلادية", 1900),
    ("manifesto", 1, 11, "Manifeste de l'Indépendance", "ذكرى تقديم وثيقة الاستقلال", 1944),
    ("yennayer", 1, 14, "Nouvel An Amazigh (Id Yennayer)", "رأس السنة الأمازيغية", 2024),
    ("labour-day", 5, 1, "Fête du Travail", "عيد الشغل", 1900),
    ("throne-day", 7, 30, "Fête du Trône", "عيد العرش", 1999),
    ("oued-ed-dahab", 8, 14, "Allégeance Oued Ed-Dahab", "ذكرى استرجاع وادي الذهب", 1979),
    ("revolution-day", 8, 20, "Révolution du Roi et du Peuple", "ثورة الملك والشعب", 1953),
    ("youth-day", 8, 21, "Fête de la Jeunesse", "عيد الشباب", 1963),
    ("green-march", 11, 6, "Marche Verte", "ذكرى المسيرة الخضراء", 1975),
    ("independence", 11, 18, "Fête de l'Indépendance", "عيد الاستقلال", 1956),
]

LUNAR_HOLIDAYS = [
    ("muharram-1", 1, 1, 1, "1er Mouharram", "فاتح محرم"),
    ("mawlid", 3, 12, 2, "Aïd Al-Mawlid Annabawi", "عيد المولد النبوي"),
    ("eid-al-fitr", 10, 1, 2, "Aïd Al-Fitr", "عيد الفطر"),
    ("eid-al-adha", 12, 10, 2, "Aïd Al-Adha", "عيد الأضحى"),
]


def gregorian_to_jdn(year: int, month: int, day: int) -> int:
    a = (14 - month) // 12
    y = year + 4800 - a
    m = month + 12 * a - 3
    return day + (153 * m + 2) // 5 + 365 * y + y // 4 - y // 100 + y // 400 - 32045


def jdn_to_gregorian(jdn: int) -> date:
    a = jdn + 32044
    b = (4 * a + 3) // 146097
    c = a - (146097 * b) // 4
    d = (4 * c + 3) // 1461
    e = c - (1461 * d) // 4
    m = (5 * e + 2) // 153
    day = e - (153 * m + 2) // 5 + 1
    month = m + 3 - 12 * (m // 10)
    year = 100 * b + d - 4800 + (m // 10)
    return date(year, month, day)


def hijri_to_jdn(year: int, month: int, day: int) -> int:
    return day + math.ceil(29.5 * (month - 1)) + (year - 1) * 354 + (3 + 11 * year) // 30 + 1948440 - 1


def gregorian_to_hijri(year: int, month: int, day: int) -> dict[str, Any]:
    jd = gregorian_to_jdn(year, month, day)
    l0 = jd - 1948440 + 10632
    n = (l0 - 1) // 10631
    l1 = l0 - 10631 * n + 354
    j = (((10985 - l1) // 5316) * ((50 * l1) // 17719)) + ((l1 // 5670) * ((43 * l1) // 15238))
    l2 = l1 - (((30 - j) // 15) * ((17719 * j) // 50)) - ((j // 16) * ((15238 * j) // 43)) + 29
    h_month = (24 * l2) // 709
    h_day = l2 - (709 * h_month) // 24
    h_year = 30 * n + j - 30
    return {
        "year": h_year,
        "month": h_month,
        "day": h_day,
        "month_name_fr": HIJRI_MONTHS_FR[h_month - 1],
        "month_name_ar": HIJRI_MONTHS_AR[h_month - 1],
    }


def hijri_to_gregorian(year: int, month: int, day: int) -> date:
    return jdn_to_gregorian(hijri_to_jdn(year, month, day))


def get_moroccan_holidays(year: int) -> list[dict[str, Any]]:
    """List fixed national & estimated lunar Moroccan public holidays for a Gregorian year."""
    out: list[dict[str, Any]] = []
    for hid, m, d, fr, ar, since in FIXED_HOLIDAYS:
        if year < since:
            continue
        out.append({
            "id": hid,
            "date": date(year, m, d).isoformat(),
            "name_fr": fr,
            "name_ar": ar,
            "category": "national",
            "duration_days": 1,
            "estimated_lunar": False,
        })

    h_start = gregorian_to_hijri(year, 1, 1)["year"]
    h_end = gregorian_to_hijri(year, 12, 31)["year"]
    for hy in range(h_start, h_end + 1):
        for hid, hm, hd, dur, fr, ar in LUNAR_HOLIDAYS:
            gd = hijri_to_gregorian(hy, hm, hd)
            if gd.year == year:
                out.append({
                    "id": f"{hid}-{hy}",
                    "date": gd.isoformat(),
                    "name_fr": fr,
                    "name_ar": ar,
                    "category": "religious",
                    "duration_days": dur,
                    "estimated_lunar": True,
                })
    out.sort(key=lambda item: item["date"])
    return out


def is_working_day(iso_date: str, include_saturday: bool = False) -> bool:
    d = date.fromisoformat(iso_date)
    if d.weekday() == 6:
        return False
    if d.weekday() == 5 and not include_saturday:
        return False
    holidays: set[str] = set()
    for yr in (d.year - 1, d.year, d.year + 1):
        for h in get_moroccan_holidays(yr):
            base = date.fromisoformat(h["date"])
            for offset in range(int(h["duration_days"])):
                cur = base + timedelta(days=offset)
                if cur.year == d.year:
                    holidays.add(cur.isoformat())
    return iso_date not in holidays


def add_business_days(start_iso: str, days: int, include_saturday: bool = False) -> str:
    cur = date.fromisoformat(start_iso)
    step = 1 if days >= 0 else -1
    rem = abs(days)
    while rem > 0:
        cur += timedelta(days=step)
        if is_working_day(cur.isoformat(), include_saturday=include_saturday):
            rem -= 1
    return cur.isoformat()
