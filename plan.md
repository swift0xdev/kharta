# Kharta (`خريطة`) — Master Architecture & Phased Plan

> **Every map library gets Morocco wrong. `Kharta` gets every region, border, province, commune, script, and pixel right — offline, zero API keys, sub-millisecond.**

- **Repo target:** `swift0xdev/kharta` (workspace: `C:\Users\Hi\.gemini\antigravity\scratch\kharta`)
- **Host toolchain (verified):** `node v24.19.0`, `npm 11.17.0`, `bun 1.4.0`, `python 3.13.14`, `uv 0.12.5`, `git 2.54.0`, `gh 2.96.0` (`rustc`/`cargo` and `pnpm` not installed on this host).
- **Primary stack:** TypeScript monorepo (`npm` workspaces + `bun` test runner where appropriate) + WebGL2 / SSR SVG + Python `3.13` (`uv`) SDK & ETL pipeline. Optional Rust/WASM phase available if `rustup` is installed later.

---

## v0.7 — Live QA Bug Fixes, BiDi Polish, Studio Map UX & Power Search (Next Update Plan)

Based on the live GhostHand computer-use audit documented in [`QA_REPORT_v06.md`](QA_REPORT_v06.md).

### Phase 1 — P0 Critical Fixes (Visual Overlap, Broken NLP, Version & Data Drift)
1. **Studio Camera Controls Collision (`S1`):** Reposition `.map-ctrl` left of `#analytics` (`right: 296px`) or dock horizontally beside `#map-legend` / compact vertical rail below `#analytics` with `ResizeObserver` so controls never overlap on `1280×720` (`1920×1080 @ 150% DPI`) viewports.
2. **Studio Label Layout Overhaul (`S2`, `S3`, `S8`):** Replace oversized two-line region pills with compact halo-stroked cartographic SVG/HTML labels (`text-shadow`), prioritize top-population cities (`Casablanca`, `Rabat`, `Marrakech`, `Fès`, `Tanger`, `Agadir`, `Oujda`, `Laâyoune`, `Dakhla`), de-duplicate region vs city names, respect `FR/AR/ZGH` for city pins too, and ensure all 12 regions appear cleanly at zoom `1×`.
3. **BiDi Plate Isolation (`IH1`):** Isolate plate tokens (`<bdi dir="ltr">`) in `apps/intel-hub`, `apps/studio`, and `formatIntelHtmlReport` so `12345 | أ | 26` never displays backwards (`12345 | 26 | أ`).
4. **Darija NLP Transliteration & Address Parser Fixes (`N1`, `N2`):**
   - Preserve standalone numbers in `arabiziToArabic()` (`2` stays `2`, not `ء`).
   - Add Moroccan currency/abbreviation rules (`dh`/`dhs` → `درهم`, `imm` → `عمارة`, `bd` → `شارع`, `av` → `شارع`, `hay` → `حي`, `casa` → `الدار البيضاء`).
   - Fix `BUILDING` regex in `parseMoroccanAddress()` so standalone `b` (preposition `"b 299 dh"`) never beats explicit `imm 45`.
5. **REST `/v1/health` & Python Bank Parity (`API1`, `PY1`):** Update `/v1/health` version to `"0.6.0"` (or read shared constant), update `Al Barid Bank` HQ to `"Rabat"` and `022` name in `packages/python/src/kharta/directory.py`, and add a cross-language parity test.

### Phase 2 — P1 UX, Theme & Scanner Polish
6. **Intel Hub Above-the-Fold Redesign (`IH2`, `IH4`, `IH5`, `IH6`, `IH7`):** Collapse quick-example chips into a single horizontal scrolling strip + tighten hero padding so live result card renders **above the fold**; wire real `.txt`/`.csv` drag-drop on `Batch Lookup`; replace raw backticks in `index.html:173` with `<code>`; add `Ebrima`/`Noto Sans Tifinagh` fallback; make `Registry Browser` rows clickable (jumps to `Omni Search` card) + sortable.
7. **Text Scanner Upgrades (`IH3`):** Extend `postcodeCtx` regex for `commande <city> <5-digit>` and city-adjacent postcodes, plus add optional `"Mask vehicle plates"` toggle (CNDP-strict mode).
8. **Studio Modal & Chart Theme Sync (`S5`, `S6`, `S7`, `S9`, `S10`, `S11`):**
   - Fix `.id-rows` wrapping (`word-break: normal` + clean 2-col table matching Intel Hub) and prefer same-city RC court (`Casablanca` over `El Jadida`).
   - Make `Mixed Sample` cards compact/collapsible with count header (`6 cards extracted`).
   - Pass Studio theme (`dark`/`light`) into `@kharta/charts` waterfall + fix bottom X-axis crop.
   - Update empty-state text `Check IDs` → `Inspect Locally`, add `3D` bottom camera margin for Lagouira, boost 2D arc visibility, and sync buyer demo ICE in `Facture (AR/FR)`.
