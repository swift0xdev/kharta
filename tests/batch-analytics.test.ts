import { describe, expect, test } from "bun:test";
import {
  analyzeBatchIntelligence,
  formatBatchAnalyticsMarkdown,
} from "../packages/intel-lookup/src/batch-analytics.js";
import {
  MOROCCO_12_REGION_PROFILES,
  findRegionProfile,
} from "../packages/ma-directory/src/region-profiles.js";
import { buildRib } from "../packages/ma-standards/src/index.js";

describe("Batch Intelligence Analytics & 12 Region Profiles (v0.6)", () => {
  test("computes operator market share, duplicates, regions, and CNDP risk level", () => {
    const rib = buildRib("007", "780", "1234567890123456");
    const summary = analyzeBatchIntelligence([
      "0661234567",
      "0661234567", // duplicate IAM
      "0663123456", // Orange
      "0700123456", // Inwi
      "0522201122", // Casa landline (06)
      "12345-أ-26", // Marrakech plate (07)
      "BE123456",   // CNIE
      rib,          // RIB (007/780)
      "hello@company.ma",
      "not-a-valid-phone-or-id-12345678901234567",
    ]);

    expect(summary.totalRows).toBe(10);
    expect(summary.uniqueRows).toBe(9);
    expect(summary.duplicateCount).toBe(1);
    expect(summary.operatorBreakdown.iam).toBe(2);
    expect(summary.operatorBreakdown.orange).toBe(1);
    expect(summary.operatorBreakdown.inwi).toBe(1);
    expect(summary.operatorBreakdown.landline).toBe(1);
    expect(summary.operatorSharePct.iam).toBe(50);
    expect(summary.operatorSharePct.orange).toBe(25);
    expect(summary.operatorSharePct.inwi).toBe(25);
    expect(summary.plateCityCounts["Marrakech (Ménara)"]).toBe(1);
    expect(summary.regionCounts["06"]).toBeGreaterThanOrEqual(1);
    expect(summary.regionCounts["07"]).toBe(1);
    expect(summary.piiRisk.cinCount).toBe(1);
    expect(summary.piiRisk.ribOrIbanCount).toBe(1);
    expect(summary.piiRisk.riskLevel).toBe("high");

    const md = formatBatchAnalyticsMarkdown(summary);
    expect(md).toContain("IAM 50%");
    expect(md).toContain("HIGH");
  });

  test("exposes all 12 official Moroccan administrative regions", () => {
    expect(MOROCCO_12_REGION_PROFILES.length).toBe(12);
    expect(findRegionProfile("06")?.capital).toBe("Casablanca");
    expect(findRegionProfile("Dakhla")?.code).toBe("12");
    expect(findRegionProfile("الشرق")?.code).toBe("02");
    expect(findRegionProfile("nonexistent")).toBeNull();
  });
});
