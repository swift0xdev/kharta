import { describe, expect, test } from "bun:test";
import { getProjection, haversineKm, vincentyInverse } from "../packages/core/src/index.js";
import { computeInvoiceTotals, simulateCodEconomics } from "../packages/morocco-finance/src/index.js";
import { arabiziMatch, phoneticSkeleton } from "../packages/nlp-darija/src/index.js";
import { arbFloat, arbInt, arbLngLatMA, forAll } from "../packages/testing-kit/src/index.js";

describe("Property-based mathematical invariants", () => {
  test("haversineKm symmetry & non-negativity across random Moroccan coordinates", () => {
    const res = forAll(arbLngLatMA(), (a) => {
      const b: [number, number] = [-7.5898, 33.5731];
      const d1 = haversineKm(a, b);
      const d2 = haversineKm(b, a);
      expect(d1).toBeGreaterThanOrEqual(0);
      expect(Math.abs(d1 - d2)).toBeLessThan(1e-9);
      const v = vincentyInverse(a, b).distanceMeters / 1000;
      expect(Math.abs(d1 - v)).toBeLessThan(5);
    }, { runs: 120, seed: 2024 });
    expect(res.passed).toBe(true);
  });

  test("Merchich & Albers Morocco projections round-trip cleanly", () => {
    for (const id of ["mercator", "albers-morocco", "equirectangular", "epsg:26191", "epsg:26192"] as const) {
      const proj = getProjection(id);
      const res = forAll(arbLngLatMA(), (pt) => {
        const back = proj.unproject(proj.project(pt));
        expect(Math.abs(back[0] - pt[0])).toBeLessThan(0.002);
        expect(Math.abs(back[1] - pt[1])).toBeLessThan(0.002);
      }, { runs: 50, seed: 77 });
      expect(res.passed).toBe(true);
    }
  });

  test("integer-centime TVA satisfies HT + TVA === TTC exactly", () => {
    const res = forAll(arbFloat(1, 50000), (unitPrice) => {
      const inv = computeInvoiceTotals([
        { description: "A", unitPriceHtMad: unitPrice, quantity: 3, tvaRate: 20 },
        { description: "B", unitPriceHtMad: unitPrice * 0.5, quantity: 2, tvaRate: 14 },
      ]);
      expect(inv.totalHtCentimes + inv.totalTvaCentimes).toBe(inv.totalTtcCentimes);
    }, { runs: 100, seed: 55 });
    expect(res.passed).toBe(true);
  });

  test("COD simulation conserves order counts", () => {
    const res = forAll(arbInt(10, 5000), (rawOrders) => {
      const out = simulateCodEconomics({
        rawOrders,
        salePriceMad: 299,
        cogsMad: 80,
        packagingMad: 10,
        cplMad: 25,
        confirmationRatePct: 70,
        deliveryRatePct: 65,
        deliveryFeeMad: 35,
        returnFeeMad: 15,
      });
      expect(out.confirmedOrders).toBeLessThanOrEqual(out.rawOrders);
      expect(out.deliveredOrders + out.returnedOrders).toBeGreaterThanOrEqual(out.confirmedOrders - 1);
      expect(out.deliveredOrders + out.returnedOrders).toBeLessThanOrEqual(out.confirmedOrders + 1);
    }, { runs: 80, seed: 31 });
    expect(res.passed).toBe(true);
  });

  test("phoneticSkeleton is idempotent", () => {
    for (const s of ["Casablanca", "Marrakech", "da5la", "l3ayoun", "5nifra", "الدار البيضاء"]) {
      const sk = phoneticSkeleton(s);
      expect(phoneticSkeleton(sk)).toBe(sk);
      expect(arabiziMatch(s, s)).toBe(true);
    }
  });
});
