/** Longitude/latitude coordinate tuple in WGS84 degrees ([lon, lat]). */
export type LngLat = readonly [number, number];

/** 2D projected point tuple ([x, y]). */
export type Point2D = readonly [number, number];

/** Axis-aligned bounding box [minLon, minLat, maxLon, maxLat]. */
export type BBox = readonly [number, number, number, number];

/** Closed linear ring of coordinates (first === last). */
export type Ring = LngLat[];

/** Polygon: rings[0] is outer ring (CCW), rings[1..] are holes (CW). */
export type Polygon = Ring[];

/** MultiPolygon: array of Polygons. */
export type MultiPolygon = Polygon[];

/** Official Moroccan administrative hierarchy levels. */
export type AdminLevel =
  | "national"
  | "region"
  | "province"
  | "commune"
  | "arrondissement";

export const ADMIN_LEVEL_CODE: Record<AdminLevel, number> = {
  national: 0,
  region: 1,
  province: 2,
  commune: 3,
  arrondissement: 4,
};

export const CODE_TO_ADMIN_LEVEL: readonly AdminLevel[] = [
  "national",
  "region",
  "province",
  "commune",
  "arrondissement",
];

/** Localized entity name with optional Tifinagh (Standard Moroccan Amazigh). */
export interface LocalizedName {
  fr: string;
  ar: string;
  zgh?: string;
}

/** Compact metadata stored per feature inside a `.khb` binary layer. */
export interface KhbFeatureMeta {
  code: string;
  name: LocalizedName;
  type?: string;
  parentRegion?: string;
  parentProvince?: string;
  parentCommune?: string;
  population2024?: number;
  households2024?: number;
  areaKm2?: number;
  density?: number;
  centroid?: LngLat;
  provinceCount?: number;
  communeCount?: number;
  postcodes?: string[];
  aliases?: string[];
}

/** Decoded geometry feature with precomputed bbox and metadata. */
export interface KhbFeature {
  meta: KhbFeatureMeta;
  bbox: BBox;
  polygons: MultiPolygon;
}

/** Complete decoded `.khb` binary layer. */
export interface KhbLayer {
  level: AdminLevel;
  lod: number;
  scale: number;
  features: KhbFeature[];
}

/** Minimal GeoJSON types (zero external @types/geojson dependency). */
export interface GeoJsonPolygon {
  type: "Polygon";
  coordinates: LngLat[][];
}

export interface GeoJsonMultiPolygon {
  type: "MultiPolygon";
  coordinates: LngLat[][][];
}

export type GeoJsonGeometry = GeoJsonPolygon | GeoJsonMultiPolygon;

export interface GeoJsonFeature<P = Record<string, unknown>> {
  type: "Feature";
  id?: string | number;
  properties: P;
  bbox?: BBox;
  geometry: GeoJsonGeometry;
}

export interface GeoJsonFeatureCollection<P = Record<string, unknown>> {
  type: "FeatureCollection";
  bbox?: BBox;
  features: GeoJsonFeature<P>[];
}

/** Morocco Merchich Lambert Conformal Conic zone EPSG codes. */
export type MerchichZone = 26191 | 26192 | 26194 | 26195;

/** Supported built-in projections for 2D rendering. */
export type ProjectionId =
  | "equirectangular"
  | "mercator"
  | "albers-morocco"
  | "epsg:26191"
  | "epsg:26192"
  | "epsg:26194"
  | "epsg:26195";

export interface Projection {
  readonly id: ProjectionId;
  project(coord: LngLat): Point2D;
  unproject(point: Point2D): LngLat;
}

export interface TriangulatedMesh {
  /** Flat [x0, y0, x1, y1, ...] vertex coordinates in lon/lat or projected units. */
  vertices: Float32Array;
  /** Triangle index triplets. */
  indices: Uint32Array;
}
