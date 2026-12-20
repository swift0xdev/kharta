# Kharta Morocco Calendar & SLA (`@kharta/calendar-ma`)

Zero-dependency, browser-safe Moroccan civic & business calendar engine covering:

- **Algorithmic Hijri ↔ Gregorian Conversion:** Fliegel–Van Flandern JDN ↔ tabular civil Islamic calendar with Arabic, French, and English month names (`gregorianToHijri`, `hijriToGregorian`, `formatHijriLabel`).
- **Moroccan Public Holidays:** All 10 fixed national holidays — including **Amazigh New Year (`Id Yennayer`, 14 January)** officially recognized since 2024 — plus movable Islamic holidays (`1st Muharram`, `Mawlid al-Nabi`, `Eid al-Fitr`, `Eid al-Adha`).
- **Business-Day SLA Calculations:** `isMoroccanWorkingDay`, `nextMoroccanWorkingDay`, `addMoroccanBusinessDays`, `countMoroccanBusinessDaysBetween` with configurable Saturday working option (`includeSaturday: true` for COD couriers).
- **COD Remittance Scheduler:** `estimateCodSettlement()` calculates expected carrier payouts (`t_plus_2`, `t_plus_3`, `weekly_friday`, `weekly_monday`) skipping weekends and Moroccan holidays.
- **Working Hours Note:** `getMoroccanWorkingHoursNote()` flags approximate Ramadan hours (GMT / shortened admin & banking hours).

> **Lunar Sighting Caveat:** Official Moroccan religious dates are announced by the Ministry of Habous and Islamic Affairs after local moon sighting. Tabular astronomical calculations carry `isEstimatedLunar: true` and may differ by `±1 day`.

```ts
import {
  addMoroccanBusinessDays,
  estimateCodSettlement,
  formatHijriLabel,
  getMoroccanHolidays,
  gregorianToHijri,
} from "@kharta/calendar-ma";

const holidays2026 = getMoroccanHolidays(2026);
const hijri = gregorianToHijri(2026, 12, 20);
console.log(formatHijriLabel(hijri, "ar"));

const slaDate = addMoroccanBusinessDays("2026-01-13", 2); // skips Yennayer (Jan 14)
const payout = estimateCodSettlement("2026-12-18", "t_plus_2");
```
