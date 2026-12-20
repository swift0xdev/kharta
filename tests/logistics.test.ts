import { describe, expect, test } from "bun:test";
import {
  DEFAULT_MOROCCO_RATE_CARDS,
  MOROCCO_LOGISTICS_CORRIDORS,
  assignStopsToCouriers,
  buildDispatchManifest,
  compareCarrierQuotes,
  computeVolumetricWeightKg,
  findCorridorsForCity,
  manifestToCsv,
  optimizeDeliveryRoute,
  quoteCarrierShipment,
  resolveShippingZone,
  selectOptimalBox,
  type DeliveryStop,
} from "../packages/logistics/src/index.js";

describe("@kharta/logistics — Shipping Zones & Quotes", () => {
  test("classifies Moroccan shipping zones 1 through 4 accurately", () => {
    expect(resolveShippingZone("Casablanca", "Casablanca").zone).toBe(1);
    expect(resolveShippingZone("Casablanca", "Mohammedia").zone).toBe(1);
    expect(resolveShippingZone("Casablanca", "Rabat").zone).toBe(2);
    expect(resolveShippingZone("Casablanca", "Marrakech").zone).toBe(2);
    expect(resolveShippingZone("Casablanca", "Ouarzazate").zone).toBe(3);
    expect(resolveShippingZone("Casablanca", "Dakhla").zone).toBe(4);
    expect(resolveShippingZone("Casablanca", "Laâyoune").zone).toBe(4);
    expect(resolveShippingZone("Casablanca", "UnknownVilleXYZ").zone).toBe(3);
  });

  test("computes volumetric/billable weight and carrier quote breakdowns", () => {
    expect(computeVolumetricWeightKg(40, 30, 20)).toBe(4.8);
    expect(computeVolumetricWeightKg(0, 10, 10)).toBe(0);

    const q = quoteCarrierShipment(
      {
        origin: "Casablanca",
        destination: "Agadir",
        weightKg: 1.5,
        lengthCm: 40,
        widthCm: 30,
        heightCm: 20,
        codAmountMad: 500,
        fragile: true,
        shipDateIso: "2026-12-21",
      },
      DEFAULT_MOROCCO_RATE_CARDS[1]!
    );
    expect(q.billableWeightKg).toBe(4.8);
    expect(q.fragileFeeMad).toBe(10);
    expect(q.codFeeMad).toBe(5);
    expect(q.etaEarliestIso).not.toBeNull();
    expect(q.feasible).toBe(true);

    const sorted = compareCarrierQuotes({ origin: "Casablanca", destination: "Rabat", weightKg: 2, codAmountMad: 250 });
    expect(sorted.length).toBe(DEFAULT_MOROCCO_RATE_CARDS.length);
    expect(sorted[0]!.totalMad).toBeLessThanOrEqual(sorted[1]!.totalMad);

    const heavy = compareCarrierQuotes({ origin: "Casablanca", destination: "Rabat", weightKg: 120 });
    expect(heavy.some((c) => c.feasible && c.carrierId === "heavy-freight")).toBe(true);
    expect(heavy.some((c) => !c.feasible)).toBe(true);
  });
});

describe("@kharta/logistics — Packaging, Manifest & Corridors", () => {
  test("selects smallest enclosing Moroccan carton/mailer", () => {
    const small = selectOptimalBox(20, 15, 2, 0.5);
    expect(small.box?.id).toBe("flyer-s");
    expect(small.fillEfficiencyPct).toBeGreaterThan(30);

    const med = selectOptimalBox(38, 28, 18, 8);
    expect(med.box?.id).toBe("box-m");

    const huge = selectOptimalBox(120, 90, 90, 50);
    expect(huge.box).toBeNull();
  });

  test("builds dispatch manifest totals and formula-safe CSV", () => {
    const summary = buildDispatchManifest([
      { orderId: "=CMD-1", origin: "Casablanca", destination: "Rabat", weightKg: 1, codAmountMad: 300 },
      { orderId: "CMD-2", origin: "Casablanca", destination: "Dakhla", weightKg: 2, codAmountMad: 500, fragile: true },
    ]);
    expect(summary.totalParcels).toBe(2);
    expect(summary.totalCodMad).toBe(800);
    expect(summary.zoneCounts[2]).toBe(1);
    expect(summary.zoneCounts[4]).toBe(1);
    expect(summary.netExpectedRemittanceMad).toBeCloseTo(800 - summary.totalShippingMad, 2);

    const csv = manifestToCsv(summary);
    expect(csv).toContain("'=CMD-1");
    expect(csv).toContain("TOTAL");
  });

  test("indexes Moroccan ADM highway & LGV corridors", () => {
    expect(MOROCCO_LOGISTICS_CORRIDORS.length).toBe(9);
    expect(findCorridorsForCity("Tanger").some((c) => c.code === "A5")).toBe(true);
    expect(findCorridorsForCity("Dakhla").some((c) => c.code === "N1 VE")).toBe(true);
  });
});

describe("@kharta/logistics — TSP 2-Opt & Courier Balancing", () => {
  test("improves or preserves scrambled Moroccan city delivery loop", () => {
    const scrambled: DeliveryStop[] = [
      { id: "casa", label: "Casablanca", lon: -7.5898, lat: 33.5731, serviceMin: 0 },
      { id: "dakhla", label: "Dakhla", lon: -15.9399, lat: 23.7152, serviceMin: 15 },
      { id: "tanger", label: "Tanger", lon: -5.834, lat: 35.7595, serviceMin: 15 },
      { id: "agadir", label: "Agadir", lon: -9.5981, lat: 30.4278, serviceMin: 15 },
      { id: "rabat", label: "Rabat", lon: -6.8498, lat: 34.0209, serviceMin: 15 },
      { id: "marrakech", label: "Marrakech", lon: -7.9811, lat: 31.6295, serviceMin: 15 },
    ];
    const opt = optimizeDeliveryRoute(scrambled, { returnToOrigin: true });
    expect(opt.stops[0]?.id).toBe("casa");
    expect(opt.stops.length).toBe(6);
    expect(opt.totalDistanceKm).toBeLessThan(opt.naiveDistanceKm);
    expect(opt.savedPct).toBeGreaterThan(10);
    expect(opt.legs.length).toBe(6);

    const single = optimizeDeliveryRoute([scrambled[0]!]);
    expect(single.totalDistanceKm).toBe(0);
  });

  test("splits stops across K couriers via radial sweep", () => {
    const depot: DeliveryStop = { id: "depot", label: "Casa", lon: -7.5898, lat: 33.5731 };
    const stops: DeliveryStop[] = [
      { id: "n", label: "North", lon: -7.58, lat: 33.65, loadKg: 2 },
      { id: "ne", label: "NE", lon: -7.5, lat: 33.62, loadKg: 3 },
      { id: "s", label: "South", lon: -7.59, lat: 33.48, loadKg: 1.5 },
      { id: "sw", label: "SW", lon: -7.68, lat: 33.5, loadKg: 4 },
    ];
    const clusters = assignStopsToCouriers(depot, stops, 2);
    expect(clusters.length).toBe(2);
    const totalAssigned = clusters.reduce((a, c) => a + c.stopIds.length, 0);
    expect(totalAssigned).toBe(4);
    expect(clusters.reduce((a, c) => a + c.totalLoadKg, 0)).toBeCloseTo(10.5, 2);
  });
});
