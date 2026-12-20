# Data Provenance & Attribution

`Kharta` separates its **MIT-licensed source code** from **third-party open geographic data** compiled into `@kharta/data`.

## Primary Upstream Bundle (Pinned Commit)

- **Repository:** `https://github.com/zkousama/morocco-communes`
- **Pinned Commit SHA:** `4ec363333fea43e712820e20f59532bac5df0b07` (`2026-10-29T14:09:51Z`)
- **Upstream Code/Data Packaging License:** MIT License (`Copyright (c) 2026 Ousama Ajebbar`)

### Component Licenses

1. **Administrative Attributes (HCP RGPH 2024)**
   - Files: `regions.json`, `provinces.json`, `communes.json`, `cercles.json`, `arrondissements.json`
   - Source: Haut-Commissariat au Plan (HCP), Kingdom of Morocco — 2024 General Population and Housing Census (`RGPH 2024`), 12 official regions, 75 provinces/prefectures, 1,503 communes.
   - Note: Five OSM-derived fields on attribute records (`centroid`, `bbox`, `osm`, `areaKm2`, `density`) are governed by ODbL v1.0 below.

2. **Commune & Arrondissement Boundaries + Adjacency (ODbL v1.0)**
   - Files: `01.topojson` .. `12.topojson`, `arrondissements.topojson`, `adjacency.json`
   - Source: `© OpenStreetMap contributors` (`admin_level=8` and `admin_level=10`, matched on `ref:MA:HCP`).
   - License: **Open Database License (ODbL) v1.0** — `https://opendatacommons.org/licenses/odbl/1-0/`
   - Share-Alike Notice: Any redistributed modified geometry derived from these boundaries (including dissolved regions/provinces and compiled `.khb` binary tiles in `@kharta/data`) remains licensed under **ODbL v1.0**.
   - Known Upstream Coverage Notes: `1,502 / 1,503` communes carry closed OSM boundaries (`Sidi Mohamed Benmansour`, code `04.281.05.11`, lacks a closed outer ring in upstream OSM and is explicitly tracked rather than fabricated; an unmapped ~88 km² stretch in Azrou cercle is likewise documented).

3. **Postal Codes (ODbL v1.0)**
   - File: `postcodes.json`
   - Source: Poste Maroc / `data.gov.ma` (2018 localities & quarters postal code releases, ODbL).

4. **Projection Parameters (Merchich Lambert Conformal Conic)**
   - `EPSG:26191` — Merchich / Nord Maroc (Zone I)
   - `EPSG:26192` — Merchich / Sud Maroc (Zone II)
   - `EPSG:26194` — Merchich / Sahara Nord (Zone III, supersedes deprecated `EPSG:26193`)
   - `EPSG:26195` — Merchich / Sahara Sud (Zone IV)
   - Datum: `Merchich` (`EPSG:4261`), Ellipsoid `Clarke 1880 (IGN)` (`a = 6378249.2`, `1/f = 293.466021`), `TOWGS84 = [31, 146, 47, 0, 0, 0, 0]`.

5. **Verification Checksums**
   - Exact SHA-256 digests and byte lengths for every fetched raw asset are recorded in `data-pipeline/manifest.json` by `node data-pipeline/fetch.mjs`.
