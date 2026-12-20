<div align="center">

<img src="docs/assets/kharta-logo.jpg" alt="Kharta — Offline Morocco Geospatial & Intelligence Studio OS logo" width="124" />

# KHARTA · خريطة · ⵅⴰⵔⵉⵟⴰ

### **The Offline Morocco Geospatial, Identifier Intelligence, Mobility, Tax Law, Darija NLP & Parametric Zellige CAD Studio OS**

*Every generic map library gets Morocco wrong. Kharta ships all **12 verified regions**, **75 provinces**, **1,502 communes**, **10,471 neighbourhoods**, Arabic / French / Tifinagh / Arabizi search, CNDP Loi 09-08 privacy tooling, CGI 2026 tax law, Al Boraq routing, and Zellige CAD — **100% offline, zero API keys, native Windows & macOS desktop app**.*

<br/>

[![Release v1.0.1](https://img.shields.io/github/v/release/swift0xdev/kharta?style=for-the-badge&label=Release&color=c9a962&labelColor=0c0e13)](https://github.com/swift0xdev/kharta/releases/tag/v1.0.1)
[![CI](https://img.shields.io/github/actions/workflow/status/swift0xdev/kharta/ci.yml?branch=main&style=for-the-badge&label=CI&color=10b981&labelColor=0c0e13)](https://github.com/swift0xdev/kharta/actions/workflows/ci.yml)
[![Stars](https://img.shields.io/github/stars/swift0xdev/kharta?style=for-the-badge&label=Stars&color=38bdf8&labelColor=0c0e13)](https://github.com/swift0xdev/kharta/stargazers)
[![Downloads](https://img.shields.io/github/downloads/swift0xdev/kharta/total?style=for-the-badge&label=Downloads&color=10b981&labelColor=0c0e13)](https://github.com/swift0xdev/kharta/releases)
[![Made in Morocco](https://img.shields.io/badge/Made%20in-Morocco%20%F0%9F%87%B2%F0%9F%87%A6-c1272d?style=for-the-badge&labelColor=0c0e13)](https://github.com/swift0xdev/kharta)
[![License MIT + ODbL](https://img.shields.io/badge/Code-MIT%20%7C%20Data%20ODbL--1.0-059669?style=for-the-badge&labelColor=0c0e13)](ATTRIBUTION.md)

<br/>

<a href="https://github.com/swift0xdev/kharta/releases/tag/v1.0.1">
  <img src="docs/assets/hero-animated.svg" alt="Kharta Studio OS v1.0.1 — Animated hero featuring all 12 verified Moroccan regions (35.922°N to 20.770°N)" width="100%" />
</a>

<sub><em>Animated Obsidian vector hero generated directly from verified <code>packages/data/data/regions.geojson</code> (12/12 regions, 35.922°N → 20.770°N) · Honors <code>prefers-reduced-motion</code> · All screenshots below are live captures from <strong>Kharta Studio OS v1.0.1</strong>.</em></sub>

<br/>

<p>
  <a href="#desktop-download-windows--macos"><strong>Download (.exe / .dmg)</strong></a> ·
  <a href="#studio-os-v101-product-tour"><strong>Screenshots</strong></a> ·
  <a href="#why-kharta"><strong>Why Kharta</strong></a> ·
  <a href="#quick-start-in-60-seconds"><strong>Quick Start</strong></a> ·
  <a href="#cli-rest-api-mcp--python-sdk"><strong>API / MCP / Python</strong></a> ·
  <a href="#faq"><strong>FAQ</strong></a> ·
  <a href="#darija-tldr-بالدارجة"><strong>بالدارجة</strong></a>
</p>

<img src="docs/assets/divider-zellige.svg" alt="" width="100%" />

</div>

## Desktop Download (Windows & macOS)

Download prebuilt, **100% offline** desktop installers from [**GitHub Releases (`v1.0.1`)**](https://github.com/swift0xdev/kharta/releases/tag/v1.0.1) — no Node.js, Bun, Python, or terminal required.

| Platform | Release Artifact | Size | Notes |
| --- | --- | --- | --- |
| **Windows 10/11 (x64)** | [`Kharta-Setup-1.0.1-x64.exe`](https://github.com/swift0xdev/kharta/releases/download/v1.0.1/Kharta-Setup-1.0.1-x64.exe) | `92.9 MB` | Branded NSIS installer · Desktop & Start Menu shortcuts · Uninstaller |
| **Windows Portable (x64)** | [`Kharta-Portable-1.0.1-x64.exe`](https://github.com/swift0xdev/kharta/releases/download/v1.0.1/Kharta-Portable-1.0.1-x64.exe) | `83.0 MB` | Run straight from USB or Desktop without installing |
| **macOS Apple Silicon (`arm64`)** | [`Kharta-1.0.1-arm64.dmg`](https://github.com/swift0xdev/kharta/releases/download/v1.0.1/Kharta-1.0.1-arm64.dmg) | `111.1 MB` | Built on GitHub Actions `macos-latest` (`release.yml`) |
| **macOS Portable (`arm64`)** | [`Kharta-1.0.1-arm64.zip`](https://github.com/swift0xdev/kharta/releases/download/v1.0.1/Kharta-1.0.1-arm64.zip) | `106.0 MB` | Unzip and launch `Kharta.app` directly |
| **Checksums** | [`SHA256SUMS-win.txt`](https://github.com/swift0xdev/kharta/releases/download/v1.0.1/SHA256SUMS-win.txt) · [`SHA256SUMS-mac.txt`](https://github.com/swift0xdev/kharta/releases/download/v1.0.1/SHA256SUMS-mac.txt) | — | SHA-256 verification attached to every release |

**Studio OS v1.0.1 Desktop Highlights:** unified 9-view workspace with **Obsidian Dark** & **Atelier Light** themes, custom frameless titlebar, animated khatam splash screen, system tray switcher, single-instance lock, ephemeral `127.0.0.1:0` local engine (zero exposed ports), **`Ctrl/Cmd+1..8`** & **`Ctrl/Cmd+,`** view switching, and **`Ctrl/Cmd+K`** command palette.

> **First launch tip (unsigned community builds):** On Windows SmartScreen, click **More info → Run anyway**. On macOS Gatekeeper, right-click `Kharta.app` → **Open** (or run `xattr -cr /Applications/Kharta.app`). Intel Mac users can build locally with `npm run dist:mac`. Optional EV / Apple Developer ID signing hooks are pre-wired in [`.github/workflows/release.yml`](.github/workflows/release.yml).

---

## Why Kharta?

If you build software for **Morocco** — logistics, fintech, e-commerce COD, SaaS, BI dashboards, urban analytics, or AI agents — you normally stitch together broken GeoJSON files, outdated 16-region tables, paid geocoding keys, regex snippets, and spreadsheets. **Kharta replaces all of it in one verified, offline-first toolkit.**

| Capability | Kharta Studio OS `v1.0.1` | Generic Map Libraries | Cloud API Stacks |
| --- | :---: | :---: | :---: |
| Verified `12 / 75 / 1,502` Morocco boundaries (`35.922°N → 20.770°N`) | ✅ Built-in + strict CLI audit | ❌ Often truncated/outdated | ⚠️ Depends on vendor |
| Multi-script search (`AR` / `FR` / `ⵣ` Tifinagh / `Arabizi` / slang) | ✅ `p50 100 µs` offline | ❌ Latin only | ⚠️ Paid + rate-limited |
| Moroccan ID intel (`IAM`/`Orange`/`Inwi`, plates `1–89`, CNIE, RIB, ICE) | ✅ Local + Mod-97 checksum | ❌ None | ❌ None |
| CNDP Loi 09-08 PII scanner & reversible redaction | ✅ `0` bytes leave device | ❌ None | ❌ Uploads sensitive data |
| CGI `2024–2026` Payroll (`IR`, `CNSS`, `AMO`, `CIMR`), `AE/IS`, `TPI`, Solar PV | ✅ Built-in + payslip HTML | ❌ None | ❌ None |
| Al Boraq / ONCF / ADM Tolls / Air routing & P-Median K-Hubs | ✅ Offline graph solver | ❌ None | ⚠️ Metered per request |
| Parametric Zellige CAD (`SVG`, `CNC DXF`, `3D OBJ`, `GLSL`) | ✅ Built-in generator | ❌ None | ❌ None |
| API Keys / Recurring Cost / Internet Required | **0 / Free / Offline** | Setup heavy | Paid + lock-in |

---

## Studio OS v1.0.1 Product Tour

Every screenshot below is a **real live capture straight from `Kharta.exe` (`Kharta Studio OS v1.0.1`)** — zero mockups, zero placeholders.

### Home Workspace — Unified Command Center (`Obsidian Dark`)
<img src="docs/assets/studio-os-home.png" alt="Kharta Studio OS v1.0.1 Home workspace in Obsidian Dark showing unified search, KPIs, and 8 workspace cards" width="100%" />

### Map Studio — Verified 12-Region Morocco Cartography & Flow Arcs
<img src="docs/assets/studio-os-map.png" alt="Kharta Studio OS v1.0.1 Map Studio rendering all 12 verified Moroccan regions with RGPH 2024 choropleth and golden corridor arcs" width="100%" />

### Intel Hub & Mobility Lab
| Intel Hub · Plate `12345 \| أ \| 26` + `Open in Map` + Tifinagh | Mobility Lab · `Tanger → Dakhla` Fastest / Cheapest / CO₂ |
| --- | --- |
| <img src="docs/assets/studio-os-intel-plate.png" alt="Kharta Intel Hub decoding Moroccan vehicle plate 26 Marrakech with CNDP-safe card" /> | <img src="docs/assets/studio-os-mobility.png" alt="Kharta Mobility Lab routing Tanger to Casablanca to Dakhla across air and land modes" /> |

### Fiscal & Solar Lab — Crisp `Atelier Light` Theme
| CGI 2026 Payroll (`Gross ↔ Net`, `CNSS / AMO`, `IR`, `CIMR`) | Morocco Rooftop Solar PV Yield (`5 kWp`, 12 Cities) |
| --- | --- |
| <img src="docs/assets/studio-os-fiscal-light.png" alt="Kharta Fiscal Lab in Atelier Light theme calculating LF 2026 payroll breakdown and donut chart" /> | <img src="docs/assets/studio-os-solar-light.png" alt="Kharta Solar PV estimator in Atelier Light theme comparing annual kWh yield across Morocco" /> |

### RGPH 2024 Atlas & Parametric Zellige CAD
| RGPH 2024 Atlas · Lorenz Curve (`Gini = 0.396`) & `1,503` Communes | Zellige CAD · 12-Fold Fez Cobalt Rosette + Live GLSL Shader |
| --- | --- |
| <img src="docs/assets/studio-os-explorer.png" alt="Kharta RGPH 2024 Census Explorer displaying 36.8M population, Lorenz Gini curve, and regional table" /> | <img src="docs/assets/studio-os-zellige.png" alt="Kharta Zellige CAD studio generating 12-fold Fez Cobalt rosette with SVG, DXF, OBJ, and GLSL exports" /> |

### Offline API Console — OpenAPI 3.1 (`77` Local Endpoints)
<img src="docs/assets/studio-os-api.png" alt="Kharta API Console executing POST /v1/pii/redact offline with HTTP 200 CNDP Loi 09-08 masked response" width="100%" />

### Bonus — Standalone WebGL2 3D Extruded Map Studio (`/studio/`)
| 3D Obsidian · Local CSV Mapping (`16/16` matched, `0` uploads) | 3D Minimal Light · 75 Provinces + Bilingual Hubs |
| --- | --- |
| <img src="docs/assets/studio-3d-obsidian.png" alt="Kharta standalone WebGL2 3D Studio in Obsidian theme with local CSV join" /> | <img src="docs/assets/studio-3d-light.png" alt="Kharta standalone WebGL2 3D Studio in Minimal Light theme showing 75 provinces" /> |

---

## Quick Start in 60 Seconds

Prefer running from source instead of the desktop installer?

**Prerequisites:** [Node.js](https://nodejs.org/) **22+** · [Bun](https://bun.sh/) **1.4+** · *(optional)* [uv](https://docs.astral.sh/uv/) + Python **3.13** for `kharta-py`.

```bash
git clone https://github.com/swift0xdev/kharta.git
cd kharta
npm install && npm run build && npm run serve:all
```

Open **`http://127.0.0.1:4170`** — one process (`~62 MB` RAM) serves **Studio OS v1.0.1**, standalone WebGL2 3D Studio, all sub-apps, **`77` OpenAPI 3.1 endpoints**, and `/v1/docs`.

### Studio OS Keyboard Shortcuts & Views

| Shortcut | View | Highlights |
| :---: | --- | --- |
| `Ctrl/Cmd + K` | **Command Palette** | Instant jump across views, regions, identifiers, themes & API routes |
| `Ctrl/Cmd + 1` | **Home** | Omnibar, 6 national dataset KPIs, quick recipes & 8-card workspace launcher |
| `Ctrl/Cmd + 2` | **Map Studio** | 12/12 verified Morocco Albers choropleth, flow arcs, city labels & 3D launcher |
| `Ctrl/Cmd + 3` | **Intel Hub** | Omni Lookup (`IAM`/`Orange`/`Inwi`, plates `1–89`, CNIE, RIB, ICE), PII Scanner, **8 registries**, COD SLA & Moroccan holidays |
| `Ctrl/Cmd + 4` | **Mobility Lab** | Multi-modal routing (`Fastest`, `Cheapest`, `Lowest CO₂`) + P-Median K-Hub warehouse optimizer |
| `Ctrl/Cmd + 5` | **Fiscal & Solar Lab** | CGI `2024–2026` Payroll + Bulletin de Paie HTML, AE/Corporate IS, Real Estate/TPI & Rooftop Solar PV |
| `Ctrl/Cmd + 6` | **RGPH 2024 Atlas** | `12` Regions, `83` Province units, `1,503` Communes, dynamic Lorenz Gini curve & CSV export |
| `Ctrl/Cmd + 7` | **Zellige CAD** | Parametric `6/8/10/12/16`-fold rosettes across 5 heritage glaze palettes (`SVG` / `CNC DXF` / `3D OBJ` / `GLSL`) |
| `Ctrl/Cmd + 8` | **API Console** | Interactive offline tester for all `77` OpenAPI 3.1 endpoints with prefilled `POST` samples & `Copy cURL` |
| `Ctrl/Cmd + ,` | **Settings** | `Obsidian Dark` ↔ `Atelier Light` switch, shortcut guide, diagnostics & integrity metadata |

> **Standalone apps still available:** `/studio/` (WebGL2 2D/3D + CSV drag-drop + Darija Reader + COD waterfall + Facture AR/FR), `/intel-hub/`, `/mobility/`, `/fiscal-lab/`, `/explorer/`, `/zellige-lab/`, and `/v1/docs`.

### Build Desktop Installers Yourself

```bash
npm install && npm run build
cd apps/desktop && npm install
npm run dist:win   # Windows Setup.exe + Portable .exe
npm run dist:mac   # macOS .dmg + .zip (run on macOS)
```

---

## CLI, REST API, MCP & Python SDK

### CLI (`@kharta/cli`)
```bash
# Identifier & Registry Intelligence
node packages/cli/dist/cli.js lookup 0700123456           # Inwi mobile card + USSD/APN
node packages/cli/dist/cli.js plate "12345-أ-26"          # Marrakech (Ménara) plate decode
node packages/cli/dist/cli.js bank 007                    # Attijariwafa Bank + SWIFT BCMAMAMC
node packages/cli/dist/cli.js ice 003976749000084         # 15-digit Mod-97 ICE validation
node packages/cli/dist/cli.js phone "+212 6 61 23 45 67"  # ANRT phone parser

# Shipping, Calendar, Maps & Strict Border Verification
node packages/cli/dist/cli.js shipping Casa Agadir --kg 1.5 --cod 350
node packages/cli/dist/cli.js holiday 2026
node packages/cli/dist/cli.js geocode "l3ayoun"
node packages/cli/dist/cli.js poster --out morocco-rgph2024.svg
node packages/cli/dist/cli.js route casa dakhla --gpx casa-dakhla.gpx
node packages/cli/dist/cli.js convert regions --to sql --out regions.sql
node packages/cli/dist/cli.js audit packages/data/data/regions.geojson --strict --expect-regions
```

### Offline REST API (OpenAPI 3.1 — `77` Routes)
```bash
curl "http://127.0.0.1:4170/v1/health"                    # {"status":"ok","version":"1.0.1"}
curl "http://127.0.0.1:4170/v1/lookup/omni?q=0700123456"
curl "http://127.0.0.1:4170/v1/directory/banks"
curl "http://127.0.0.1:4170/v1/calendar/holidays?year=2026"
curl -X POST "http://127.0.0.1:4170/v1/pii/redact" \
  -H "Content-Type: application/json" \
  -d '{"text":"Salam, tel 0661234567, CIN BE123456, mail test@example.ma"}'
```

### MCP Server for AI Agents (`36` Tools)
Add Kharta to **Claude Desktop**, **Cursor**, **Windsurf**, or any stdio MCP client:

```json
{
  "mcpServers": {
    "kharta": {
      "command": "node",
      "args": ["/absolute/path/to/kharta/packages/mcp/dist/server.js"]
    }
  }
}
```

Exposes **`36` local tools**, including `kharta_payroll_ma`, `kharta_gross_from_net`, `kharta_corporate_is`, `kharta_ae_tax`, `kharta_real_estate_tax`, `kharta_compare_regimes`, `kharta_multimodal_route`, `kharta_reachable_hubs`, `kharta_optimize_hubs`, `kharta_renewable_yield`, `kharta_darija_lexicon`, `kharta_toponym_etymology`, `kharta_dedupe_addresses`, `kharta_open_data_search`, and `kharta_diff_geojson`.

### Python SDK (`kharta-py`)
```bash
cd packages/python
uv run pytest -v
uv run python -c "from kharta.directory import MOROCCAN_BANKS; from kharta.nlp import parse_address; print(len(MOROCCAN_BANKS), parse_address('imm 45 bd Mohammed V hay Maarif casa 0661234567'))"
```

---

## Architecture (`47` npm Workspaces + `kharta-py` + Desktop)

**`50,190` pure source & test lines** across **`333` files** (`41` directories in `packages/`, `9` apps in `apps/`, `18` technical guides in `docs/`):

| Layer | Workspaces & Modules |
| --- | --- |
| **Core Geometry & Data** | `@kharta/core` (`.khb` v1 codec, R-tree, ear-clipping, Merchich EPSG `26191–26195`), `@kharta/data`, `@kharta/data-intel` (RGPH 2024/2014), `@kharta/formats` (WKT/KML/GPX/SQL/TopoJSON/GeoHash/CSV), `@kharta/wasm-bridge`, `@kharta/worker-pool` |
| **Search, Routing & Simulation** | `@kharta/search`, `@kharta/routing`, `@kharta/transport-ma` (Al Boraq LGV, ONCF, ADM tolls, ferries, air, 12×12 freight matrix), `@kharta/geo-sim` (P-Median, Huff gravity, Voronoi, solar/wind, DEM/D8 hydrology, EV corridors), `@kharta/spatial`, `@kharta/sql-engine` |
| **Morocco Intelligence & Law** | `@kharta/ma-standards`, `@kharta/ma-directory`, `@kharta/ma-open-data`, `@kharta/intel-lookup`, `@kharta/tax-law-ma` (CGI 2024–2026 payroll, AE/IS, ANCFCC/TPI, PCGE Loi 9-88, Charter 03-22), `@kharta/nlp-darija`, `@kharta/darija-corpus` (`650+` lexicon, IRCAM Tifinagh, deduper), `@kharta/calendar-ma`, `@kharta/logistics`, `@kharta/morocco-finance` |
| **Design System & Rendering** | `@kharta/design-system` (`Obsidian Dark` & `Atelier Light` tokens), `@kharta/shell-core` (state/router/palette), `@kharta/renderer-svg`, `@kharta/renderer-gl` (WebGL2 2D/3D), `@kharta/engine-2d`, `@kharta/charts`, `@kharta/zellige` (`SVG`/`DXF`/`OBJ`/`GLSL`), `@kharta/rtl-pdf`, `@kharta/ui-kit` |
| **Ecosystem & Tooling** | `@kharta/react`, `@kharta/vue`, `@kharta/svelte`, `@kharta/geo-audit`, `@kharta/server` (`77` OpenAPI 3.1 endpoints + `/v1/docs`), `@kharta/proxy`, `@kharta/cli`, `@kharta/mcp` (`36` tools), `@kharta/testing-kit`, `packages/python` (`kharta-py`) |
| **Applications** | `apps/shell` (`Studio OS v1.0.1`), `apps/desktop` (Electron Win/Mac), `apps/studio` (WebGL2 3D), `apps/intel-hub`, `apps/mobility`, `apps/fiscal-lab`, `apps/explorer`, `apps/zellige-lab`, `apps/docs` |

**Deep Technical Docs (`docs/`):** [ARCHITECTURE](docs/ARCHITECTURE.md) · [API](docs/API.md) · [COOKBOOK](docs/COOKBOOK.md) · [INTEL_LOOKUP](docs/INTEL_LOOKUP.md) · [MA_STANDARDS](docs/MA_STANDARDS.md) · [MA_DIRECTORY](docs/MA_DIRECTORY.md) · [TAX_LAW_MA](docs/TAX_LAW_MA.md) · [PCGE_AND_CONTRACTS](docs/PCGE_AND_CONTRACTS.md) · [TRANSPORT_MA](docs/TRANSPORT_MA.md) · [LOGISTICS_MA](docs/LOGISTICS_MA.md) · [GEO_SIM](docs/GEO_SIM.md) · [CALENDAR_MA](docs/CALENDAR_MA.md) · [NLP_DARIJA](docs/NLP_DARIJA.md) · [DARIJA_CORPUS](docs/DARIJA_CORPUS.md) · [SQL_GUIDE](docs/SQL_GUIDE.md) · [FORMATS](docs/FORMATS.md) · [ZELLIGE_MATH](docs/ZELLIGE_MATH.md) · [MOROCCO_BUSINESS_GUIDE](docs/MOROCCO_BUSINESS_GUIDE.md).

---

## Verification & Benchmarks

Verified on **Windows (`Node 24`, `Bun 1.4.0`, `Python 3.13`)** and **GitHub Actions (`main` + `macos-latest` + `windows-latest`)**:

| Check | Result |
| --- | --- |
| `bun test` | **`195 / 195`** passing across **`40`** test files (`3,525 expect()` calls, `4.30s`) |
| `uv run pytest -v` | **`28 / 28`** passing |
| `npm run typecheck` | **`0` errors** (includes strict `tsc --noEmit` on `@kharta/shell`) |
| `cli.js audit regions.geojson --strict` | **`passed: true`** (`12/12` features, `0` errors, `0` warnings) |
| Unified `:4170` server RAM | **`62.4 MB`** Working Set |
| `regions.lod1.khb` / `communes.lod1.khb` | **`18.9 KB` (`12.2 ms`)** / **`638.4 KB` (`30.3 ms`)** |
| R-tree point-in-polygon average | **`14.8 µs`** |
| Multi-script search latency | **`p50 100.1 µs`** · **`p99 2.40 ms`** |
| SSR SVG render | **`13.3 ms`** (`55,242 bytes`) |

---

## FAQ

<details>
<summary><strong>Does Kharta include all 12 official Moroccan regions accurately?</strong></summary>
Yes. Every map, chart, SVG, hero graphic, and spatial index reads from verified <code>packages/data/data/regions.geojson</code> spanning <code>35.922°N → 20.770°N</code> (Tanger → Dakhla → Lagouira). CI runs <code>cli.js audit regions.geojson --strict</code> on every commit and release.
</details>

<details>
<summary><strong>Is any data sent to the cloud or external servers?</strong></summary>
No. Kharta executes 100% locally with zero external API calls, zero telemetry, and zero API keys. Desktop builds bind strictly to <code>127.0.0.1:0</code> (ephemeral loopback).
</details>

<details>
<summary><strong>Is Kharta CNDP Loi 09-08 compliant for scanning Moroccan text?</strong></summary>
Intel Hub and <code>POST /v1/pii/redact</code> detect and mask Moroccan phones, CNIE numbers, emails, RIB/IBANs, and optional vehicle plates 100% locally before anything is copied or forwarded.
</details>

<details>
<summary><strong>How accurate are phone carrier and ICE/RC lookups?</strong></summary>
Mobile carrier prefixes (<code>IAM</code> / <code>Orange</code> / <code>Inwi</code>) reflect original ANRT allocation blocks (MNP portability since 2007 applies). ICE/RIB/IBAN validators verify structural Mod-97 checksums only — Kharta never fabricates private citizen or company records and links directly to official portals (<code>directinfo.ma</code>, <code>tax.gov.ma</code>, <code>cnss.ma</code>).
</details>

<details>
<summary><strong>Can I use Kharta with React, Vue, Svelte, Python, or AI coding agents?</strong></summary>
Yes — drop-in packages exist for React (<code>@kharta/react</code>), Vue (<code>@kharta/vue</code>), Svelte (<code>@kharta/svelte</code>), Python (<code>packages/python</code>), OpenAPI 3.1 REST (<code>77</code> endpoints), and MCP stdio (<code>36</code> tools).
</details>

---

## Darija TL;DR (بالدارجة)

**شنو هو Kharta Studio OS v1.0.1 بالدارجة؟**
تطبيق وبرنامج مغربي متكامل كيخدم **100% بلا أنترنت وبلا API keys** على **Windows وmacOS** ولا فالبراوزر:
- خريطة المغرب كاملة 2D و3D (`12` جهة، `75` إقليم، `1,502` جماعة) كتفهم العربية والفرونسي وتيفيناغ والدارجة/عربيزي.
- كيديكودي النمر ديال تيليفون (`IAM`/`Orange`/`Inwi`)، البلاكات (`1–89`)، `CNIE`، `RIB/IBAN/ICE` وكيدير masking لـ PII على حساب قانون `CNDP 09-08`.
- حاسبة **الصالير والضرائب (`LF 2026`)**، `AE/IS`، **الطاقة الشمسية**، **طرق الطيران والقطار (`Al Boraq`) والطريق** من طنجة حتى للداخلة، ومولد **الزليج المغربي (`DXF/OBJ/GLSL`)**.

تيليشارجي `Setup.exe` ولا `.dmg` مباشرة من [**Releases v1.0.1**](https://github.com/swift0xdev/kharta/releases/tag/v1.0.1)، ولا خدمو بالسورس فدقيقة:
```bash
git clone https://github.com/swift0xdev/kharta.git && cd kharta
npm install && npm run build && npm run serve:all
```

---

## Data Provenance & Licensing

- **Source code:** [MIT License](LICENSE) — `Copyright (c) 2026 Yassine Fares (swift0xdev)`.
- **Boundaries, adjacency, postcodes & OSM neighbourhoods:** `© OpenStreetMap contributors` (`ODbL v1.0`), Poste Maroc / `data.gov.ma` (`ODbL v1.0`).
- **Socio-economic census data:** Haut-Commissariat au Plan (`HCP RGPH 2024 / 2014`) via pinned commit `4ec363333fea43e712820e20f59532bac5df0b07` of `zkousama/morocco-communes`.
- **Integrity manifests:** [`data-pipeline/manifest.json`](data-pipeline/manifest.json) · [`data-pipeline/manifest-intel.json`](data-pipeline/manifest-intel.json) · [ATTRIBUTION.md](ATTRIBUTION.md).

<div align="center">

<img src="docs/assets/divider-zellige.svg" alt="" width="100%" />

<sub>Built in Morocco 🇲🇦 by <a href="https://github.com/swift0xdev"><strong>swift0xdev</strong></a> · <a href="https://0xswift.space">0xswift.space</a> · If Kharta helped you build for Morocco, drop a ⭐ on the repo!</sub>

</div>
