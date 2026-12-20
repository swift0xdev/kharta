import { describe, expect, test } from "bun:test";
import {
  MOROCCO_CLIMATE_BANDS,
  MOROCCO_DEMAND_HUBS,
  MOROCCO_SOLAR_PROFILES,
  MOROCCO_WIND_SITES,
  buildIsochroneSeries,
  clusterSpatialPoints,
  computeAccessGini,
  computeFlowAccumulation,
  computeFlowDirectionD8,
  computeGetisOrdHotspots,
  computeHuffCatchment,
  computeMonthlySolarCurve,
  computeSlopeAspect,
  computeTerrainRuggednessIndex,
  computeVoronoiGrid,
  createSyntheticAtlasGrid,
  estimateSolarPvYield,
  estimateWindFarmYield,
  extractElevationProfile,
  findCoverageGaps,
  hasLineOfSight,
  optimizeWarehouseHubs,
  sampleElevation,
} from "../packages/geo-sim/src/index.js";

describe("@kharta/geo-sim v0.8", () => {
  test("P-Median monotonically lowers weighted distance as K increases", () => {
    expect(MOROCCO_DEMAND_HUBS.length).toBe(12);
    const h1 = optimizeWarehouseHubs(1);
    const h2 = optimizeWarehouseHubs(2);
    const h4 = optimizeWarehouseHubs(4);
    expect(h2.weightedAvgDistanceKm).toBeLessThan(h1.weightedAvgDistanceKm);
    expect(h4.weightedAvgDistanceKm).toBeLessThan(h2.weightedAvgDistanceKm);
  });

  test("Huff gravity catchment sums to ~1 and Voronoi assigns every cell", () => {
    const stores = [
      { id: "casa", name: "Casa Store", lon: -7.59, lat: 33.57, attractiveness: 10 },
      { id: "rabat", name: "Rabat Store", lon: -6.85, lat: 34.02, attractiveness: 6 },
    ];
    const huff = computeHuffCatchment(
      [{ id: "d1", name: "Midpoint", regionCode: "06", lon: -7.2, lat: 33.8, weight: 1000 }],
      stores
    );
    const sum = huff[0]!.shares.reduce((a, x) => a + x.sharePct, 0);
    expect(sum).toBeCloseTo(100, 0);

    const grid = computeVoronoiGrid(stores, [-8, 33, -6.5, 34.5], 6, 6);
    expect(grid.length).toBe(36);
  });

  test("solar PV, 12-month seasonality, wind farms & climate bands", () => {
    expect(MOROCCO_SOLAR_PROFILES.length).toBe(12);
    expect(MOROCCO_CLIMATE_BANDS.length).toBe(12);
    expect(MOROCCO_WIND_SITES.length).toBeGreaterThanOrEqual(8);

    const ouarz = estimateSolarPvYield({ cityOrRegionCode: "Ouarzazate", systemKwp: 5 });
    const tanger = estimateSolarPvYield({ cityOrRegionCode: "Tanger", systemKwp: 5 });
    expect(ouarz.annualYieldKwh).toBeGreaterThan(tanger.annualYieldKwh);

    const curve = computeMonthlySolarCurve({ cityOrRegionCode: "08", systemKwp: 5 });
    expect(curve.months.length).toBe(12);
    expect(curve.annualTotalKwh).toBeGreaterThan(6000);

    const wind = estimateWindFarmYield("dakhla", 50);
    expect(wind.estimatedCapacityFactorPct).toBeGreaterThan(30);
    expect(wind.annualMwh).toBeGreaterThan(100_000);
  });

  test("DEM terrain, hydrology D8, TRI & elevation profile", () => {
    const dem = createSyntheticAtlasGrid(24, 24, 250);
    expect(sampleElevation(dem, 12, 12)).toBeGreaterThan(0);
    const sa = computeSlopeAspect(dem, 12, 12);
    expect(sa.slopeDeg).toBeGreaterThanOrEqual(0);
    expect(sa.hillshade).toBeGreaterThanOrEqual(0);
    expect(typeof hasLineOfSight(dem, { x: 2, y: 2 }, { x: 20, y: 20 })).toBe("boolean");

    const dir = computeFlowDirectionD8(dem);
    const acc = computeFlowAccumulation(dem);
    const tri = computeTerrainRuggednessIndex(dem);
    expect(dir.length).toBe(576);
    expect(acc.length).toBe(576);
    expect(tri.length).toBe(576);

    const prof = extractElevationProfile(dem, [[2, 2], [12, 12], [22, 22]], 6);
    expect(prof.points.length).toBe(13);
    expect(prof.totalDistanceKm).toBeGreaterThan(0);
  });

  test("hotspots, DBSCAN clustering, coverage gaps, isochrones & Gini", () => {
    const pts = MOROCCO_DEMAND_HUBS.map((h) => ({ id: h.id, lon: h.lon, lat: h.lat, value: h.weight }));
    const hot = computeGetisOrdHotspots(pts, 250);
    expect(hot.length).toBe(12);

    const cl = clusterSpatialPoints(pts, 180, 2);
    expect(cl.clusters.length).toBeGreaterThanOrEqual(1);

    const gaps = findCoverageGaps(
      MOROCCO_DEMAND_HUBS.map((h) => ({ id: h.id, lon: h.lon, lat: h.lat, weight: h.weight })),
      [{ id: "casa", lon: -7.59, lat: 33.57 }],
      250
    );
    expect(gaps.uncovered.some((u) => u.id === "dakhla")).toBe(true);

    const iso = buildIsochroneSeries(-6.85, 34.02, [30, 60, 120], 90);
    expect(iso.features.length).toBe(3);
    expect(iso.features[2]!.properties.radiusKm).toBeGreaterThan(iso.features[0]!.properties.radiusKm);
    expect(computeAccessGini([10, 10, 10, 10])).toBe(0);
    expect(computeAccessGini([10, 50, 200, 900])).toBeGreaterThan(0.3);
  });
});