9. **Explorer & Zellige Navigation (`EX1`, `EX2`, `EX3`, `NAV1`):** Add pagination/Load-more for `1,503` communes, human-readable chart titles, investigate `Bni Boufrah` `DWELLINGS: 0` in upstream join, and add unified top-bar app-switcher pills across all 4 web apps (`Studio`, `Intel Hub`, `Zellige Lab`, `Explorer`).

### Phase 3 — High-Impact v0.7 Feature Additions
10. **Unified Single-Port Dev/Prod Launcher (`apps/shell` or `kharta serve`):** Serve all 4 apps + `/v1/*` API behind one port (`:4170`) with a shared nav bar (zero broken port links).
11. **Interactive Route & Shipping Map Inside Studio / Intel Hub:** Click a city, plate, airport, port, ONCF station, or `tsp` stop inside Intel Hub to highlight/plot it directly on the live Kharta map with distance/zone/cost overlay.
12. **Auto-Generated Cross-Language Parity & Visual Regression Tests:** Add headless Playwright/CDP screenshot assertions at `1280×720` (`150% DPI`) and `1440×900` checking zero element overlap, label counts, and TS↔Python registry parity.
13. **Git Init & CI Release Packaging:** Initialize git repo, commit clean history, verify GitHub Actions CI passes across Node + Bun + Python, and prepare v0.7 release artifacts.

---

## v0.6 — Omni-Search, Telecom Operators, Public Registries, Logistics & Calendar SLA (Completed)

- **`@kharta/ma-directory`**: 33 BAM banks/SWIFT + 43 RIB locality hints, ANRT `+212` IAM/Orange/Inwi mobile prefix blocks + 05xx 4/5-digit landline blocks + USSD/APN/ISP profiles, 16 emergency/civic short codes, vehicle plates `1–89` + special (`WW`/`CD`/`FAR`), 120+ CNIE series, 31 RC/TPI courts, 10 official gov portals, 44+ public agencies/universities/BVC leaders, 19 ONDA airports, 11 maritime ports, 19 ONCF stations, 25 industrial/free zones, 12 CRIs, 37 primary + 48 extended cities, 12 regional profiles, 100+ urban postal districts, 9 corporate legal forms, 25 tax/legal acronyms, 18 public e-services, 10 CHUs/hospitals, 16 ministries, 16 diplomatic missions, 14 UNESCO/heritage landmarks, 23 MRE/trade international dialing codes, 13 BAM currencies, 12 HS chapters, 5 compliance checklists, tax calendar, and Moroccan lookup FAQ.
- **`@kharta/intel-lookup`**: 16-kind classifier (Arabic-Indic digits, `+CC` foreign callers, auto `lon,lat` swap), rich `IntelCard` builders, mixed-text scanner w/ CNDP Loi 09-08 masking, batch operator/regional/risk analytics, format explanations, partial-prefix suggestions, ASCII/Markdown/formula-safe CSV/escaped HTML dossiers.
- **`@kharta/logistics`**: Moroccan shipping Zones 1–4, 4 benchmark rate-card templates, volumetric/billable weight, box selector, manifest CSV, 9 ADM/LGV corridors, Nearest-Neighbor + 2-opt TSP optimizer, radial-sweep K-courier load balancing, and import landed-cost calculator (`CIF + Duty + 0.25% TPI + TVA`).
- **`@kharta/calendar-ma`**: algorithmic JDN/Hijri ↔ Gregorian converter, 10 fixed national holidays (incl. Id Yennayer 14 Jan since 2024) + lunar Islamic Eids, working-day SLA engine, COD payout scheduler, and working hours note.
- **Surfaces**: `apps/intel-hub` (`:4177`), Studio v0.6 ID Checker upgrade, CLI v0.6 (10 new commands), REST API & OpenAPI `0.6.0`, MCP `0.6.0` (21 tools), Python `kharta-py` v0.6 (`directory`, `lookup`, `calendar_ma`, `logistics`).

