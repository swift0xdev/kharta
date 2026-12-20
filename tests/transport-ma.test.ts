import { describe, expect, test } from "bun:test";
import {
  ADM_REST_AREAS,
  ADM_TOLL_SEGMENTS,
  MOROCCO_AIRPORTS_DETAIL,
  MOROCCO_FERRY_CROSSINGS,
  MOROCCO_PORTS_DETAIL,
  MOROCCO_TRANSPORT_EDGES,
  MOROCCO_TRANSPORT_NODES,
  MOROCCO_URBAN_LINES,
  ONCF_CORRIDOR_SCHEDULES,
  ONCF_MAJOR_STATIONS,
  compareMobilityOptions,
  computeReachableHubs,
  estimateJawazMonthlyBudget,
  estimateRoadTripCost,
  findMultiModalRoute,
  findRailStations,
  generateCorridorDepartures,
  listUrbanLinesByCity,
  resolveTransportNode,
  routeToGeoJson,
  routeToGpx,
  solveMultiDepotVrp,
  sumHighwayTolls,
  vrpPlanToGeoJson,
} from "../packages/transport-ma/src/index.js";

describe("@kharta/transport-ma v0.8", () => {
  test("core graph covers Tanger -> Lagouira + Mediterranean ports", () => {
    expect(MOROCCO_TRANSPORT_NODES.length).toBeGreaterThanOrEqual(35);
    expect(MOROCCO_TRANSPORT_EDGES.length).toBeGreaterThanOrEqual(50);
    expect(resolveTransportNode("tanja")?.id).toBe("tanger");
    expect(resolveTransportNode("da5la")?.id).toBe("dakhla");
    expect(resolveTransportNode("lagouira")?.id).toBe("lagouira");
  });

  test("multi-objective routing returns deterministic fastest, cheapest, lowest_co2 routes", () => {
    const cmp = compareMobilityOptions("tanger", "casa");
    expect(cmp.fastest).not.toBeNull();
    expect(cmp.greenest).not.toBeNull();
    expect(cmp.drive).not.toBeNull();
    expect(cmp.transit).not.toBeNull();
    expect(cmp.fastest!.totalDurationMin).toBeLessThanOrEqual(cmp.greenest!.totalDurationMin + 60);

    const south = findMultiModalRoute("tanger", "dakhla", { objective: "fastest" });
    expect(south).not.toBeNull();
    expect(south!.totalDistanceKm).toBeGreaterThan(1500);
  });

  test("exports valid GeoJSON LineString & GPX XML", () => {
    const route = findMultiModalRoute("rabat", "marrakech", { objective: "fastest" })!;
    const gj = routeToGeoJson(route);
    expect(gj.type).toBe("FeatureCollection");
    expect(gj.features.length).toBeGreaterThanOrEqual(1);
    expect(gj.features[0]!.geometry.type).toBe("LineString");
    const gpx = routeToGpx(route);
    expect(gpx).toContain("<gpx");
    expect(gpx).toContain("<rtept");
  });

  test("road trip cost, isochrone reachable hubs & urban transit", () => {
    const cost = estimateRoadTripCost("casa", "marrakech", { passengers: 3 })!;
    expect(cost.totalMad).toBeGreaterThan(cost.tollMad);
    expect(cost.costPerPassengerMad).toBeCloseTo(cost.totalMad / 3, 1);

    const reach = computeReachableHubs("rabat", 120);
    expect(reach.some((h) => h.node.id === "casa")).toBe(true);
    expect(MOROCCO_URBAN_LINES.length).toBeGreaterThanOrEqual(6);
    expect(listUrbanLinesByCity("casablanca").length).toBeGreaterThanOrEqual(2);
  });

  test("ONCF timetables, stations, ADM tolls & Jawaz budget", () => {
    expect(ONCF_MAJOR_STATIONS.length).toBeGreaterThanOrEqual(20);
    expect(ONCF_CORRIDOR_SCHEDULES.length).toBeGreaterThanOrEqual(8);
    expect(findRailStations("agdal").length).toBeGreaterThanOrEqual(1);
    const deps = generateCorridorDepartures("lgv-tanger-casa", "08:00", 5);
    expect(deps.length).toBe(5);

    expect(ADM_TOLL_SEGMENTS.length).toBeGreaterThanOrEqual(35);
    expect(ADM_REST_AREAS.length).toBeGreaterThanOrEqual(10);
    const a1c1 = sumHighwayTolls("A1", 1);
    const a1c3 = sumHighwayTolls("A1", 3);
    expect(a1c3.totalTollMad).toBeGreaterThan(a1c1.totalTollMad);
    expect(estimateJawazMonthlyBudget("A3", 4, 1).suggestedTopUpMad).toBeGreaterThan(0);
  });

  test("multi-depot capacitated VRP & airport/port/ferry catalogs", () => {
    const depots = [
      { id: "casa", name: "Casa Hub", lon: -7.59, lat: 33.57, vehicleCount: 2, vehicleCapacityParcels: 20 },
      { id: "rabat", name: "Rabat Hub", lon: -6.85, lat: 34.02, vehicleCount: 2, vehicleCapacityParcels: 20 },
    ];
    const stops = [
      { id: "s1", label: "Maârif", lon: -7.63, lat: 33.58, parcels: 6, windowEndMin: 900 },
      { id: "s2", label: "Ain Sebaâ", lon: -7.53, lat: 33.60, parcels: 7 },
      { id: "s3", label: "Agdal", lon: -6.85, lat: 33.99, parcels: 8 },
      { id: "s4", label: "Salé", lon: -6.80, lat: 34.04, parcels: 5 },
    ];
    const plan = solveMultiDepotVrp({ depots, stops });
    expect(plan.totalParcelsAssigned).toBe(26);
    expect(plan.unassignedStops.length).toBe(0);
    expect(vrpPlanToGeoJson(plan, depots).features.length).toBe(plan.routes.length);

    expect(MOROCCO_AIRPORTS_DETAIL.length).toBeGreaterThanOrEqual(16);
    expect(MOROCCO_PORTS_DETAIL.length).toBeGreaterThanOrEqual(10);
    expect(MOROCCO_FERRY_CROSSINGS.length).toBeGreaterThanOrEqual(6);
  });
});
