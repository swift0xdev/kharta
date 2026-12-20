import { describe, expect, test } from "bun:test";
import { vincentyInverse, type LngLat } from "@kharta/core";
import { loadAdjacency, loadRegions } from "@kharta/data";
import {
  aggregateHexbins,
  aggregateSquareGrid,
  batchPointsInLayer,
  bboxToPolygon,
  boundingCircle,
  circleBuffer,
  clipPolygonToBBox,
  compassLabel,
  computeKdeGrid,
  convexHull,
  dbscanGeo,
  destinationKm,
  expandBBoxKm,
  gearysC,
  getisOrdGiStar,
  giniCoefficient,
  hhiIndex,
  kmeansGeo,
  kNearestFeatures,
  locationQuotient,
  midpoint,
  moransI,
  pearsonCorrelation,
  pointToSegmentDistanceKm,
  polylineLengthKm,
  silhouetteScore,
  spatialDiameterKm,
  spearmanCorrelation,
  standardDistanceKm,
  vincentyDirect,
  weightedCentroid,
} from "@kharta/spatial";

const CASA: LngLat = [-7.5898, 33.5731];
const RABAT: LngLat = [-6.8498, 34.0209];
const TANGER: LngLat = [-5.8327, 35.7595];
const MARRAKECH: LngLat = [-7.9811, 31.6295];
const AGADIR: LngLat = [-9.5981, 30.4278];
const LAAYOUNE: LngLat = [-13.2033, 27.1536];
const DAKHLA: LngLat = [-15.9399, 23.7152];
const OUJDA: LngLat = [-1.9086, 34.6814];
const CITIES = [CASA, RABAT, TANGER, MARRAKECH, AGADIR, LAAYOUNE, DAKHLA, OUJDA];

describe("@kharta/spatial — geodesy, hulls, buffers & clipping", () => {
  test("Vincenty direct inverts Vincenty inverse within 1 meter", () => {
    const inv = vincentyInverse(CASA, DAKHLA);
    const dir = vincentyDirect(CASA, inv.initialBearingDeg, inv.distanceMeters);
    expect(Math.abs(dir.destination[0] - DAKHLA[0])).toBeLessThan(1e-5);
    expect(Math.abs(dir.destination[1] - DAKHLA[1])).toBeLessThan(1e-5);
    expect(compassLabel(0)).toBe("N");
    expect(compassLabel(90)).toBe("E");
    expect(compassLabel(225)).toBe("SW");
    expect(midpoint(CASA, RABAT)[1]).toBeGreaterThan(33.7);
    expect(polylineLengthKm([CASA, RABAT, TANGER])).toBeGreaterThan(250);
    expect(pointToSegmentDistanceKm(CASA, RABAT, MARRAKECH)).toBeLessThan(120);
  });

  test("convexHull, diameter, boundingCircle, and weighted stats", () => {
    const hull = convexHull(CITIES);
    expect(hull.length).toBeGreaterThanOrEqual(5);
    expect(hull[0]).toEqual(hull[hull.length - 1]);
    const diam = spatialDiameterKm(CITIES);
    expect(diam.distanceKm).toBeGreaterThan(1500);
    const bc = boundingCircle(CITIES);
    expect(bc.radiusKm).toBeGreaterThan(750);
    expect(standardDistanceKm(CITIES)).toBeGreaterThan(200);
    const wc = weightedCentroid([
      { coord: CASA, weight: 100 },
      { coord: DAKHLA, weight: 1 },
    ]);
    expect(Math.abs(wc[1] - CASA[1])).toBeLessThan(0.2);
  });

  test("circleBuffer, expandBBoxKm, and Sutherland-Hodgman clip", () => {
    const buf = circleBuffer(CASA, 50, 32);
    expect(buf[0]!.length).toBe(33);
    const east = destinationKm(CASA, 90, 50);
    expect(east[0]).toBeGreaterThan(CASA[0]);
    const big = expandBBoxKm([-8, 33, -7, 34], 25);
    expect(big[0]).toBeLessThan(-8);
    expect(big[3]).toBeGreaterThan(34);
    const clipped = clipPolygonToBBox(bboxToPolygon([0, 0, 10, 10]), [2, 2, 8, 8]);
    expect(clipped).not.toBeNull();
    expect(clipped![0]!.length).toBe(5);
  });
});

describe("@kharta/spatial — grids, clustering & autocorrelation", () => {
  test("hexbins, square grid, and KDE aggregate points cleanly", () => {
    const pts = CITIES.map((coord, i) => ({ coord, weight: i + 1 }));
    const hex = aggregateHexbins(pts, 60);
    expect(hex.reduce((s, h) => s + h.count, 0)).toBe(CITIES.length);
    const grid = aggregateSquareGrid(pts, [-17, 21, -1, 36], 8, 8);
    expect(grid.reduce((s, g) => s + g.count, 0)).toBe(CITIES.length);
    const kde = computeKdeGrid(pts, [-17, 21, -1, 36], 20, 20, 120);
    expect(kde.values.length).toBe(400);
    expect(kde.maxDensity).toBeGreaterThan(0);
  });

  test("K-means++ is deterministic and DBSCAN finds clusters + noise", () => {
    const pts: LngLat[] = [
      [-7.59, 33.57], [-7.55, 33.55], [-7.62, 33.59], [-7.50, 33.52],
      [-15.94, 23.71], [-15.92, 23.73], [-15.96, 23.69], [-15.90, 23.70],
      [-1.91, 34.68],
    ];
    const km1 = kmeansGeo(pts, 2, { seed: 42 });
    const km2 = kmeansGeo(pts, 2, { seed: 42 });
    expect(km1.assignments).toEqual(km2.assignments);
    expect(silhouetteScore(pts.slice(0, 8), km1.assignments.slice(0, 8))).toBeGreaterThan(0.7);

    const db = dbscanGeo(pts, 25, 3);
    expect(db.clusterCount).toBe(2);
    expect(db.noiseCount).toBe(1);
  });

  test("Moran's I, Geary's C, Gi*, Gini, HHI, correlation & LQ work on real Morocco regions", async () => {
    const [reg, adj] = await Promise.all([loadRegions(1), loadAdjacency()]);
    const popMap: Record<string, number> = {};
    for (const f of reg.features) popMap[f.meta.code] = f.meta.population2024 ?? 0;

    const m = moransI(popMap, adj.regions);
    expect(Number.isFinite(m.moranI)).toBe(true);
    expect(Number.isFinite(gearysC(popMap, adj.regions))).toBe(true);
    const gi = getisOrdGiStar(popMap, adj.regions);
    expect(gi.length).toBe(12);

    expect(giniCoefficient([10, 10, 10, 10])).toBe(0);
    expect(giniCoefficient([0, 0, 0, 100])).toBe(0.75);
    expect(hhiIndex([50, 50])).toBe(5000);
    expect(pearsonCorrelation([1, 2, 3, 4], [2, 4, 6, 8])).toBe(1);
    expect(spearmanCorrelation([1, 2, 3, 4], [10, 20, 40, 80])).toBe(1);
    expect(locationQuotient(20, 100, 10, 100)).toBe(2);

    const kn = kNearestFeatures(CASA, reg.features, 3);
    expect(kn.length).toBe(3);
    const hits = batchPointsInLayer([CASA, LAAYOUNE, DAKHLA], reg);
    expect(hits.map((h) => h?.meta.code)).toEqual(["06", "11", "12"]);
  });
});