---

## Engineering Stance on Code Size (`+200k LOC`)

World-class geospatial engines (`MapLibre`, `deck.gl`, `turf`, `d3-geo`) are judged by **geometry accuracy, query latency, bundle size, rendering smoothness, and test rigor** — never padded line count. Inflating code artificially to hit `200,000` LOC produces slow, unmaintainable filler that senior engineers reject immediately.

**`Kharta`'s real target:**
- **Zero-padding, high-signal source code** across core geometry, spatial index, search, routing, dual renderers, 3 framework bindings, CLI, MCP, geo-auditor, Python SDK, studio app, ETL pipeline, and tests.
- **High-density real data artifacts** (verified full Morocco boundaries, 12 regions, 75 provinces/prefectures, communes, cities, postal codes, bilingual AR/FR/Tifinagh/Arabizi gazetteer, road/port/airport graph) compiled into compact binary `.khb` tiles.
- Every line, byte, and dataset row must justify itself in benchmarks and tests.

---

## Monorepo Architecture

```text
kharta/
├── data-pipeline/          # Reproducible ETL: fetch -> SHA-256 verify -> repair topology -> LOD0..3 -> compile .khb
├── packages/
│   ├── core/               # @kharta/core — zero-dep geometry kernel, projections (WGS84 + EPSG:26191-26194), flat R-tree, .khb binary codec
│   ├── data/               # @kharta/data — verified Morocco GeoJSON/TopoJSON + compiled .khb LOD packs + AR/FR/Tifinagh gazetteer
│   ├── search/             # @kharta/search — sub-ms fuzzy geocoder (Arabic, French, Tifinagh, Arabizi, typos, city slang)
│   ├── routing/            # @kharta/routing — geodesics, distance matrix, verified road/hub corridor graph, shipping zones
│   ├── renderer-svg/       # @kharta/renderer-svg — SSR-safe SVG engine, choropleths, print/PDF export, themes
│   ├── renderer-gl/        # @kharta/renderer-gl — 60 FPS WebGL2 2D/3D extruded regions, flow arcs, heatmaps, GPU picking
│   ├── react/              # @kharta/react — <KhartaMap />, hooks, accessible controls
│   ├── vue/                # @kharta/vue — Vue 3 components & composables
│   ├── svelte/             # @kharta/svelte — Svelte 5 components & runes
│   ├── cli/                # @kharta/cli — geocode, inspect, validate, simplify, export, bench, audit
│   ├── geo-audit/          # @kharta/geo-audit — CI/SARIF auditor detecting truncated/invalid Morocco GeoJSONs
│   ├── mcp/                # @kharta/mcp — MCP server (stdio + HTTP) for AI agents
│   └── python/             # kharta-py (uv / Python 3.13) — batch geocoding, lookups, SVG export
├── apps/
│   ├── studio/             # Viral interactive 2D/3D explorer, CSV drag-drop mapper, Ctrl+K search, 1-click export
│   └── docs/               # API docs, benchmarks, data provenance & attribution
├── tests/                  # Topology suite, golden AR/FR/Tifinagh/Arabizi corpus, fuzz, visual snapshots, perf bench
└── .github/workflows/      # CI: typecheck, lint, test, build, geo-audit, bundle-size, bench
```

---

## Phased Execution Plan

