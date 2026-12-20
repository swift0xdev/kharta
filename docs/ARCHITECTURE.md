# Kharta v0.2 — Architecture

`Kharta` (`خريطة`) is an offline-first, modular TypeScript + Python geospatial engine built specifically for Morocco's full official administrative division (`12` regions, `75` provinces/prefectures, `1,502` mapped communes, `41` arrondissements, `1,445` Poste Maroc postcodes, `10,471` neighbourhoods, RGPH 2024/2014 census & economy profiles).

## Layer Stack

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Apps & Surfaces: Studio v0.2 (WebGL2) · CLI · MCP (11 tools) · Python   │
├─────────────────────────────────────────────────────────────────────────┤
│ Bindings & QA: @kharta/react · @kharta/vue · @kharta/svelte · geo-audit │
├─────────────────────────────────────────────────────────────────────────┤
│ Renderers: @kharta/renderer-svg (6 themes + Zellige/Bivariate/Poster)   │
│            @kharta/renderer-gl (WebGL2 2D/3D, picking, arcs, turntable) │
├─────────────────────────────────────────────────────────────────────────┤
│ Engines: @kharta/search · @kharta/routing · @kharta/spatial             │
│          @kharta/formats · @kharta/ma-standards                         │
├─────────────────────────────────────────────────────────────────────────┤
│ Verified Data: @kharta/data (.khb LOD0..3) · @kharta/data-intel (RGPH)  │
├─────────────────────────────────────────────────────────────────────────┤
│ Foundation: @kharta/core (WGS84/Merchich LCC, R-tree, ear-clip, .khb)   │
└─────────────────────────────────────────────────────────────────────────┘
```

## Binary Format (`.khb` v1)

Little-endian, CRC32-verified binary tile format eliminating `JSON.parse` overhead for polygon geometry:

| Offset | Field | Type | Notes |
|---|---|---|---|
| `0..3` | `magic` | `char[4]` | `"KHB1"` (`0x3142484b`) |
| `4` | `level` | `u8` | `0=national`, `1=region`, `2=province`, `3=commune`, `4=arrondissement` |
| `5` | `lod` | `u8` | `0..3` |
| `6..7` | `version` | `u16` | `1` |
| `8..11` | `featureCount` | `u32` | Number of features |
| `12..15` | `polygonCount` | `u32` | Total polygons across features |
| `16..19` | `ringCount` | `u32` | Total linear rings |
| `20..23` | `vertexCount` | `u32` | Total coordinate vertices |
| `24..27` | `scale` | `u32` | Quantization multiplier (`100_000` ≈ 1.1 m) |
| `28..35` | `originLonQ / originLatQ` | `i32 × 2` | Quantized base origin |
| `36..39` | `metaLen` | `u32` | UTF-8 metadata byte length |
| `40..43` | `bodyCrc32` | `u32` | CRC32 over bytes `[48..totalBytes)` |
| `44..47` | `totalBytes` | `u32` | Total file length |

Body stores 4-byte-aligned offset tables (`u32[]`), `Float32` feature bboxes, UTF-8 metadata JSON, and zigzag-LEB128 delta-encoded vertex coordinates.

## Projections

| ID | Description | Ellipsoid / Datum |
|---|---|---|
| `albers-morocco` | Default equal-area conic (`23.5°N`, `33.5°N`, center `28.5°N, -8.5°W`) | WGS84 |
| `mercator` | Web Mercator (`EPSG:3857`) | WGS84 |
| `equirectangular` | Cos-latitude scaled (`28.5°N`) | WGS84 |
| `epsg:26191` | Merchich / Nord Maroc (Zone I, `lat0=33.3°`, `k0=0.999625769`) | Clarke 1880 (IGN) + `TOWGS84=[31,146,47]` |
| `epsg:26192` | Merchich / Sud Maroc (Zone II, `lat0=29.7°`, `k0=0.999615596`) | Clarke 1880 (IGN) + `TOWGS84=[31,146,47]` |
| `epsg:26194` | Merchich / Sahara Nord (Zone III, supersedes `26193`, `lat0=26.1°`, `k0=0.9996`) | Clarke 1880 (IGN) + `TOWGS84=[31,146,47]` |
| `epsg:26195` | Merchich / Sahara Sud (Zone IV, `lat0=22.5°`, `k0=0.999616437`) | Clarke 1880 (IGN) + `TOWGS84=[31,146,47]` |
