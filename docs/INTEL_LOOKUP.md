# Kharta Intel Lookup (`@kharta/intel-lookup`)

Unified, browser-safe Moroccan **Omni-Search & Identifier Intelligence** engine. It auto-classifies arbitrary strings — phone numbers, emergency short codes, Bank Al-Maghrib RIBs, Moroccan IBANs, 15-digit ICEs, CNIE/CIN numbers, vehicle registration plates, 5-digit postal codes, GPS coordinate pairs, email addresses, airport IATA/ICAO codes, fiscal number candidates, named Moroccan institutions/hubs, and mixed paragraphs/WhatsApp orders — into rich, human-readable `IntelCard` objects with **zero raw JSON dumps** and **zero external API calls**.

## Supported Input Types

| Kind | Example Inputs | Enriched Intelligence Returned |
| --- | --- | --- |
| `phone` | `0661234567`, `+212 663 12 34 56`, `0700123456`, `0522201122`, `0800001234` | Original ANRT operator (**Maroc Telecom / IAM**, **Orange Maroc**, **Inwi**), brand color, Arabic name, billing hint, customer care, balance USSD, recharge prefix, APN, voicemail, geographic area hint (`05xx`), E.164/national formatting, WhatsApp `wa.me` link, MNP portability caveat |
| `short_code` | `19`, `177`, `15`, `150`, `112`, `5050`, `888`, `121`, `220` | Category (police/emergency/medical/road/telecom), FR/AR/EN labels, `tel:` link |
| `rib` | 24-digit Bank Al-Maghrib RIB | Mod-97 verification, bank code, institution name, Arabic name, SWIFT/BIC, HQ city, support line, equivalent 28-char IBAN |
| `iban` | `MA64 ...` (28 chars) | ISO 7064 Mod-97-10 check, embedded RIB validation, bank details & SWIFT/BIC |
| `ice` | 15-digit Moroccan ICE | Mod-97 parity check, 9-digit entity root, 4-digit establishment code (`0000` = Siège Social), legacy pre-2011 note, official **OMPIC DirectInfo** & **DGI** links |
| `cin` | `BE123456`, `AB99123` | CNDP-safe masked display, issuing prefix series, prefecture FR/AR name, region code, regional court reference |
| `plate` | `12345-أ-26`, `4821 \| B \| 6`, `26-أ-12345`, `WW 98421`, `CD 12-4` | Prefecture `1–89` lookup (FR/AR/Amazigh), region, special series description, OSM map link |
| `postcode` | `40000`, `20000`, `73000` | Poste Maroc 2-digit zone sector, matched city profile (plate codes, landline area, nearest airport) |
| `coords` | `33.5731, -7.5898`, `-7.5898, 33.5731` | Auto `lon,lat` swap detection, DMS conversion, Morocco bounds check, Merchich EPSG zone (`26191/26192/26194/26195`), nearest city/airport/port/ONCF station |
| `email` | `user@gov.ma`, `hello@company.ma` | CNDP local-part masking, `.gov.ma`/`.ac.ma`/`.ma` classification, `registre.ma` WHOIS link |
| `airport_iata` | `CMN`, `GMMN`, `RAK`, `TNG` | IATA/ICAO, ONDA name FR/AR, city, region, coordinates |
| `fiscal` | 6–9 digit numeric IDs | Structural compatibility check for IF, CNSS, Patente, and RC + official portal links |
| `directory_query` | `Attijari`, `CIH`, `UM5`, `Midparc`, `MAPTM`, `TC-CASA` | Searches banks, public agencies, regulators, BVC leaders, universities, free zones, ports, airports, rail stations, RC tribunals & city profiles |
| `mixed_text` | WhatsApp orders / invoices | Full extraction (`scanTextIntelligence`) + language detection + Darija COD intent + CNDP Loi 09-08 redacted text |

## Quick API Usage

```ts
import {
  classifyInput,
  omniLookup,
  batchOmniLookup,
  scanTextIntelligence,
  formatIntelAscii,
  formatIntelMarkdown,
  formatBatchIntelCsv,
  formatIntelHtmlReport,
} from "@kharta/intel-lookup";

const res = omniLookup("0661234567");
console.log(formatIntelAscii(res));

const scan = scanTextIntelligence(
  "Salam confirmer Casablanca 20000. Tel: 0661234567. Matricule: 12345-أ-26. CIN: BE123456."
);
console.log(scan.privacySafeText);
console.log(scan.cards.map((c) => `${c.kind}: ${c.title}`));
```

## Privacy & Honesty Design Principles

1. **100% Local Processing:** No lookup sends phone numbers, bank accounts, CINs, or messages to third-party servers.
2. **CNDP Loi 09-08 Defaults:** CNIE values and email local parts are masked inside generated cards; mixed text always returns a tokenized `privacySafeText`.
3. **No Fabricated Private Company Records:** Kharta validates ICE structure mathematically and provides official links to [OMPIC DirectInfo](https://www.directinfo.ma) and [DGI](https://www.tax.gov.ma) instead of inventing private company names.
4. **Mobile Number Portability (MNP) Notice:** Because Morocco has supported MNP since 2007, every mobile carrier result notes that the prefix identifies the *original* ANRT block owner.
5. **Formula-Safe CSV & Escaped HTML:** Batch CSV export neutralizes leading `=`, `+`, `-`, `@` spreadsheet formulas, and standalone HTML dossiers escape every user/data field against XSS.
