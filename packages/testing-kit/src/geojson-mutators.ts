/** Deterministic GeoJSON mutation helpers to verify @kharta/geo-audit rules MA001-MA006. */

export interface SimpleGeoJsonFeature {
  type: "Feature";
  properties: Record<string, unknown>;
  geometry: {
    type: "Polygon" | "MultiPolygon";
    coordinates: number[][][] | number[][][][];
  };
}

export interface SimpleGeoJsonCollection {
  type: "FeatureCollection";
  features: SimpleGeoJsonFeature[];
}

function deepClone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

/** Drop southernmost features (simulate truncated Moroccan map missing southern provinces). */
export function mutateTruncateSouth(fc: SimpleGeoJsonCollection, minLat = 27.66): SimpleGeoJsonCollection {
  const out = deepClone(fc);
  out.features = out.features.filter((f) => {
    const firstRing =
      f.geometry.type === "Polygon"
        ? (f.geometry.coordinates as number[][][])[0]
        : (f.geometry.coordinates as number[][][][])[0]?.[0];
    if (!firstRing || firstRing.length === 0) return true;
    const avgLat = firstRing.reduce((s, p) => s + (p[1] ?? 0), 0) / firstRing.length;
    return avgLat >= minLat;
  });
  return out;
}

/** Duplicate features so count reaches 16 (simulate outdated pre-2015 16-region dataset). */
export function mutateTo16Regions(fc: SimpleGeoJsonCollection): SimpleGeoJsonCollection {
  const out = deepClone(fc);
  let i = 0;
  while (out.features.length < 16 && fc.features.length > 0) {
    const clone = deepClone(fc.features[i % fc.features.length]!);
    clone.properties["code"] = `OLD-${i + 1}`;
    out.features.push(clone);
    i++;
  }
  return out;
}

/** Reverse outer ring winding order (RFC 7946 violation: CW outer rings). */
export function mutateFlipWinding(fc: SimpleGeoJsonCollection): SimpleGeoJsonCollection {
  const out = deepClone(fc);
  for (const f of out.features) {
    if (f.geometry.type === "Polygon") {
      const rings = f.geometry.coordinates as number[][][];
      if (rings[0]) rings[0].reverse();
    } else {
      for (const poly of f.geometry.coordinates as number[][][][]) {
        if (poly[0]) poly[0].reverse();
      }
    }
  }
  return out;
}

/** Drop the closing vertex of every outer ring so rings become unclosed. */
export function mutateUncloseRings(fc: SimpleGeoJsonCollection): SimpleGeoJsonCollection {
  const out = deepClone(fc);
  for (const f of out.features) {
    if (f.geometry.type === "Polygon") {
      const rings = f.geometry.coordinates as number[][][];
      if (rings[0] && rings[0].length > 3) rings[0].pop();
    } else {
      for (const poly of f.geometry.coordinates as number[][][][]) {
        if (poly[0] && poly[0].length > 3) poly[0].pop();
      }
    }
  }
  return out;
}

/** Multiply lon/lat coordinates into pseudo-meter range to simulate un-reprojected CRS input. */
export function mutateProjectToMeters(fc: SimpleGeoJsonCollection): SimpleGeoJsonCollection {
  const out = deepClone(fc);
  const scaleRing = (r: number[][]) => r.map((p) => [(p[0] ?? 0) * 111320, (p[1] ?? 0) * 110574]);
  for (const f of out.features) {
    if (f.geometry.type === "Polygon") {
      f.geometry.coordinates = (f.geometry.coordinates as number[][][]).map(scaleRing);
    } else {
      f.geometry.coordinates = (f.geometry.coordinates as number[][][][]).map((poly) =>
        poly.map(scaleRing)
      );
    }
  }
  return out;
}

/** Build a minimal synthetic bowtie self-intersecting GeoJSON FeatureCollection. */
export function createBowtieGeoJson(): SimpleGeoJsonCollection {
  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: { code: "01", fr: "Bowtie" },
        geometry: {
          type: "Polygon",
          coordinates: [
            [
              [-7.0, 33.0],
              [-6.0, 34.0],
              [-6.0, 33.0],
              [-7.0, 34.0],
              [-7.0, 33.0],
            ],
          ],
        },
      },
    ],
  };
}
