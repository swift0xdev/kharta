<div align="center">

<img src="docs/assets/kharta-logo.jpg" alt="Kharta Logo" width="132" />

# KHARTA · خريطة · ⵅⴰⵔⵉⵟⴰ

**The complete offline Morocco geospatial, identifier intelligence, Darija NLP, logistics & Zellige geometry engine.**

*Every map library gets Morocco wrong. Kharta gets every region, border, province, commune, script, census metric, Moroccan standard, and pixel right — 100% offline, zero API keys, sub-millisecond.*

[![Made in Morocco](https://img.shields.io/badge/Made%20in-Morocco%20%F0%9F%87%B2%F0%9F%87%A6-060c16?style=for-the-badge&labelColor=000000&color=C1272D)](https://github.com/swift0xdev/kharta)
[![Version v0.9](https://img.shields.io/badge/Release-v0.9.0-060c16?style=for-the-badge&labelColor=000000&color=D4AF37)](#desktop-install-windows--macos)
[![Windows Setup](https://img.shields.io/badge/Windows-Setup.exe-060c16?style=for-the-badge&labelColor=000000&color=0EA5E9)](https://github.com/swift0xdev/kharta/releases/latest)
[![macOS DMG](https://img.shields.io/badge/macOS-.dmg%20arm64%20%7C%20x64-060c16?style=for-the-badge&labelColor=000000&color=10B981)](https://github.com/swift0xdev/kharta/releases/latest)
[![License MIT + ODbL](https://img.shields.io/badge/Code-MIT%20%7C%20Data-ODbL--1.0-060c16?style=for-the-badge&labelColor=000000&color=006233)](ATTRIBUTION.md)
[![Tests](https://img.shields.io/badge/Tests-192%20Bun%20%2B%2028%20Pytest-060c16?style=for-the-badge&labelColor=000000&color=10B981)](#verification--benchmarks)

<br/>

<img src="docs/assets/hero-animated.svg" alt="Kharta v0.9 Animated Hero — Full verified Morocco map rendered directly from regions.geojson (12 regions)" width="100%" />

<sub><em>Live animated vector hero generated directly from verified <code>packages/data/data/regions.geojson</code> (all 12 regions, 35.922°N → 20.770°N) · GPU-light &amp; respects <code>prefers-reduced-motion</code> · Screenshots below captured live at <code>127.0.0.1:4170</code>.</em></sub>

<p>
  <a href="#desktop-install-windows--macos"><strong>Download (.exe / .dmg)</strong></a> ·
  <a href="#run-in-60-seconds"><strong>Quick Start</strong></a> ·
  <a href="#live-screenshots"><strong>Screenshots</strong></a> ·
  <a href="#how-to-use-every-app"><strong>Usage Guide</strong></a> ·
  <a href="#cli-cheat-sheet"><strong>CLI</strong></a> ·
  <a href="#rest-api--mcp--python"><strong>API / MCP / Python</strong></a> ·
  <a href="#darija-tldr"><strong>بالدارجة</strong></a>
</p>

<img src="docs/assets/divider-zellige.svg" alt="" width="100%" />

</div>

## Desktop Install (Windows & macOS)

Download prebuilt, **100% offline** desktop installers from [**GitHub Releases**](https://github.com/swift0xdev/kharta/releases/latest) — no Node.js, Bun, or terminal required:

| Platform | Artifact | Notes |
| --- | --- | --- |
| **Windows 10/11 (x64)** | `Kharta-Setup-0.9.0-x64.exe` | Branded NSIS installer · Desktop & Start Menu shortcuts · uninstaller |
| **Windows Portable** | `Kharta-Portable-0.9.0-x64.exe` | Run straight from USB or Desktop without installing |
| **macOS Apple Silicon** | `Kharta-0.9.0-arm64.dmg` | Built via GitHub Actions `macos-latest` (`release.yml`) |
| **macOS Intel** | `Kharta-0.9.0-x64.dmg` | Built via GitHub Actions `macos-latest` (`release.yml`) |

**Desktop Features:** custom frameless Moroccan-Zellige titlebar across all 6 apps + `/v1/docs`, animated khatam splash screen, system tray menu, single-instance lock, ephemeral `127.0.0.1:0` local engine (zero exposed ports), **`Ctrl/Cmd+1..6`** app switch shortcuts, **`Ctrl/Cmd+K`** Quick Jump command palette, and SHA-256 checksums attached to every release.

> **First launch tip (unsigned community builds):** Windows SmartScreen may show *"Windows protected your PC"* → click **More info → Run anyway**. On macOS Gatekeeper, right-click `Kharta.app` → **Open** (or run `xattr -cr /Applications/Kharta.app`). Optional EV/Apple Developer ID signing secrets are pre-wired in [`.github/workflows/release.yml`](.github/workflows/release.yml).

### Build Desktop Installers Locally

```bash
npm install && npm run build
cd apps/desktop
npm install
npm run dist:win   # Windows Setup.exe + Portable .exe
npm run dist:mac   # macOS .dmg + .zip (run on macOS)
```

---

## Why Kharta?

Most mapping stacks ship truncated borders, broken Arabic/Tifinagh shaping, outdated 16-region tables, or require paid cloud API keys for basic lookup tasks.

**Kharta** gives developers, data teams, e-commerce founders, designers, and researchers **one self-contained local suite** built specifically for Morocco:

- **Complete verified territory** (`35.922°N → 20.770°N`, `-17.105°W → -0.999°W`): `12` official regions, `75` provinces/prefectures (`83` units in census tables), `1,502` commune polygons (`1,503` economic records), `41` arrondissements, `1,445` Poste Maroc postcodes, and `10,471` neighbourhoods.
- **Zero cloud, zero API keys, CNDP Loi 09-08 aware**: every map render, CSV join, ID validation, PII masking pass, Darija transliteration, and shipping quote executes locally inside your browser, Node/Bun runtime, or Python environment.
- **One command launches everything**: `npm run serve:all` serves **6 interactive web apps + 77-endpoint OpenAPI 3.1 REST API + offline `/v1/docs` Explorer** from `http://127.0.0.1:4170` (`~62 MB` RAM).

---

## Run in 60 Seconds

### Prerequisites
- [Node.js](https://nodejs.org/) **22+** (tested on Node `24`)
- [Bun](https://bun.sh/) **1.4+** (used for fast browser bundles & tests)
- *(Optional)* [uv](https://docs.astral.sh/uv/) + Python **3.13** for `kharta-py`

### 3 Commands to Launch

```bash
git clone https://github.com/swift0xdev/kharta.git
cd kharta
npm install && npm run build && npm run serve:all
```

Now open your browser at **`http://127.0.0.1:4170`** — you will land on the unified suite launcher:

| App | URL | What it does |
| --- | --- | --- |
| **Suite Launcher** | `http://127.0.0.1:4170/` | Central dashboard linking all 6 apps and live REST endpoints |
| **Kharta Studio** | `http://127.0.0.1:4170/studio/` | Interactive 2D/3D WebGL2 Morocco map, CSV mapper, ID Checker & Workbench |
| **Intel Hub v0.8** | `http://127.0.0.1:4170/intel-hub/` | Offline Omni-Search for phones, plates, CNIE, banks/SWIFT, Text Scanner & SLA |
| **Mobility Lab** | `http://127.0.0.1:4170/mobility/` | Al Boraq LGV, ONCF, ADM tolls, ferry/air routing, isochrones & P-Median K-hub optimizer |
| **Fiscal Lab** | `http://127.0.0.1:4170/fiscal-lab/` | CGI `2024–2026` Payroll Gross↔Net solver, Bulletin de Paie, AE/IS, ANCFCC & Solar PV |
| **RGPH Explorer** | `http://127.0.0.1:4170/explorer/` | Official HCP RGPH 2024 charts, Lorenz inequality curve & paginated 1,503 communes |
| **Zellige Lab** | `http://127.0.0.1:4170/zellige-lab/` | Parametric 6/8/10/12/16-fold Zellige CAD designer (SVG / DXF / OBJ / GLSL) |
| **API Explorer** | `http://127.0.0.1:4170/v1/docs` | Built-in offline OpenAPI `3.1` Explorer (`77` routes, `GET /v1/health` → `0.8.0`) |

> **Tip:** Prefer launching apps separately? You can still run `node apps/studio/serve.mjs` (`:4173`), `node apps/intel-hub/serve.mjs` (`:4177`), `node apps/fiscal-lab/serve.mjs` (`:4178`), `node apps/mobility/serve.mjs` (`:4179`), `node apps/zellige-lab/serve.mjs` (`:4175`), `node apps/explorer/serve.mjs` (`:4176`), or `node packages/server/dist/bin.js` (`:4321`).

---

## Live Screenshots

Every image below is a **real `1440×900` capture** taken straight from Kharta v0.8 running locally — zero mockups.

### Kharta Studio — 2D Zellige Map (All 12 Regions + Crisp Labels + Floating Controls)
<img src="docs/assets/studio-2d-zellige.png" alt="Kharta Studio 2D Zellige showing all 12 Moroccan regions" width="100%" />

### 3D Extruded Views — Obsidian CSV Demo vs Minimal Light Provinces
| 3D Obsidian · Local CSV Mapping (16/16 matched) | 3D Minimal Light · 75 Provinces + Bilingual Hubs |
| --- | --- |
| <img src="docs/assets/studio-3d-obsidian.png" alt="Kharta Studio 3D Obsidian theme with CSV demo" /> | <img src="docs/assets/studio-3d-light.png" alt="Kharta Studio 3D Minimal Light provinces view" /> |

### Intel Hub v0.8 — Plate Decoder & WhatsApp / Invoice Text Scanner
| Omni-Search · License Plate (`12345 \| أ \| 26`) | Text Scanner · Auto-Mask PII & Operator Cards |
| --- | --- |
| <img src="docs/assets/intel-hub-plate.png" alt="Kharta Intel Hub decoding Moroccan plate 26 Marrakech" /> | <img src="docs/assets/intel-hub-scanner.png" alt="Kharta Intel Hub scanning Darija/French message and masking PII" /> |

### Studio ID Checker & Darija NLP Reader
| Omni-Lookup & Privacy Checker (CNIE / IAM / Inwi / Plate / RIB / ICE) | Darija / Arabizi Order Reader & Address Parser |
| --- | --- |
| <img src="docs/assets/studio-id-checker.png" alt="Kharta Studio ID Checker showing structured cards" /> | <img src="docs/assets/studio-darija-nlp.png" alt="Kharta Studio Darija Reader parsing Arabizi order" /> |

### COD Unit Economics Waterfall & Unified Single-Port Launcher
| Theme-Synced COD Waterfall (MAD) | Unified Launcher (`127.0.0.1:4170`) |
| --- | --- |
| <img src="docs/assets/studio-cod-waterfall.png" alt="COD Unit Economics Waterfall chart in Light mode" /> | <img src="docs/assets/launcher.png" alt="Kharta v0.7 Unified Suite Launcher" /> |

### NEW in v0.8 — Fiscal Lab & Mobility Lab
| Fiscal Lab · CGI 2024–2026 Gross↔Net, AE/IS, ANCFCC & Solar | Mobility Lab · Tanger → Dakhla Route & Drive Cost Benchmark |
| --- | --- |
| <img src="docs/assets/fiscal-lab.png" alt="Kharta Fiscal Lab payroll simulator and breakdown" /> | <img src="docs/assets/mobility-route.png" alt="Kharta Mobility Lab routing from Tanger to Dakhla" /> |

| Mobility Lab · P-Median K-Hub Warehouse Optimizer | Offline OpenAPI 3.1 Explorer (`/v1/docs` · 77 Endpoints) |
| --- | --- |
| <img src="docs/assets/mobility-hubs.png" alt="Kharta P-Median optimal warehouse placement on verified Morocco map" /> | <img src="docs/assets/api-docs.png" alt="Kharta Offline OpenAPI Explorer showing 77 endpoints" /> |

### RGPH 2024 Census Explorer & Parametric Zellige CAD Lab
| RGPH 2024 Atlas (KPIs, Bar, Radar, Donut & Lorenz) | Zellige Lab (12-Fold Marrakech Terracotta + GLSL) |
| --- | --- |
| <img src="docs/assets/explorer-atlas.png" alt="RGPH 2024 Census Explorer dashboard" /> | <img src="docs/assets/zellige-lab.png" alt="Zellige Lab 12-fold rosette and GLSL shader preview" /> |

---

## How to Use Every App

### 1. Kharta Studio (`/studio/`)
- **Move around easily:** drag to pan, scroll wheel (or `+`/`−`) to zoom, **right-drag / Shift+drag** to tilt in 3D, click `⌖` (or press **`R`**) to re-fit Morocco, press **`T`** to toggle 2D ↔ 3D, or use the arrow buttons/keys.
- **Search anything:** click the top bar or press **`Ctrl+K`**, then type Arabic (`الدار البيضاء`), French (`Agadir`), Tifinagh (`ⵎⵕⵕⴰⴽⵛ`), Arabizi (`l3ayoun`, `da5la`), slang (`casa`, `kesh`), or a postcode (`73000`).
- **Map your own Excel/CSV file:** drag and drop any `.csv` file with columns like `city, value` anywhere onto the map. It normalizes messy Moroccan spellings locally and colors/extrudes the map with **zero server uploads** (try the **`Demo`** button first!).
- **Switch themes & languages:** pick **Zellige**, **Obsidian**, **Atlas**, **Sahara**, or **Light** — the map, legend (`Mifta7`), sidebar bars, and Workbench charts all update together. Use **`FR + AR` / `FR` / `AR` / `ZGH` / `Off`** to change label scripts.
- **Open `ID Checker`:** paste any phone (`0661234567`), Inwi/Orange/IAM number, plate (`12345-أ-26`), synthetic CNIE (`BE123456`), RIB, IBAN, ICE, airport (`CMN`), bank (`007`), or mixed text, then click **`Inspect Locally`** to get clean cards + CNDP-masked copy.
- **Open `Workbench`:**
  1. **COD Profit:** tune leads, ad CPL, confirmation %, delivery %, shipping & RTS fees to inspect net profit, margin, break-even delivery %, max CPL, and waterfall chart.
  2. **Darija Reader:** paste any WhatsApp order in Arabizi/Darija/French/Arabic to detect COD intent, convert to Arabic script, and parse city/district/building/floor/apartment/phone.
  3. **Zellige Studio:** tweak symmetry folds (`6/8/10/12/16`), glaze palette, and contact angle, then export **CNC DXF**, **3D OBJ**, or **GLSL** shader.
  4. **Facture (AR/FR):** generate printable bilingual Moroccan invoices with centime-accurate TVA, Mod-97 formatted Seller/Buyer ICE, and French amount-in-words.
- **Export:** open **`Export ▾`** to download PNG, vector SVG, Google Earth KML, a 6-panel RGPH 2024 poster SVG, or copy a `<KhartaMap />` React snippet.

### 2. Intel Hub v0.8 (`/intel-hub/`)
- **Omni Search:** type or click any example chip — phones (`IAM` / `Orange` / `Inwi` / `05xx` landlines / `+33`), emergency codes (`19`, `15`, `177`, `5050`), civil & special plates (`12345-أ-26`, `WW`, `CD`, `FAR`), CNIE prefix series, Bank Al-Maghrib codes (`007`, `230`, `350`), SWIFT/BIC, airports (`CMN`), ports (`MAPTM`), universities (`UM5`), free zones (`Midparc`), GPS coords, and postcodes/districts (`20060` Maârif).
- **Text Scanner:** paste a paragraph or WhatsApp message → extracts every card, detects language/code-switching + COD intent, outputs CNDP-safe redacted text, and offers an optional **Mask vehicle plates** checkbox.
- **Batch Lookup:** paste or **drag-and-drop** a `.txt`/`.csv` list (up to 500 lines) to get operator market-share stats, duplicate detection, CNDP risk tier, and **formula-safe CSV export**.
- **Registry Browser:** browse & search **24 verified public registries** (33 BAM banks, plates 1–89, CNIE series, USSD/APN, short codes, airports, ports, rail stations, RC/TPI courts, free zones, legal forms, CHUs, ministries, embassies, UNESCO sites, RIB localities, FX currencies, HS chapters). **Click any column to sort; click any row to inspect its full card in Omni Search.**
- **Shipping & Calendar SLA:** compare Zone 1–4 benchmark shipping templates with volumetric weight (`L×W×H / 5000`), convert Gregorian ↔ Hijri, check working days & Moroccan public holidays (including Amazigh New Year `14 Jan`), and estimate COD payout dates (`T+2`, `T+3`, weekly).

### 3. RGPH Explorer (`/explorer/`)
- Switch between **Regions (12)**, **Provinces (83)**, and **Communes (1,503)** with instant search (FR/AR/code), column sorting, **`Load 200 more` / `Show all matching`** pagination, and UTF-8 CSV/JSON export.
- Compare any two regions side-by-side on the **Radar chart** and inspect national inequality on the **Lorenz curve (Gini = 0.396)**.
- Communes where upstream extracts omit dwelling counts display **`N/A`** cleanly instead of a misleading `0`.

### 4. Zellige Lab (`/zellige-lab/`)
- Pick a city heritage preset (**Fez Cobalt**, **Emerald Royal**, **Marrakech Terracotta**, **Ivory Brass**, **Obsidian Cyan**), select `6/8/10/12/16`-fold symmetry, drag contact angle / mortar / rotation / tile grid sliders, and export **SVG**, **CSS Data-URI**, **AutoCAD R12 DXF**, **3D Wavefront OBJ**, or **GLSL fragment shader**.

---

## CLI Cheat Sheet

Run `node packages/cli/dist/cli.js <command>` (or install globally via workspace link):

```bash
# Identifier & Registry Intelligence
node packages/cli/dist/cli.js lookup 0700123456           # Inwi mobile card + USSD/APN
node packages/cli/dist/cli.js lookup 20060                # Maârif (Casablanca) postal district
node packages/cli/dist/cli.js plate "12345-أ-26"          # Marrakech (Ménara) plate decode
node packages/cli/dist/cli.js bank 007                    # Attijariwafa Bank + SWIFT BCMAMAMC
node packages/cli/dist/cli.js dir Midparc                 # Free zone & technopark lookup
node packages/cli/dist/cli.js ice 003976749000084         # 15-digit Mod-97 ICE validation
node packages/cli/dist/cli.js phone "+212 6 61 23 45 67"  # ANRT phone parser

# Shipping, Calendar & Finance
node packages/cli/dist/cli.js shipping Casa Agadir --kg 1.5 --cod 350
node packages/cli/dist/cli.js holiday 2026
node packages/cli/dist/cli.js hijri 2026-12-20
node packages/cli/dist/cli.js mad-words 1250.5

# Maps, Geocoding, Census & Geo-Audit
node packages/cli/dist/cli.js geocode "l3ayoun"
node packages/cli/dist/cli.js neighbourhoods "Maarif"
node packages/cli/dist/cli.js stats growthPct
node packages/cli/dist/cli.js poster --out morocco-rgph2024.svg
node packages/cli/dist/cli.js bivariate growthPct businesses --zellige --out bi.svg
node packages/cli/dist/cli.js route casa dakhla --gpx casa-dakhla.gpx
node packages/cli/dist/cli.js convert regions --to sql --out regions.sql
node packages/cli/dist/cli.js audit packages/data/data/regions.geojson --strict --expect-regions
node packages/cli/dist/cli.js bench
```

---

## REST API · MCP · Python

### REST / OpenAPI 3.1 (served automatically on `/v1/*`)
```bash
curl "http://127.0.0.1:4170/v1/health"
curl "http://127.0.0.1:4170/v1/lookup/omni?q=0700123456"
curl "http://127.0.0.1:4170/v1/directory/banks"
curl "http://127.0.0.1:4170/v1/calendar/holidays?year=2026"
curl -X POST "http://127.0.0.1:4170/v1/logistics/quote" \
  -H "Content-Type: application/json" \
  -d '{"origin":"Casablanca","destination":"Agadir","weightKg":2,"codAmountMad":350}'
```

### MCP Server (36 Tools for AI Agents)
Point any stdio MCP client at `node packages/mcp/dist/server.js` (`version: 0.8.0`). Exposes all 21 core tools plus 15 v0.8 additions: `kharta_payroll_ma`, `kharta_gross_from_net`, `kharta_corporate_is`, `kharta_ae_tax`, `kharta_real_estate_tax`, `kharta_compare_regimes`, `kharta_multimodal_route`, `kharta_reachable_hubs`, `kharta_optimize_hubs`, `kharta_renewable_yield`, `kharta_darija_lexicon`, `kharta_toponym_etymology`, `kharta_dedupe_addresses`, `kharta_open_data_search`, and `kharta_diff_geojson`.

### Python SDK (`kharta-py`)
```bash
cd packages/python
uv run pytest -v
uv run python -c "from kharta.directory import MOROCCAN_BANKS; from kharta.nlp import parse_address; print(len(MOROCCAN_BANKS), parse_address('imm 45 bd Mohammed V hay Maarif casa 0661234567'))"
```

---

## Architecture (`44` Workspaces + Python SDK)

**`49,466` pure code & test lines** across **`308` source & test files** (`50,857` total text lines including `22` Markdown docs; excluding `dist/`, `node_modules/`, `.venv/`, `package-lock.json`):

| Layer | Workspaces |
| --- | --- |
| **Core Geometry & Data** | `@kharta/core` (`.khb` v1 codec, R-tree, ear-clipping, Merchich EPSG `26191–26195`), `@kharta/data`, `@kharta/data-intel` (RGPH 2024/2014), `@kharta/formats`, `@kharta/wasm-bridge` (KHC2 delta codec, MapLibre styles, PostGIS/SQLite DDL, visual SVG/SARIF GeoJSON diff), `@kharta/worker-pool` |
| **Search, Routing & Simulation** | `@kharta/search`, `@kharta/routing`, `@kharta/transport-ma` (LGV/ONCF timetables, ADM A1–A7 tolls, ferries, air, MD-CVRP, 12×12 freight matrix, urban transit), `@kharta/geo-sim` (P-Median, Huff, Voronoi, solar/wind, DEM/D8 hydrology, hotspots, EV corridors, microgrids), `@kharta/spatial`, `@kharta/sql-engine` |
| **Morocco Intelligence & Law** | `@kharta/ma-standards`, `@kharta/ma-directory`, `@kharta/ma-open-data` (75-province crosswalk, 32-city atlas, universities, dams/renewables/UNESCO/CHUs, festivals, terroir, knowledge graph), `@kharta/intel-lookup`, `@kharta/tax-law-ma` (CGI 2024–2026 payroll, AE/IS, ANCFCC/TPI, PCGE Loi 9-88, Investment Charter 03-22, contracts), `@kharta/nlp-darija`, `@kharta/darija-corpus` (650+ lexicon, verbs, proverbs, phrasebook, IRCAM Tifinagh, deduper), `@kharta/calendar-ma`, `@kharta/logistics`, `@kharta/morocco-finance` |
| **Rendering, UI & Design** | `@kharta/renderer-svg` (6 themes), `@kharta/renderer-gl` (WebGL2 2D/3D), `@kharta/engine-2d`, `@kharta/charts`, `@kharta/zellige` (SVG/DXF/OBJ/GLSL), `@kharta/rtl-pdf`, `@kharta/ui-kit` |
| **Frameworks & Ecosystem** | `@kharta/react`, `@kharta/vue`, `@kharta/svelte`, `@kharta/geo-audit`, `@kharta/server` (`77` OpenAPI 3.1 endpoints + `/v1/docs`), `@kharta/proxy`, `@kharta/cli` (`v0.8`), `@kharta/mcp` (`36` tools), `@kharta/testing-kit`, `packages/python` (`kharta-py v0.8`) |
| **Web Applications** | `apps/studio`, `apps/intel-hub`, `apps/mobility`, `apps/fiscal-lab`, `apps/explorer`, `apps/zellige-lab`, `apps/docs` |

Additional technical docs live in [`docs/`](docs/): [TAX_LAW_MA.md](docs/TAX_LAW_MA.md) · [TRANSPORT_MA.md](docs/TRANSPORT_MA.md) · [GEO_SIM.md](docs/GEO_SIM.md) · [DARIJA_CORPUS.md](docs/DARIJA_CORPUS.md) · [PCGE_AND_CONTRACTS.md](docs/PCGE_AND_CONTRACTS.md) · [ARCHITECTURE.md](docs/ARCHITECTURE.md) · [API.md](docs/API.md) · [INTEL_LOOKUP.md](docs/INTEL_LOOKUP.md) · [MA_DIRECTORY.md](docs/MA_DIRECTORY.md) · [MA_STANDARDS.md](docs/MA_STANDARDS.md) · [LOGISTICS_MA.md](docs/LOGISTICS_MA.md) · [CALENDAR_MA.md](docs/CALENDAR_MA.md) · [NLP_DARIJA.md](docs/NLP_DARIJA.md) · [SQL_GUIDE.md](docs/SQL_GUIDE.md) · [ZELLIGE_MATH.md](docs/ZELLIGE_MATH.md) · [FORMATS.md](docs/FORMATS.md) · [COOKBOOK.md](docs/COOKBOOK.md).

---

## Verification & Benchmarks

Measured locally on **Windows (Node `24.19.0`, Bun `1.4.0`, Python `3.13.14`)**:

| Check | Result |
| --- | --- |
| `bun test` | **`191 / 191`** passing across `39` test files (`3,470+ expect()`) |
| `uv run pytest -v` | **`28 / 28`** passing |
| Unified `:4170` server RAM | **`62.4 MB`** Working Set (`6` apps + `77` API endpoints + `/v1/docs`) |
| `cli.js audit regions.geojson --strict --expect-regions` | **`passed: true`**, `12` features, `0` errors, `0` warnings |
| `regions.lod1.khb` | **`18.9 KB`** (decode: **`12.2 ms`**) |
| `communes.lod1.khb` (1,502 polygons) | **`638.4 KB`** (decode: **`30.3 ms`**) |
| R-tree point-in-polygon average | **`14.8 µs`** |
| Multi-script search latency | **`p50 100.1 µs`** · **`p99 2.40 ms`** |
| SSR SVG render | **`13.3 ms`** (`55,242 bytes`) |

---

## Privacy & Honesty Guarantees

1. **Zero remote uploads:** all CSV joins, ID checks, Darija NLP, and PII redaction execute 100% locally.
2. **CNDP Loi 09-08 safe by default:** CNIE and email values are masked on screen; raw identifiers are never sent to any external server.
3. **Zero fabricated private data:** ICE/RC validators verify Mod-97 checksum structure only and link directly to official portals (`directinfo.ma`, `tax.gov.ma`, `cnss.ma`). Mobile prefixes reflect original ANRT allocation (MNP portability since 2007 applies).

---

## Darija TL;DR

**شنو هو Kharta بالدارجة؟**
مشروع مغربي متكامل كيخدم **100% بلا أنترنت وبلا API keys**: خريطة المغرب كاملة 2D و3D (12 جهة، 75 إقليم، 1,502 جماعة)، كتفهم العربية والفرونسي وتيفيناغ والدارجة/عربيزي، وكتحلل النمر ديال تيليفون (`IAM`/`Orange`/`Inwi`)، البلاكات (`1–89`)، `CNIE`، الـ `RIB/IBAN/ICE`، الشيبينغ والأعياد المغربية، وزيد عليها مولد الزليج `DXF/OBJ/GLSL` وفاتورة `AR/FR`.

باش تخدمو فدقيقة:
```bash
git clone https://github.com/swift0xdev/kharta.git
cd kharta
npm install && npm run build && npm run serve:all
```
ومن بعد حل **`http://127.0.0.1:4170`** ودخل مباشرة لـ **Studio** ولا **Intel Hub** ولا **RGPH Explorer** ولا **Zellige Lab**.

---

## Data Provenance & Licensing

- **Source code:** [MIT License](LICENSE) — `Copyright (c) 2026 Yassine Fares (0xswift)`.
- **Boundaries, adjacency, postcodes & OSM neighbourhoods:** `© OpenStreetMap contributors` (`ODbL v1.0`), Poste Maroc / `data.gov.ma` (`ODbL v1.0`).
- **Socio-economic census data:** Haut-Commissariat au Plan (`HCP RGPH 2024 / 2014`) via pinned commit `4ec363333fea43e712820e20f59532bac5df0b07` of `zkousama/morocco-communes`.
- **Integrity manifests:** [`data-pipeline/manifest.json`](data-pipeline/manifest.json) · [`data-pipeline/manifest-intel.json`](data-pipeline/manifest-intel.json) · [ATTRIBUTION.md](ATTRIBUTION.md).

<div align="center">
  <sub>Built in Morocco by <a href="https://github.com/swift0xdev"><strong>swift0xdev</strong></a> · <a href="https://0xswift.space">0xswift.space</a></sub>
</div>
