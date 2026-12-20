# Kharta v0.6 — Live GhostHand Computer-Use QA Report

- **Date:** 2026-12-20
- **Browser / Environment:** Brave (`1920×1080`, `144 DPI / 150%` scaling → `1280×720` CSS viewport), Windows
- **Hosted Services Verified Live:**
  - `Kharta Studio` → `http://127.0.0.1:4173/`
  - `Zellige Lab` → `http://127.0.0.1:4175/`
  - `RGPH Explorer` → `http://127.0.0.1:4176/`
  - `Intel Hub v0.6` → `http://127.0.0.1:4177/`
  - `REST / OpenAPI Server` → `http://127.0.0.1:4321/`

---

## Executive Summary

All 5 hosted apps and the REST API launched cleanly and responded in milliseconds. Visual layout, theme synchronization (`Zellige` ↔ `Minimal Light`), Moroccan plate mockups, Zellige CAD rosettes, COD unit-economics waterfall, Darija NLP, and RGPH charts look dramatically better than v0.4.

However, live pixel-by-pixel inspection in Brave at `150%` DPI caught **18 concrete bugs & UX flaws** across Studio, Intel Hub, NLP, Zellige Lab, RGPH Explorer, REST API, and Python parity — every one of which should be fixed before public v0.7 launch.

---

## Confirmed Findings & Live Evidence

### A. Kharta Studio (`:4173`)

| ID | Severity | Area | Observation | Root Cause / Location |
| --- | --- | --- | --- | --- |
| **S1** | **Critical** | Floating controls | Bottom-right `.map-ctrl` (`+ / − / ⌖ / ↑←→↓`) **physically overlaps** the right Analytics card (`SPATIAL / RANDOM`) at `1280×720` CSS viewport. | `apps/studio/src/styles.css:177` (`.map-ctrl` fixed bottom-right colliding with `#analytics`). |
| **S2** | **High** | Map labels (2D Regions) | Large two-line dark `FR + AR` pill labels in the north (`Tanger-Tétouan`, `Rabat-Salé`, `Casablanca`, `Marrakech`) **cover the map polygons**, visually crowd each other, **drop 4 of 12 region labels** (`Fès-Meknès`, `Oriental`, `Béni Mellal-Khénifra`, `Drâa-Tafilalet`), and duplicate `Laâyoune` and `Dakhla` right next to their city dots. | `apps/studio/src/main.ts` label pill sizing + collision culling priority. |
| **S3** | **High** | Map labels (3D Provinces) | Switching to `Provinces` + `3D` hides `Casablanca`, `Rabat`, `Fès`, `Tanger`, and `Oujda` city labels (only smaller hubs remain visible). | `apps/studio/src/main.ts` city collision / projection order. |
| **S4** | **Medium** | 3D Framing & Arcs | In `3D` mode, the southern tip of **Lagouira** clips behind the bottom dock, and the northern arc curves slightly outside Tanger's peninsula into empty space. Arcs in `2D Zellige` theme are too thin/low-contrast. | `packages/renderer-gl` camera fit distance for 3D pitch + arc curvature / color alpha. |
| **S5** | **Medium** | ID Checker layout | Inside `ID Checker` modal, `.id-rows` wraps court names **mid-word** (`de C / asablanca`), `CITY (ARABIC)` RTL text floats awkwardly next to `REGION`, and El Jadida's TPI appears on a `Casablanca (Anfa)` CNIE lookup. | `apps/studio/src/styles.css:278` (`.id-rows`) + `packages/intel-lookup/src/decoders.ts` (`relatedTribunals` filters by region instead of city first). |
| **S6** | **Medium** | ID Checker density | `Mixed Sample` renders tall stacked cards so only **1 card** fits in the modal viewport without scrolling ~10 wheel ticks. | `apps/studio/src/styles.css` modal card layout. |
| **S7** | **Medium** | COD Waterfall theme & crop | Inside `Light` mode Workbench, `COD Unit Economics Waterfall (MAD)` renders a **hardcoded dark card**, and its **bottom X-axis category labels** (`Revenue`, `COGS`, `Ads`, …) clip below the modal scroll edge. | `packages/charts` theme parameter not wired from Studio theme + modal height padding. |
| **S8** | **Low** | Language selector scope | `FR + AR` label dropdown updates region pills, while city pin labels remain French-only. | `apps/studio/src/main.ts` city label formatter. |
| **S9** | **Low** | Stale UI copy | Button reads **`Inspect Locally`**, while empty-state text still tells users to click **`Check IDs`**. | `apps/studio/index.html:209`. |
| **S10** | **Low** | Footer margin | Bottom attribution text (`Drag/Arrows pan …`) sits very tight against the bottom viewport edge (`y=984`). | `apps/studio/src/styles.css` `.hud-attr`. |
| **S11** | **Low** | Facture ICE consistency | Demo `Facture (AR/FR)` displays Seller ICE grouped (`003976749 0000 84`) and Buyer ICE ungrouped (`002458193000041`). | `packages/cli` / `apps/studio/src/panels.ts` demo buyer ICE parity. |

