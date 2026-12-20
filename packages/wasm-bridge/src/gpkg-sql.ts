/**
 * SQLite / SpatiaLite / PostGIS DDL Schema & Safe Bulk INSERT Exporter for Kharta Layers.
 */

function sqlStr(raw: string): string {
  return `'${raw.replaceAll("'", "''")}'`;
}

export function generatePostGisSchemaSql(schemaName = "kharta"): string {
  const s = schemaName.replace(/[^a-zA-Z0-9_]/g, "") || "kharta";
  return `-- Kharta v0.8.0 PostGIS Schema (WGS84 / EPSG:4326)
CREATE SCHEMA IF NOT EXISTS ${s};

CREATE TABLE IF NOT EXISTS ${s}.regions (
  code CHAR(2) PRIMARY KEY,
  name_fr TEXT NOT NULL,
  name_ar TEXT,
  name_tifinagh TEXT,
  population_2024 BIGINT,
  area_km2 DOUBLE PRECISION,
  geom geometry(MultiPolygon, 4326)
);

CREATE TABLE IF NOT EXISTS ${s}.provinces (
  code VARCHAR(8) PRIMARY KEY,
  region_code CHAR(2) NOT NULL REFERENCES ${s}.regions(code),
  type VARCHAR(16) NOT NULL CHECK (type IN ('prefecture', 'province')),
  name_fr TEXT NOT NULL,
  name_ar TEXT,
  chef_lieu TEXT,
  plate_codes TEXT[],
  cnie_prefix VARCHAR(4),
  postcode_prefix VARCHAR(4),
  population_2024 BIGINT,
  centroid geometry(Point, 4326),
  geom geometry(MultiPolygon, 4326)
);

CREATE INDEX IF NOT EXISTS idx_provinces_region ON ${s}.provinces(region_code);
CREATE INDEX IF NOT EXISTS idx_provinces_geom ON ${s}.provinces USING GIST(geom);

CREATE TABLE IF NOT EXISTS ${s}.transport_hubs (
  id VARCHAR(48) PRIMARY KEY,
  name TEXT NOT NULL,
  name_ar TEXT,
  region_code VARCHAR(4),
  airport_iata VARCHAR(4),
  port_code VARCHAR(8),
  has_rail BOOLEAN DEFAULT FALSE,
  has_lgv BOOLEAN DEFAULT FALSE,
  geom geometry(Point, 4326)
);
CREATE INDEX IF NOT EXISTS idx_transport_hubs_geom ON ${s}.transport_hubs USING GIST(geom);
`;
}

export function generateSqliteSchemaSql(): string {
  return `-- Kharta v0.8.0 SQLite / SpatiaLite Portable Schema
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS regions (
  code TEXT PRIMARY KEY,
  name_fr TEXT NOT NULL,
  name_ar TEXT,
  population_2024 INTEGER,
  area_km2 REAL,
  geojson TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS provinces (
  code TEXT PRIMARY KEY,
  region_code TEXT NOT NULL REFERENCES regions(code),
  type TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  name_ar TEXT,
  chef_lieu TEXT,
  population_2024 INTEGER,
  plate_codes_json TEXT,
  cnie_prefix TEXT,
  postcode_prefix TEXT,
  lon REAL,
  lat REAL
);

CREATE INDEX IF NOT EXISTS idx_prov_region ON provinces(region_code);
CREATE INDEX IF NOT EXISTS idx_prov_cnie ON provinces(cnie_prefix);
`;
}

/**
 * Export generic Morocco administrative rows as safe escaped SQL INSERT statements.
 */
export function buildProvinceInsertSql(
  rows: readonly {
    readonly code: string;
    readonly regionCode: string;
    readonly type: string;
    readonly nameFr: string;
    readonly nameAr: string;
    readonly chefLieu: string;
    readonly population2024: number;
    readonly plateCodes: readonly string[];
    readonly cniePrefix: string;
    readonly postcodePrefix: string;
    readonly lon: number;
    readonly lat: number;
  }[],
  tableName = "provinces"
): string {
  const safeTable = tableName.replace(/[^a-zA-Z0-9_.]/g, "") || "provinces";
  const lines = rows.map(
    (r) =>
      `INSERT INTO ${safeTable} (code, region_code, type, name_fr, name_ar, chef_lieu, population_2024, plate_codes_json, cnie_prefix, postcode_prefix, lon, lat) VALUES (${sqlStr(r.code)}, ${sqlStr(r.regionCode)}, ${sqlStr(r.type)}, ${sqlStr(r.nameFr)}, ${sqlStr(r.nameAr)}, ${sqlStr(r.chefLieu)}, ${Math.round(r.population2024)}, ${sqlStr(JSON.stringify(r.plateCodes))}, ${sqlStr(r.cniePrefix)}, ${sqlStr(r.postcodePrefix)}, ${r.lon}, ${r.lat});`
  );
  return `BEGIN TRANSACTION;\n${lines.join("\n")}\nCOMMIT;\n`;
}
