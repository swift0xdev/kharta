import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  MOROCCO_DYNASTIES_TIMELINE,
  MOROCCO_EDUCATION_EXTENDED,
  MOROCCO_FESTIVALS_CATALOG,
  MOROCCO_INDUSTRIAL_ECOSYSTEMS,
  MOROCCO_LANDMARKS_CATALOG,
  MOROCCO_TERROIR_PRODUCTS,
  findMoroccoLandmarks,
  searchExtendedEducation,
} from "../packages/ma-open-data/src/index.js";
import {
  FULL_DARIJA_LEXICON,
  MOROCCAN_PHRASEBOOK,
  searchPhrasebook,
} from "../packages/darija-corpus/src/index.js";
import {
  MOROCCO_CUSTOMS_BANDS,
  estimateCompanySetupCost,
  estimateInvestmentCharterGrants,
} from "../packages/tax-law-ma/src/index.js";
import {
  MOROCCO_ROAD_ADVISORIES,
  ONCF_RAIL_FREIGHT_CORRIDORS,
  buildRegionalFreightMatrix,
} from "../packages/transport-ma/src/index.js";
import {
  MOROCCO_RIVER_BASINS,
  planEvChargingCorridor,
  runEcommerceNetworkSweep,
  sizeOffGridMicrogrid,
} from "../packages/geo-sim/src/index.js";
import { diffMoroccoGeoJson, renderGeoJsonDiffSvg } from "../packages/wasm-bridge/src/index.js";

describe("Kharta v0.8 Deep Expansion Modules", () => {
  test("landmarks, extended education, industrial zones, terroir, festivals & dynasties", () => {
    expect(MOROCCO_LANDMARKS_CATALOG.length).toBeGreaterThanOrEqual(45);
    expect(findMoroccoLandmarks("Tichka").length).toBeGreaterThanOrEqual(1);
    expect(MOROCCO_EDUCATION_EXTENDED.length).toBeGreaterThanOrEqual(30);
    expect(searchExtendedEducation("1337").length).toBeGreaterThanOrEqual(2);
    expect(MOROCCO_INDUSTRIAL_ECOSYSTEMS.length).toBeGreaterThanOrEqual(12);
    expect(MOROCCO_TERROIR_PRODUCTS.length).toBeGreaterThanOrEqual(10);
    expect(MOROCCO_FESTIVALS_CATALOG.length).toBeGreaterThanOrEqual(10);
    expect(MOROCCO_DYNASTIES_TIMELINE.length).toBe(6);
  });

  test("full Darija lexicon exceeds 550 entries and phrasebook covers COD/tech/emergency", () => {
    expect(FULL_DARIJA_LEXICON.length).toBeGreaterThan(550);
    expect(MOROCCAN_PHRASEBOOK.length).toBeGreaterThanOrEqual(35);
    expect(searchPhrasebook("confirm", "cod_support").length).toBeGreaterThanOrEqual(1);
    expect(searchPhrasebook("15", "emergency").length).toBeGreaterThanOrEqual(1);
  });

  test("Investment Charter 03-22 grants, company setup & customs bands", () => {
    const ok = estimateInvestmentCharterGrants({
      capexMad: 80_000_000,
      permanentJobsCreated: 180,
      regionCode: "12",
      prioritySector: true,
      sustainableProject: true,
    });
    expect(ok.eligibleForMainScheme).toBe(true);
    expect(ok.totalBonusPctCapped).toBeLessThanOrEqual(30);
    expect(ok.estimatedGrantMad).toBeGreaterThan(0);

    const tooSmall = estimateInvestmentCharterGrants({ capexMad: 5_000_000, permanentJobsCreated: 10, regionCode: "06" });
    expect(tooSmall.eligibleForMainScheme).toBe(false);
    expect(tooSmall.estimatedGrantMad).toBe(0);

    expect(estimateCompanySetupCost("AE").totalEstimatedMad).toBe(0);
    expect(estimateCompanySetupCost("SARL_AU").totalEstimatedMad).toBeGreaterThan(1000);
    expect(MOROCCO_CUSTOMS_BANDS.length).toBeGreaterThanOrEqual(6);
  });

  test("12×12 regional freight matrix, road advisories & rail freight axes", () => {
    const matrix = buildRegionalFreightMatrix();
    expect(matrix.length).toBe(144);
    const casaDakhla = matrix.find((c) => c.fromRegion === "06" && c.toRegion === "12")!;
    expect(casaDakhla.distanceKm).toBeGreaterThan(1500);
    expect(MOROCCO_ROAD_ADVISORIES.length).toBeGreaterThanOrEqual(6);
    expect(ONCF_RAIL_FREIGHT_CORRIDORS.length).toBeGreaterThanOrEqual(5);
  });

  test("applied geo scenarios: fulfillment ROI sweep, EV corridor, basins & off-grid microgrid", () => {
    const sweep = runEcommerceNetworkSweep({ monthlyOrders: 12_000 });
    expect(sweep.rows.length).toBe(6);
    expect(sweep.bestK).toBeGreaterThanOrEqual(1);
    expect(MOROCCO_RIVER_BASINS.length).toBeGreaterThanOrEqual(8);

    const ev = planEvChargingCorridor({ corridorLengthKm: 550, vehicleRangeKm: 320 });
    expect(ev.stationCount).toBeGreaterThanOrEqual(2);
    expect(ev.effectiveGapKm).toBeLessThanOrEqual(220);

    const micro = sizeOffGridMicrogrid({ cityOrRegionCode: "08", dailyLoadKwh: 20 });
    expect(micro.recommendedPvKwp).toBeGreaterThan(3);
    expect(micro.batteryBankKwh).toBeGreaterThan(20);
  });

  test("visual SVG GeoJSON diff highlights southern region removal", async () => {
    const base = JSON.parse(await readFile(resolve(process.cwd(), "packages/data/data/regions.geojson"), "utf8")) as { features: Array<{ properties?: { code?: string }; geometry?: { type?: string; coordinates?: unknown } }> };
    const cand = { features: base.features.filter((f) => f.properties?.code !== "12") };
    const report = diffMoroccoGeoJson(base, cand);
    const svg = renderGeoJsonDiffSvg(base, cand, report);
    expect(svg).toContain("<svg");
    expect(svg).toContain("SOUTHERN BORDER REGRESSION");
    expect(svg).toContain("#b91c1c");
  });
});
