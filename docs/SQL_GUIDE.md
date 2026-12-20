# Kharta SQL Engine Guide (`@kharta/sql-engine`)

`@kharta/sql-engine` is a zero-dependency in-memory SQL lexer, recursive-descent parser, AST, and geospatial query executor built directly over Morocco's verified RGPH 2024 datasets.

## Available Tables

| Table | Rows | Source |
|---|---|---|
| `regions` | 12 | HCP RGPH 2024/2014 demographics, economy, housing, languages, amenities |
| `provinces` | 83 | 62 provinces + 13 prefectures + 8 Casablanca arrondissement prefectures |
| `communes` | 1,503 | Communal economy, jobs, founded2020Plus, dwellings, deficitRate |
| `neighbourhoods` | 10,471 | Urban quarters & douars linked to official `communeCode` |
| `postcodes` | 1,445 | Poste Maroc 5-digit postcode tuples |
| `crosswalk` | 207 | Official 2014→2024 administrative code crosswalk |

## Supported SQL Clauses

- `SELECT [DISTINCT] <expr> [AS alias], ...`
- `FROM <table>`
- `WHERE <predicate>` (`=`, `!=`, `<`, `<=`, `>`, `>=`, `AND`, `OR`, `NOT`, `IN (...)`, `BETWEEN ... AND ...`, `LIKE`, `ILIKE`, `IS [NOT] NULL`)
- `GROUP BY <expr>, ...` + `HAVING <predicate>`
- `ORDER BY <expr> [ASC|DESC], ...`
- `LIMIT n [OFFSET m]`

## Built-in Scalar & Geospatial Functions

- `COUNT(*)`, `COUNT(DISTINCT col)`, `SUM`, `AVG`, `MIN`, `MAX`
- `ST_DISTANCE_KM(lon1, lat1, lon2, lat2)` — Haversine great-circle distance in km
- `ST_GEOHASH(lon, lat, precision)` — Base32 GeoHash encoding
- `ARABIZI_MATCH(col, pattern)` — Fuzzy Moroccan Latin/Arabizi matching
- `LOWER`, `UPPER`, `LENGTH`, `ROUND`, `ABS`, `COALESCE`, `CONCAT`

## CLI & API Examples

```bash
kharta sql "SELECT fr, population2024, growthPct FROM regions ORDER BY growthPct DESC LIMIT 5" --format markdown
kharta sql "SELECT regionCode, COUNT(*) AS communes, SUM(businesses) AS biz FROM communes GROUP BY regionCode ORDER BY biz DESC" --format table
kharta sql "SELECT fr, ROUND(ST_DISTANCE_KM(lon, lat, -7.5898, 33.5731), 1) AS km_from_casa FROM regions ORDER BY km_from_casa ASC"
```

```ts
import { executeSql, formatSqlResult, loadMoroccoSqlDatabase } from "@kharta/sql-engine";

const db = await loadMoroccoSqlDatabase();
const res = executeSql("SELECT fr, jobs FROM communes ORDER BY jobs DESC LIMIT 10", db);
console.log(formatSqlResult(res, "markdown"));
```