### B. Darija NLP (`@kharta/nlp-darija`, tested via Studio Workbench)

| ID | Severity | Observation | Example |
| --- | --- | --- | --- |
| **N1** | **High** | `arabiziToArabic()` converts standalone quantity digit `2` → Arabic hamza `ء`, leaves `dh` as `ذ` instead of `درهم`, and transliterates abbreviations literally (`imm` → `يم`, `V` → `ف`). | `"2 hbat … 299 dh … imm 45 bd Mohammed V"` → `"ء هبات … 299 ذ … يم 45 بد موهامد ف"` |
| **N2** | **High** | `parseMoroccanAddress()` captured **`BUILDING: "b"`** instead of **`"45"`** on the built-in `"Example: Arabizi Order"` fixture. | Expected `"45"`, got `"b"` (false match on standalone `"b"` before `"299 dh"`). |

### C. Kharta Intel Hub v0.6 (`:4177`)

| ID | Severity | Area | Observation | Root Cause / Location |
| --- | --- | --- | --- | --- |
| **IH1** | **High** | BiDi text rendering | Mixed Latin + Arabic plates render **visually reversed** (`12345-26-أ` and `12345 \| 26 \| أ`) inside the search placeholder, textarea, card subtitle, and `Formatted Plate` field (while the white visual plate mockup renders cleanly!). | Wrap segments with `<bdi>` / `dir="auto"` / `unicode-bidi: isolate` in `apps/intel-hub/src/renderers.ts` & `apps/studio/src/main.ts`. |
| **IH2** | **Medium** | Above-the-fold layout | Initial `Omni Search` screen spends ~500px on hero + 2 rows of 21 chips, pushing the live `Maroc Telecom (IAM)` result card **below the fold** on `1280×720` viewports. | `apps/intel-hub/src/styles.css` padding + horizontal scrollable chip strip. |
| **IH3** | **Medium** | Text Scanner postcode | `"Salam 3afak confirmer commande Marrakech 40000."` missed `40000` in `scanTextIntelligence()` because `postcodeCtx` regex lacks `commande` / city adjacency rules. | `packages/intel-lookup/src/omni.ts`. |
| **IH4** | **Medium** | Missing drag-drop | Copy reads `"or drop a plain text list"` on `Batch Lookup`, with **no `dragover`/`drop` listener wired**. | `apps/intel-hub/index.html:118` & `apps/intel-hub/src/main.ts`. |
| **IH5** | **Low** | Literal Markdown backticks | HTML displays `` (`L×W×H / 5000`) `` with raw backticks instead of `<code>`. | `apps/intel-hub/index.html:173`. |
| **IH6** | **Low** | Tifinagh glyph styling | `ⵎⵕⵕⴰⴽⵛ` renders using generic system fallback slightly tight/blocky compared to Arabic/Latin. | Add `Noto Sans Tifinagh` / `Ebrima` fallback font-family stack. |
| **IH7** | **Low** | Registry table UX | `Registry Browser` rows are read-only (clicking a bank/airport/plate doesn't open its full card in `Omni Search`), and columns aren't sortable. | `apps/intel-hub/src/main.ts`. |

### D. Zellige Lab (`:4175`), RGPH Explorer (`:4176`), REST API (`:4321`) & Python Parity

| ID | Severity | Area | Observation | Root Cause / Location |
| --- | --- | --- | --- | --- |
| **API1** | **Medium** | Version drift | `GET /v1/health` returns `"version": "0.4.0"`, whereas `GET /v1/openapi.json` returns `"0.6.0"`. | `packages/server/src/index.ts:225`. |
| **PY1** | **Medium** | Bank data drift | `Al Barid Bank` (`050`, `350`) HQ is `Rabat` in TS `banks.ts` (correct) vs `Casablanca` in Python `directory.py`. | `packages/python/src/kharta/directory.py:128,140`. |
| **EX1** | **Low** | Communes pagination | `Communes (1,503)` caps display at `"200 rows shown (top 200)"` with no pagination or "Load more" button. | `apps/explorer/src/main.ts`. |
| **EX2** | **Low** | Raw metric label | Bar chart header prints raw key `population2024` (`12 Regions — population2024`) instead of `"Population 2024"`. | `apps/explorer/src/main.ts`. |
| **EX3** | **Low** | Zero-dwelling commune | `Bni Boufrah` (`01.051.03.01`) displays `DWELLINGS: 0` while reporting `94` businesses / `181` jobs (inspect upstream join vs HCP null). | `packages/data-intel/data/communes.json`. |
| **NAV1** | **Low** | Cross-app navigation | `Zellige Lab` and `RGPH Explorer` headers lack navigation links back to `Studio (:4173)` and `Intel Hub (:4177)`. | `apps/zellige-lab/index.html`, `apps/explorer/index.html`. |

---

## Verified Working Highlights

- **Studio v0.6:** Full Morocco fits cleanly in `2D`, `Zellige` ↔ `Minimal Light` updates canvas + legend + sidebar bars simultaneously, `3D` tower extrusion & `Tilt` slider (`41°`) work smoothly, `ID Checker` finds CNIE + IAM + Inwi + Plate + RIB + ICE + CNDP masking offline, `Zellige Studio` Fez Cobalt 8-fold rosette renders cleanly, `Facture (AR/FR)` renders crisp BiDi invoice inside iframe.
- **Intel Hub v0.6:** All 5 tabs switch instantaneously (`<1.5ms` lookup), white **Moroccan plate mockup** (`12345 | أ | 26`) renders cleanly, **Text Scanner** flags `code-switched` + `confirm` + 4 masked PII tokens, **Batch Lookup** computes live `IAM 33.3% / Orange 33.3% / Inwi 33.3%` + `CNDP Risk: HIGH`, **Registry Browser** filters 33 banks/SWIFT cleanly, **Shipping & Calendar SLA** accurately marks Sunday `2026-12-20` closed, converts to `10 Rajab 1448`, and projects `T+2` COD payout `2026-12-22`.
- **Zellige Lab:** Switching `8-Fold Fez Cobalt` → `12-Fold Marrakech Terracotta` updates the live 3×3 tiled canvas immediately.
- **RGPH Explorer:** KPI cards (`36,828,330`, `1,130,021`, `3,585,475`, `8,336,782`), bar chart, radar comparison, business donut (`1.13M`), Lorenz curve (`Gini = 0.396`), and sortable table all render accurately.
- **REST API (`:4321`):** `/v1/openapi.json` returns `0.6.0`, `/v1/lookup/omni?q=0700123456` returns `phone` / `97%` in `2.09ms`.