### Phase 0 — Data Provenance, Integrity & Monorepo Bootstrap
- **Objectives:**
  - Identify, fetch, and verify authoritative open geographic datasets covering **Morocco's full national territory** (official 12 regions, 75 provinces/prefectures, communes, cities, postal codes, bilingual Arabic/French/Tifinagh names, highways/ports/airports). **Zero hand-invented coordinates.**
  - Record every source URL, license, attribution requirement, and SHA-256 checksum inside `data-pipeline/manifest.json` and `ATTRIBUTION.md`. Flag any border/administrative discrepancy explicitly before ingestion.
  - Bootstrap TypeScript `npm` workspaces, strict `tsconfig.base.json`, formatting/linting, test harness, `uv` Python environment, and GitHub Actions CI skeleton.
- **Exit Gate:** Verified source manifest on disk, clean `npm run build` + `npm test` + `uv run pytest` across skeleton packages.

### Phase 1 — Geometry Kernel, Projections & Binary Format (`@kharta/core`, `@kharta/data`)
- **Objectives:**
  - Zero-dependency computational geometry kernel:
    - WGS84 geodesics (Haversine + Vincenty inverse/direct)
    - Projections: Web Mercator, Equirectangular, Albers Equal-Area, and **Morocco Lambert Conformal Conic (`Merchich` zones `EPSG:26191`–`26194` ↔ `WGS84`)**
    - Exact point-in-polygon (winding number + bbox fast reject)
    - Static flat typed-array R-tree spatial index
    - Topology-preserving simplification (`LOD0` full → `LOD3` thumbnail) with shared-arc locking (zero gaps/slivers between adjacent regions)
    - Ring winding normalization, self-intersection detection, bbox/centroid/pole-of-inaccessibility calculation
    - Compact **`.khb` binary format** (quantized delta-encoded `Int32` arcs + indexed property table, zero JSON parse overhead)
  - Compile verified datasets into `@kharta/data` with selectable `LOD0`–`LOD3` packs.
- **Exit Gate:** Zero self-intersections/unclosed rings across all layers, lossless/bounded-error `.khb` round-trip tests, `< 1 ms` point-in-region benchmark, bundle-size report per LOD.

### Phase 2 — Multilingual Geocoder & Fuzzy Search (`@kharta/search`)
- **Objectives:**
  - Offline sub-millisecond search engine supporting:
    - **Arabic** (diacritic/hamza/ta-marbuta/alif-maksura normalization)
    - **French** (accent folding, hyphen/apostrophe normalization)
    - **Tifinagh** (`ⵜⴰⵎⴰⵣⵉⵖⵜ` exact + normalized matching)
    - **Darija / Arabizi** (`2/3/5/7/9` transliteration rules, e.g., `3in sba3`, `l3ayoun`, `marrakech` / `kesh` / `casa` / `tg` / `fes` / `rbt`)
    - Typo tolerance via prefix trie + n-gram candidate generation + weighted Damerau-Levenshtein scoring
  - Disambiguation logic using hierarchy (region → province → commune) + population/admin-level priors so duplicate commune names resolve accurately.
  - Structured batch normalizer for messy CSV/e-commerce/COD city columns.
- **Exit Gate:** Golden corpus of `>= 1,000` real multilingual/Arabizi/typo queries; measured top-1/top-3 accuracy and `< 0.5 ms` p99 latency benchmarks.

### Phase 3 — Dual Renderers: SSR SVG (`@kharta/renderer-svg`) & WebGL2 3D (`@kharta/renderer-gl`)
- **Objectives:**
  - **`@kharta/renderer-svg`:**
    - Pure SSR-safe renderer (Node/Next.js/PDFs)
    - Choropleth scales (`sequential`, `diverging`, `quantile`, `jenks` natural breaks), categorical legends, smart label placement & collision culling
    - Curated themes: `Obsidian`, `Atlas`, `Zellige`, `Sahara`, `Minimal Light`, `High-Contrast Print`
    - Deterministic SVG serialization + high-DPI PNG rasterization helper
  - **`@kharta/renderer-gl`:**
    - Hardware-accelerated **WebGL2** engine with polygon ear-clipping triangulation and vertex buffering
    - **2D ↔ 3D animated region/province extrusion** with directional + ambient shading and crisp border edges
    - **GPU offscreen color-ID picking** for instant hover/click across regions, provinces, and communes
    - **Animated 3D great-circle flow arcs** (inter-city trade, shipping, traffic, latency) + GPU heatmaps
    - Inertial pan/zoom/tilt/rotate, HiDPI resize, clean context-loss recovery, automatic fallback to SVG when WebGL2 is unavailable
