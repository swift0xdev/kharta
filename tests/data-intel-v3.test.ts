import { describe, expect, test } from "bun:test";
import {
  loadCommunesIntel,
  loadProvincesIndicators,
  loadRegionsIntel,
  sectorSpecializationMatrix,
  topCommunesByMetric,
} from "@kharta/data-intel";

describe("@kharta/data-intel v0.3 — provinces & communes RGPH 2024", () => {
  test("loads 83 province indicator profiles and 1,503 commune economy profiles", async () => {
    const [provs, coms, regs] = await Promise.all([
      loadProvincesIndicators(),
      loadCommunesIntel(),
      loadRegionsIntel(),
    ]);
    expect(provs.length).toBe(83);
    expect(coms.length).toBe(1503);

    const topBiz = topCommunesByMetric(coms, "businesses", 5);
    expect(topBiz.length).toBe(5);
    expect(topBiz[0]!.businesses).toBeGreaterThan(topBiz[4]!.businesses);

    const spec = sectorSpecializationMatrix(regs);
    expect(spec.length).toBe(12);
    for (const row of spec) {
      const sum = row.industryPct + row.commercePct + row.servicesPct + row.constructionPct;
      expect(Math.abs(sum - 100)).toBeLessThan(0.2);
    }
  });
});
