# Moroccan Business, Telecom, Banking & Trade Reference Guide

Quick-reference guide compiled inside **Kharta v0.6** for developers, e-commerce founders, analysts, and compliance teams working in Morocco.

## 1. Telecom Numbering & Operators (`+212`)

- **International Dialing:** `+212` (or `00212`), drop the leading `0` (`0661 23 45 67` → `+212 6 61 23 45 67`).
- **Mobile (`06xx` / `07xx`):** Operated by **Maroc Telecom (IAM)**, **Orange Maroc**, and **Inwi (Wana Corporate)**.
  - Balance checks: IAM `#580#` · Orange `#555#` · Inwi `*120#`.
  - Customer care: IAM `888` · Orange `121` · Inwi `220`.
  - **MNP Portability Notice:** Subscribers can move operators while keeping their original number (since 2007). Prefix lookup always indicates the *original* ANRT block allocation.
- **Landlines & VoIP (`05xx`):**
  - `0522` Casablanca (IAM), `0520` Casablanca (Orange), `0526` Inwi Fixed, `0523` El Jadida/Settat/Mohammedia/Béni Mellal, `0524` Marrakech/Safi/Essaouira/Ouarzazate, `0528` Agadir/South/Laâyoune/Dakhla, `0535` Fès/Meknès/Ifrane/Taza/Errachidia, `0536` Oujda/Nador/Berkane, `0537` Rabat/Salé/Témara/Kénitra, `0539` Tanger/Tétouan/Al Hoceima/Larache.
- **Special / Toll-Free (`08xx`):** `0800` Numéro Vert (free), `0801`/`0802` Numéro Éco (local/shared cost), `089x` premium value-added.
- **Emergency Short Codes:** `19` Urban Police · `177` Royal Gendarmerie · `15` Protection Civile / Fire · `150` SAMU · `112` GSM Emergency · `5050` ADM Highway Assistance.

## 2. Banking Structure (Bank Al-Maghrib)

- **RIB (24 digits):** `BBB` (bank code) + `CCC` (city/branch locality code, e.g. `780` Casablanca, `810` Rabat, `450` Marrakech, `640` Tanger) + `AAAAAAAAAAAAAAAA` (16-digit account) + `KK` (Mod-97 check key).
- **Moroccan IBAN (28 characters):** `MA` + 2 ISO 7064 Mod-97-10 check digits + 24-digit RIB.
- **Major SWIFT/BIC Codes:** Attijariwafa `BCMAMAMC`, Bank of Africa `BMCEMAMC`, BCP `BCPOMAMC`, CIH `CIHMMAMC`, BMCI `BMCIMAMC`, Crédit du Maroc `CDMAMAMC`, SGMA/Saham `SGMBMAMC`, Crédit Agricole `CNCAMAMR`, Al Barid Bank `ABBMMAMC`, CFG Bank `CFGPMAMC`, TGR `TRGMMAMR`, Bank Al-Maghrib `BKAMMAMR`.

## 3. Corporate Identifiers & Privacy (`CNDP Loi 09-08`)

- **ICE (15 digits):** 9-digit entity root + 4-digit establishment (`0000` HQ) + 2-digit Mod-97 key. Always verify live legal names and Model J extracts on [OMPIC DirectInfo](https://www.directinfo.ma) or [DGI](https://www.tax.gov.ma).
- **IF / RC / CNSS / TP:** Overlapping digit counts with no public check digit; verify against the original document or portal.
- **CNIE / CIN:** 1–2 Latin prefix letters (original issuing prefecture) + 3–7 digits. Always mask before sharing or logging (`BE****56`).
- **Loi 09-08:** Cross-border cloud or LLM calls containing personal data (CIN, phone, email, RIB) require authorization or prior local tokenization via `@kharta/ma-standards` / `@kharta/proxy`.

## 4. Shipping Zones & Customs (`ADII BADR`)

- **Zone 1:** Metro/intra-city (`<= 35 km`).
- **Zone 2:** Primary hub corridors (`< 420 km`).
- **Zone 3:** Secondary regional hubs.
- **Zone 4:** Long-haul (`>= 650 km`) or southern provinces (regions `10`, `11`, `12`).
- **Volumetric Weight:** `(L × W × H) / 5000` cm³ → billable weight is `max(actual, volumetric)`.
- **Landed Cost Formula:** `CIF = FOB + Freight + Insurance`; `Duty = CIF × Duty%`; `TPI = CIF × 0.25%`; `TVA = (CIF + Duty + TPI) × 20%` (verify exact HS tariff and FTA EUR.1 rules on [douane.gov.ma](https://www.douane.gov.ma)).

## 5. Civic Calendar & Holidays

- **Fixed National Holidays (10):** Jan 1, Jan 11 (Independence Manifesto), **Jan 14 (Id Yennayer — Amazigh New Year, official since 2024)**, May 1, Jul 30 (Throne Day), Aug 14, Aug 20, Aug 21, Nov 6 (Green March), Nov 18 (Independence Day).
- **Movable Islamic Holidays:** 1st Muharram, Mawlid al-Nabi, Eid al-Fitr, Eid al-Adha (`±1 day` pending official Ministry of Habous moon sighting).