- **Exit Gate:** 60 FPS frame budget verified on interactive 2D/3D scenes, zero resource leaks across mount/unmount cycles, deterministic snapshot tests per theme.

### Phase 4 — Framework Bindings & Offline Routing (`@kharta/react`, `@kharta/vue`, `@kharta/svelte`, `@kharta/routing`)
- **Objectives:**
  - Drop-in components (`<KhartaMap />`, `<KhartaChoropleth />`, `<KhartaArcs />`, `<KhartaSearch />`), typed props/events, controlled camera, keyboard navigation & ARIA semantics.
  - `@kharta/routing`: offline inter-city distance matrix, verified road/port/airport corridor graph (`A*` / `Dijkstra`), nearest-hub lookup, logistics/shipping zone bucketing (directly usable by Moroccan SaaS/e-commerce teams).
- **Exit Gate:** Working SSR + client smoke tests for React, Vue, and Svelte; routing symmetry, triangle-inequality, and corridor integrity tests.

### Phase 5 — `Kharta Studio` (Viral Interactive Launch App — `apps/studio`)
- **Objectives:**
  - Screen-recordable centerpiece engineered for a 10-second viral demo:
    - Full-bleed **2D ↔ 3D WebGL2 Morocco explorer** (`Obsidian`, `Atlas`, `Zellige`, `Sahara` live switching)
    - Instant **`Ctrl+K` command palette** answering Arabic, French, Tifinagh, Arabizi, and slang queries
    - **100% local CSV/JSON drag-and-drop mapper**: drop any messy table (`city, value`) → auto-normalize spellings → preview unmatched-row diff → render instant choropleth, 3D extrusion, or animated flow-arc map with zero server uploads
    - **1-click export:** high-res PNG/SVG, copy-paste `<KhartaMap />` React code, GeoJSON/TopoJSON, and shareable URL state
- **Exit Gate:** Zero external API keys required, Playwright end-to-end verification across desktop/mobile viewports, theme switches, CSV upload, search, and exports.

### Phase 6 — Ecosystem: CLI, Geo-Auditor, MCP & Python (`@kharta/cli`, `@kharta/geo-audit`, `@kharta/mcp`, `kharta-py`)
- **Objectives:**
  - **`@kharta/cli`:** `geocode`, `normalize`, `inspect`, `validate`, `simplify`, `export`, `audit`, `bench`.
  - **`@kharta/geo-audit` (`0xswift` signature tool):** Scans repos, GeoJSON/TopoJSON files, and PRs for **truncated, outdated, or broken Morocco maps** (missing southern provinces, wrong region count != 12, invalid winding/rings, broken projections). Emits crisp human reports + **`SARIF`** for GitHub Code Scanning + reusable GitHub Action.
  - **`@kharta/mcp`:** MCP server (`stdio` + `HTTP`) exposing `kharta_geocode`, `kharta_region_lookup`, `kharta_normalize_batch`, `kharta_distance_matrix`, `kharta_audit_geojson`, and `kharta_render_svg`.
  - **`kharta-py` (`uv` / Python `3.13`):** Pythonic API consuming the exact same verified `.khb` data artifacts, batch DataFrame/CSV normalization, distance matrix, and SVG export.
- **Exit Gate:** All CLI commands verified, MCP tool-call smoke tests green, `uv run pytest` green, `geo-audit` validated on both compliant and intentionally broken fixtures.

### Phase 7 — Hardening, Benchmarks, Docs & Release (`apps/docs`, `v1.0.0`)
- **Objectives:**
  - Property-based fuzz testing on geometry parsers, `.khb` decoder, and search normalizer (no crashes/hangs on malformed inputs).
  - Reproducible benchmark suite (`lookup latency`, `search p99`, `CSV 100k-row match throughput`, `bundle KB gzipped/brotli`, `GL draw latency`) — published with real numbers only.
  - Complete docs site, `README.md` (flagship Morluto-sharp `0xswift` style), `ATTRIBUTION.md`, `LICENSE`, `SECURITY.md`, launch demo script, and release tag workflow for `swift0xdev/kharta`.
