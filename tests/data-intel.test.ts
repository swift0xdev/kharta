import { describe, expect, test } from "bun:test";
import {
  buildRegionMetricMap,
  computeRegionalShare,
  loadCrosswalk,
  loadNationalIntel,
  loadNeighbourhoods,
  loadProvincesIntel,
  loadRegionsIntel,
  rankRegionsByMetric,
  searchNeighbourhoods,
} from "@kharta/data-intel";

describe("@kharta/data-intel — RGPH 2024/2014 census, economy, housing & neighbourhoods", () => {
  test("loads verified regional & provincial profiles and computes shares/rankings", async () => {
    const [nat, regs, provs, cw, nb] = await Promise.all([
      loadNationalIntel(),
      loadRegionsIntel(),
      loadProvincesIntel(),
      loadCrosswalk(),
      loadNeighbourhoods(),
    ]);
    expect(regs.length).toBe(12);
    expect(provs.length).toBe(83);
    expect(cw.length).toBe(207);
    expect(nb.length).toBe(10471);
    expect(Number(nat.population2024)).toBe(36_828_330);

    const growthRank = rankRegionsByMetric(regs, "growthPct");
    expect(growthRank.length).toBe(12);
    expect(growthRank[0]!.value).toBeGreaterThan(growthRank[11]!.value);

    const bizMap = buildRegionMetricMap(regs, "businesses");
    expect(bizMap["06"]).toBeGreaterThan(100_000);

    const shares = computeRegionalShare(regs, "population2024");
    const sum = Object.values(shares).reduce((a, b) => a + b, 0);
    expect(Math.abs(sum - 100)).toBeLessThan(0.1);

    const hits = searchNeighbourhoods(nb, "Maarif", { limit: 5 });
    expect(hits.length).toBeGreaterThan(0);
  });
});
