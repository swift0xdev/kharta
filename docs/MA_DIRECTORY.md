# Kharta Moroccan Public Registries (`@kharta/ma-directory`)

`@kharta/ma-directory` provides strictly typed, browser-safe, offline Moroccan public reference tables with bilingual/trilingual metadata (French, Arabic, Neo-Tifinagh where applicable).

## Modules Included

| Module | Contents | Primary Helpers |
| --- | --- | --- |
| `banks.ts` | 33 Bank Al-Maghrib institution codes (central, commercial, participatory, regional BP, postal, treasury, investment) with SWIFT/BIC, HQ city, brand hex color, website, and support phone | `findBankByCode()`, `findBanksByQuery()` |
| `telecom.ts` | Complete ANRT `+212` prefix blocks for **Maroc Telecom (IAM)**, **Orange Maroc**, and **Inwi** (`0600–0789`), `0520–0539` landlines + 4-digit sub-area map, `08xx` toll-free/special blocks, 16 emergency/civic short codes | `resolvePhoneDetailed()` |
| `telecom-ussd.ts` | Practical balance, recharge, customer care, voicemail, my-number, and APN profiles for IAM, Orange Maroc, and Inwi | `getOperatorUssd()`, `getOperatorApn()` |
| `plates.ts` | All Moroccan vehicle registration prefecture codes (`1–89`) with FR/AR/ZGH names and region codes + special series (`WW`, `W18`, `CD`, `CMD`, `CC`, `OI`, `PAT`, `FAR`) | `decodeMoroccanPlate()`, `lookupPlatePrefecture()` |
| `cin-prefixes.ts` | 120+ documented DGSN CNIE/CIN issuing prefix series mapped to city FR/AR and region code | `lookupCinSeries()` |
| `tribunals.ts` | 31 Moroccan Tribunaux de Commerce and Tribunaux de Première Instance handling RC filings + 10 official government portal links | `findTribunalsByCity()` |
| `public-entities.ts` | Regulators (CNDP, ANRT, OMPIC, DGI, AMMC, ACAPS, HCP), public enterprises, telcos, BVC leaders, public/flagship universities, 19 ONDA airports, 11 maritime ports (UN/LOCODE), 19 ONCF rail stations (with Al Boraq LGV flag) | `searchDirectory()` |
| `industrial-zones.ts` | 25 free zones, industrial acceleration zones, technoparks & offshoring parks (TFZ, Midparc, Casa Nearshore, Technoparks, AFZ, Nador West Med, CFC, etc.) + all 12 regional CRIs | `findIndustrialZones()` |
| `cities-detail.ts` | 37 cross-linked Moroccan city profiles joining HCP commune code, main postcode, landline area code, vehicle plate codes, Merchich EPSG zone, airport IATA, port/rail flags, and coordinates | `MOROCCO_CITY_PROFILES` |

## Unified Search

```ts
import { searchDirectory, resolvePhoneDetailed, decodeMoroccanPlate } from "@kharta/ma-directory";

const phone = resolvePhoneDetailed("0700123456"); // Inwi (Wana Corporate)
const plate = decodeMoroccanPlate("12345-أ-26");  // Marrakech (Ménara), region 07
const hits = searchDirectory("Midparc");          // Aerospace Free Zone near CMN
```

## Browser & Server Compatibility

- Zero `node:*` imports — bundles cleanly with `bun build --target browser`, Vite, esbuild, Next.js, and Node 22+.
- Also exposed over REST (`/v1/directory/*`), CLI (`kharta phone-info`, `kharta plate`, `kharta bank`, `kharta dir`), MCP (`kharta_omni_lookup`, `kharta_decode_plate`), and Python (`kharta.directory`).