- **Exit Gate:** All CI checks green (`typecheck`, `lint`, `test`, `build`, `geo-audit`, `bench`), zero placeholders, zero dead files.

### Optional Phase 8 — Native Rust / WASM Acceleration Core
- Deferred until `rustup`/`cargo` is installed on the host. Ports `@kharta/core` hot loops (`.khb` decoding, R-tree, fuzz search, polygon ear-clipping) to `no_std`-friendly Rust + `wasm-bindgen` for drop-in acceleration while keeping identical test vectors.

---

## Core Design Rules
1. **Verified data only.** Every border polygon, region code, postal code, and coordinate traces to a documented open source with checksum + license in `data-pipeline/manifest.json`.
2. **Offline-first & zero-telemetry.** Zero required API keys, zero runtime phone-home, 100% browser-local CSV processing.
3. **Every line earns its bytes.** Modular packages, strict types, real benchmarks, zero synthetic bloat.
4. **Ship one working phase at a time.** Each phase ends with passing automated checks and a concrete runnable artifact before moving to the next.

---

## v0.3 Platform Expansion Plan

1. **`@kharta/zellige`** — Mathematical Moroccan Zellige rosette & tiling engine (`6/8/10/12/16-fold` Hankin/radial geometry), glaze palettes, SVG / CNC DXF R12 / 3D OBJ / GLSL shader / CSS exporters.
2. **`@kharta/morocco-finance`** — Integer-centime decimal-safe Moroccan `TVA`, configurable `IR/CNSS/AMO/Auto-Entrepreneur` rule-pack engine, and COD e-commerce unit-economics/break-even simulator.
3. **`@kharta/rtl-pdf`** — Zero-dep vector PDF 1.4 generator + print-exact BiDi Arabic/French/Tifinagh HTML/CSS Moroccan `Facture / Devis` and RGPH regional atlas report builders.
4. **`@kharta/data-intel` v0.3** — Add province-level RGPH 2024 indicators + commune-level economy & housing datasets (`SHA-256` pinned from `zkousama/morocco-communes@4ec363333fea`).
5. **`@kharta/server`** — Zero-dep self-hosted REST + `.khb` tile + OpenAPI 3.1 server (`ETag`, gzip, token-bucket rate limiting, security headers, health probes).
6. **`@kharta/proxy`** — Reversible `CNDP Loi 09-08` LLM privacy reverse-proxy with split-chunk SSE stream rehydration and SHA-256 hash-chained audit logs (zero raw PII logged).
7. **Studio v0.3 + `apps/docs` + `kharta-py` v0.3** — Add Routing/Zellige/COD tabs in Studio, standalone static docs portal, Python parity modules, and full integration/streaming/property test suites.

---

## v0.4 Massive Platform Expansion (`+10k+` Real Lines Target)

1. **`@kharta/sql-engine`** — Zero-dep SQL lexer, recursive-descent parser, AST & executor over all 6 verified Morocco tables (`regions`, `provinces`, `communes`, `neighbourhoods`, `postcodes`, `crosswalk`) with `ST_DISTANCE_KM`, `ST_GEOHASH`, `ARABIZI_MATCH`, and Markdown/table/CSV/JSON formatters.
2. **`@kharta/nlp-darija`** — Offline browser-safe Moroccan Darija/Arabizi/Arabic/French/Tifinagh lexicon, transliterator, code-switching detector, structured address parser (39 HCP-verified cities), and COD intent + slot extractor.
3. **`@kharta/charts`** — Zero-dep SVG data-viz library (bars, pyramids, radar, COD waterfall, OLS scatter, Lorenz/Gini curve, donut, sparklines, multi-panel executive dashboard compositor).
4. **`@kharta/engine-2d`** — High-DPI Canvas2D map engine with inertia camera, `flyTo`, collision-culled multilingual labels, Zellige texture fills, animated flow arcs, axial hexbins, Gaussian KDE rasterizer, compass/scalebar/mini-map HUD & ruler.
5. **`@kharta/testing-kit`** — Deterministic seeded Mulberry32 PRNG, synthetic COD order & valid/invalid MA ID generators, GPS corridor tracks, GeoJSON mutators, and shrinking `forAll` property-based test runner.
6. **Apps (`studio` v0.4 Workbench, `apps/zellige-lab`, `apps/explorer`)** — Live interactive browser apps with zero external API keys.
7. **Full Surface Wiring & Docs** — CLI v0.4, REST/OpenAPI 3.1 v0.4, MCP v0.4 (16 tools), Python `kharta-py` v0.4 (`nlp`, `sql`, `charts` + CIN guard), 4 technical guides, and 8 exhaustive test suites.

