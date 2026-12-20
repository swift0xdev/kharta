import { describe, expect, test } from "bun:test";
import {
  MOROCCO_BUSINESS_CHECKLISTS,
  MOROCCO_EXTENDED_CITIES,
  MOROCCO_ISP_PROFILES,
  MOROCCO_PARTIAL_PREFIX_HINTS,
  MOROCCO_TAX_CALENDAR,
  findChecklists,
  findExtendedCities,
  findIspOffers,
  lookupPartialPrefixHint,
} from "../packages/ma-directory/src/index.js";
import {
  INTEL_FORMAT_EXPLANATIONS,
  explainIdentifierFormat,
  suggestQueries,
} from "../packages/intel-lookup/src/index.js";
import {
  estimateMoroccoLandedCost,
  evaluateExpressParcelDutyNote,
} from "../packages/logistics/src/index.js";

describe("Kharta v0.6 Extras — Telecom ISP, Checklists, Extended Cities, Explain & Landed Cost", () => {
  test("resolves Moroccan ISP offers and partial phone prefix hints", () => {
    expect(MOROCCO_ISP_PROFILES.length).toBe(9);
    expect(findIspOffers("ftth").length).toBe(3);
    expect(findIspOffers("inwi").length).toBe(3);

    expect(MOROCCO_PARTIAL_PREFIX_HINTS.length).toBeGreaterThanOrEqual(28);
    expect(lookupPartialPrefixHint("060")?.operator).toBe("Inwi");
    expect(lookupPartialPrefixHint("076")?.operator).toBe("IAM");
    expect(lookupPartialPrefixHint("0522")?.summary).toContain("Casablanca");
    expect(lookupPartialPrefixHint("0800")?.summary).toContain("toll-free");
  });

  test("indexes business checklists, tax calendar, and 48 extended Moroccan towns", () => {
    expect(MOROCCO_BUSINESS_CHECKLISTS.length).toBe(5);
    expect(findChecklists("sarl")[0]?.steps.length).toBeGreaterThanOrEqual(6);
    expect(findChecklists("cndp")[0]?.officialPortal).toContain("cndp.ma");

    expect(MOROCCO_TAX_CALENDAR.length).toBeGreaterThanOrEqual(10);
    expect(MOROCCO_TAX_CALENDAR.some((d) => d.tax.includes("TSAVA"))).toBe(true);

    expect(MOROCCO_EXTENDED_CITIES.length).toBeGreaterThanOrEqual(45);
    expect(findExtendedCities("Chefchaouen").length).toBe(0); // Chefchaouen is in primary 37 profiles
    expect(findExtendedCities("Assilah")[0]?.plateCode).toBe(40);
    expect(findExtendedCities("Boujdour")[0]?.plateCode).toBe(69);
    expect(findExtendedCities("أصيلة")[0]?.name).toBe("Assilah");
  });

  test("explains identifier formats and generates partial-prefix suggestions", () => {
    expect(INTEL_FORMAT_EXPLANATIONS.length).toBeGreaterThanOrEqual(10);
    expect(explainIdentifierFormat("plate")?.examples.length).toBeGreaterThanOrEqual(2);
    expect(explainIdentifierFormat("unknown")).toBeNull();

    expect(suggestQueries("").length).toBeGreaterThanOrEqual(5);
    expect(suggestQueries("066")[0]).toContain("IAM");
    expect(suggestQueries("BE")[0]).toContain("BE123456");
  });

  test("estimates Moroccan import landed cost (CIF + Duty + TPI + TVA)", () => {
    const res = estimateMoroccoLandedCost({
      goodsValueMad: 10000,
      freightMad: 1500,
      insuranceMad: 500,
      dutyRatePct: 10,
      tvaRatePct: 20,
      tpiRatePct: 0.25,
      clearingFeesMad: 1200,
      units: 100,
    });
    expect(res.cifValueMad).toBe(12000);
    expect(res.customsDutyMad).toBe(1200);
    expect(res.parafiscalTpiMad).toBe(30);
    expect(res.tvaBaseMad).toBe(13230);
    expect(res.importTvaMad).toBe(2646);
    expect(res.totalTaxesMad).toBe(3876);
    expect(res.totalLandedCostMad).toBe(17076);
    expect(res.unitLandedCostMad).toBe(170.76);

    const low = evaluateExpressParcelDutyNote(500);
    expect(low.taxable).toBe(true);
    expect(low.guidance).toContain("2022");

    const high = evaluateExpressParcelDutyNote(5000);
    expect(high.guidance).toContain("DUM");
  });
});
