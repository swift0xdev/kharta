# Kharta v0.6 — REST API & MCP Reference

## `@kharta/server` HTTP Endpoints (default `http://127.0.0.1:4321`)

- `GET /v1/health` — Readiness & version probe
- `GET /v1/openapi.json` — OpenAPI 3.1.0 schema (`0.6.0`)
- `GET /v1/layers/{national|regions|provinces|communes|arrondissements}/{0..3}.khb` — CRC32 `.khb` binary tiles (`ETag`/`304`)
- `GET /v1/geocode?q=&limit=` — Multi-script offline search
- `GET /v1/neighbourhoods?q=&limit=` — Search `10,471` Moroccan neighbourhoods
- `GET /v1/lookup?lon=&lat=` — R-tree point-in-polygon region/province/commune lookup
- `GET|POST /v1/lookup/omni` — Unified Moroccan Omni-Search (IAM/Orange/Inwi phones, short codes, RIB/IBAN+SWIFT, ICE, CNIE, plates 1–89, postal districts, GPS coords, airports, ports, rail, universities, free zones, legal forms, e-services, heritage, FX, HS)
- `POST /v1/lookup/scan` — Extract intelligence cards + CNDP Loi 09-08 redacted text + Darija COD intent from messages/invoices
- `GET /v1/directory/banks` — 33 Bank Al-Maghrib institution codes & SWIFT/BIC
- `GET /v1/directory/telecom?number=` — Detailed ANRT `+212` IAM / Orange / Inwi operator & landline resolution
- `GET /v1/directory/plates?plate=` — Vehicle registration prefecture codes `1–89` or decode
- `GET /v1/directory/cin?prefix=` — DGSN CNIE issuing prefix series lookup
- `GET /v1/directory/airports` · `GET /v1/directory/ports` · `GET /v1/directory/stations` — ONDA airports, maritime ports (UN/LOCODE), ONCF & Al Boraq rail stations
- `GET /v1/directory/tribunals` · `GET /v1/directory/zones` · `GET /v1/directory/entities` · `GET /v1/directory/ussd` — RC courts, industrial free zones, regulators/universities, IAM/Orange/Inwi USSD
- `GET /v1/directory/search?q=&limit=` — Unified offline search across all Moroccan public registries
- `POST /v1/logistics/quote` — Moroccan shipping Zones 1–4, volumetric/billable weight & COD rate templates
- `POST /v1/logistics/optimize` — Multi-stop Nearest-Neighbor + 2-opt TSP route optimizer
- `GET /v1/calendar/holidays?year=` — Fixed national (incl. Yennayer 14 Jan) & estimated lunar Moroccan public holidays
- `GET /v1/calendar/hijri?date=YYYY-MM-DD` — Gregorian to tabular Hijri converter
- `GET /v1/calendar/business-days?from=&to=&saturday=0|1` — Moroccan business-day SLA counter
- `GET /v1/route?from=&to=&optimize=distance|time` — Corridor route estimate
- `GET /v1/stats/{metric}` — Gini, HHI, Moran's I, Geary's C, Gi* hotspots & ranking
- `GET /v1/intel/regions` · `GET /v1/intel/provinces` — Verified RGPH 2024/2014 datasets
- `GET /v1/standards/{rib|iban|ice|cin|phone}?value=` — Moroccan identifier validator
- `POST /v1/pii/redact` — Reversible CNDP Loi 09-08 tokenizer (`{"text": "..."}`)
- `POST /v1/sql` — Read-only SQL engine over verified Morocco tables
- `POST /v1/nlp/{translit|address|intent|detect-lang}` — Darija/Arabizi/Arabic/French/Tifinagh NLP
- `POST /v1/finance/{tva|cod}` — Integer-centime TVA & COD unit-economics simulator
- `GET /v1/render/{regions|provinces}.svg?theme=&lang=&labels=1` — SSR SVG map
- `GET /v1/zellige.{svg|dxf|obj|glsl}?fold=6|8|10|12|16&palette=` — Mathematical Zellige generator

## `@kharta/proxy` CNDP Loi 09-08 Reverse-Proxy

- Intercepts OpenAI-compatible JSON requests, tokenizes Moroccan PII (`RIB`, `IBAN`, `ICE`, `CIN`, `+212`, `email`) into stable `<MA_KIND_N>` placeholders, forwards sanitized payloads upstream, and re-hydrates both non-streaming JSON and split-chunk SSE streams via `StreamRehydrator`.
- `GET /__kharta/audit` returns `{ chainValid, records }` from the SHA-256 hash-chained audit log (zero raw PII ever stored).

## `@kharta/mcp` Tools (`21`)

- Core & Geospatial (`11`): `kharta_geocode`, `kharta_normalize_batch`, `kharta_point_lookup`, `kharta_route`, `kharta_audit_geojson`, `kharta_render_svg`, `kharta_spatial_stats`, `kharta_census_profile`, `kharta_validate_ma_id`, `kharta_scrub_pii`, `kharta_convert_layer`
- SQL, NLP & Finance (`5`): `kharta_sql`, `kharta_parse_address`, `kharta_darija_intent`, `kharta_transliterate`, `kharta_cod_sim`
- Intel Lookup, Directory, Logistics & Calendar (`5`): `kharta_omni_lookup`, `kharta_scan_text_intel`, `kharta_decode_plate`, `kharta_shipping_quote`, `kharta_ma_holidays`