---

## v0.5 Real Bug-Fix & UX Overhaul Plan (Audit-Verified)

### A. `@kharta/renderer-gl` (Map Camera, Labels, Picking & Stability)
1. Expose `projectToScreen(coord, zNorm)` & `onViewChange` frame hook so crisp HTML/SVG region & city labels stay locked at 60 FPS during pan/zoom/tilt/orbit.
2. Add `zoomTo`, `setPitch`, `setYaw`, `setZoom`, smooth clamped camera bounds, and fix `rebuildArcs()` to use `targetExtrusion` (prevents arcs floating/buried mid-transition).
3. Add pointer capture + `pointercancel` cleanup (prevents stuck dragging when cursor leaves window).
4. Add 2-finger touch pinch-zoom + single-finger drag support.
5. Add keyboard navigation (`Arrows` pan, `+`/`-` zoom, `R` fit, `T` toggle 2D/3D).
6. Pre-allocate 4-byte pick buffer instead of allocating `new Uint8Array(4)` on every mousemove.
7. Clear hover state via `onHover(null)` inside `setLayer()`.
8. Add optional `tilt` control and smoother zoom damping; guard zero-size canvas & `dblclick` cleanup on `dispose()`.
9. Support `light` & `print` high-contrast borders/lighting properly in shader/clear-color sync.
10. Guard `Math.max/min` when `vals` is empty or uniform (`valSpan === 0`).

### B. `apps/studio` (Labels, Dynamic Legend `MIFTA7`, Theme Sync, Easy Controls, XSS & UX)
11. **Live Region & City Labels Overlay**: display all 12 region names (switchable `FR` / `AR` / `ZGH` / `FR+AR`) + major cities (`Casablanca`, `Rabat`, `Marrakech`, `Tanger`, `Fès`, `Agadir`, `Meknès`, `Oujda`, `Kénitra`, `Tétouan`, `Safi`, `Béni Mellal`, `Errachidia`, `Ouarzazate`, `Guelmim`, `Laâyoune`, `Dakhla`) with crisp collision-avoiding badges, clickable to focus!
12. **Dynamic Color Legend (`MIFTA7`)**: real horizontal color ramp showing exact theme colors (`ramp[0..5]`), min / median / max formatted values, metric name, and units (`%` / count / MAD).
13. **Full Theme UI Sync**: switching `Zellige` / `Obsidian` / `Atlas` / `Sahara` / `Light` updates **ALL** CSS variables (`--bg`, `--glass`, `--text`, `--muted`, `--bar-grad`, `--accent`, `--border`), including switching to light-glass dark-text UI on `Light` theme!
14. **Intuitive On-Map Controls Cluster**: dedicated right-bottom / left-bottom map control stack (`+`, `−`, `Fit`, `2D/3D`, `Tilt Slider`, `Labels FR/AR/ZGH/Off`, `Cities On/Off`, `Clear CSV` chip).
15. Fix `ib.rib?.bankName` bug (`IbanValidationResult.rib` is `string | null` — call `validateRib(ib.rib).bankName`).
16. Escape ALL user/data strings before `innerHTML` in search results, analytics bars, ID Checker, and Workbench (`escapeHtml()`).
17. Fix `downloadBlob()` synchronous `URL.revokeObjectURL()` race condition (defer 1000ms).
18. Fix CSV drag-drop parser to use real RFC 4180 `parseCsv()` from `@kharta/formats` (handles quoted commas, semicolons, tabs, and UTF-8 BOM!).
19. Fix `Provinces` layer vs `metric-select` mismatch (disable region-only metrics and auto-switch to `Population 2024` with notice, restore on return to `Regions`).
20. Fix `btn-orbit` to sync `2D`/`3D` segment highlight automatically.
21. Fix `Ctrl+K` command palette keyboard navigation (`ArrowDown`/`ArrowUp`/`Enter`) + empty-state hint.
22. Sync `renderSvg` fallback with `labelLang`, `showLabels`, `showBorders`, and theme background.
23. Improve `ID Checker`: add clickable sample buttons (`CIN`, `RIB`, `ICE`, `+212`), keyboard `Ctrl+Enter`, and explicit `Copy` feedback; fix duplicate/missing context handling for Arabic `بطاقة وطنية`.
24. Keep all Workbench tabs (`COD Profit`, `Darija Reader`, `Zellige Studio`, `Facture`) responsive, escaped, and auto-updating (`inv-generate` auto-renders preview on open).
25. Fix `serve.mjs` path-traversal guard (`resolve` prefix check), security headers (`X-Content-Type-Options: nosniff`), and `.mjs`/`.png`/`.ico` MIME types.

### C. `apps/explorer` & `apps/zellige-lab`
26. Escape ALL table/KPI/preset `innerHTML` strings in `explorer` & `zellige-lab` (prevent XSS).
27. Add column sorting (click header ascending/descending) + numeric formatting + empty-search reset + live `Serve` path-traversal guard & security headers in `explorer/serve.mjs` & `zellige-lab/serve.mjs`.
28. Fix `explorer` CSV/JSON export to respect current sort order and sanitize formula-injection (`=`, `+`, `-`, `@` prefix? keep numeric negative intact!).
29. Fix `zellige-lab` `btn-copy-code` error fallback (when clipboard blocked on non-HTTPS) and guard SVG preview sizing.
30. Add clean back-links between Studio (`:4173`), Zellige Lab (`:4175`), and Explorer (`:4176`) + keyboard `Escape` handling.

### D. Backend, CLI, MCP, Core Packages & Python Parity
31. `@kharta/server`: fix stale `version: "0.4.0"` in health/openapi, handle ENOENT `.khb` tiles as `404` (not `500`), fix empty `?lon=&lat=` evaluating as `0`, guard `NaN` in `limit`/`radius`/`fold`, validate JSON body is plain object, cap `TokenBucketLimiter` map size (`max 5000` IPs w/ prune), add `Vary: Accept-Encoding`, support weak/multi `If-None-Match` ETags, validate `tvaRate` & finite numbers in `/v1/finance/*`.
32. `@kharta/cli`: update version banner to `v0.4`, fix `--limit`/`--format`/`--to`/`--gpx` flag-value leak into positional queries (`geocode`, `neighbourhoods`, `route`), add strict `parseFiniteNumber` helper so invalid flags fail clearly instead of producing `NaN`.
33. `@kharta/mcp`: validate finite non-empty `lon`/`lat` in `kharta_point_lookup` & `kharta_cod_sim` number helper (empty string no longer coerces to `0`), add `kharta_validate_ma_id` error messaging.
34. `@kharta/morocco-finance`: guard empty `irAnnualBrackets`, negative `quantity`/`discount`, and `NaN` inputs.
35. `@kharta/sql-engine`: reject empty SQL strings cleanly, guard `ABS`/`ROUND`/`ST_DISTANCE_KM` against empty string coercing to `0`, handle `COUNT(col)` on `null` consistently.
36. `@kharta/ma-standards`: check `CIN` validation edge cases & `redactPII` overlapping matches.
37. `@kharta/formats`: ensure `parseCsv` handles CRLF-only lines cleanly without losing rows.
38. `@kharta/charts`: guard zero/negative/NaN inputs across `renderBarChart`, `renderDonutChart`, `renderRadarChart`, `renderWaterfallChart`, `renderLorenzCurve`, and `renderSparkline`.
39. `packages/python/src/kharta`: sync `standards.py` (`validate_iban` + bank hint parity), `sql.py` safe numeric compare, `nlp.py` Arabic `أكد` word boundary matching TS fix!
40. Add regression tests in `tests/v5-fixes.test.ts` covering server edge cases, finance guards, SQL empty-string coercions, CSV RFC-4180, XSS escaping helper, and Python `أكدال` boundary!
