import { describe, expect, test } from "bun:test";
import {
  MOROCCO_LANDLINE_BLOCKS_4,
  MOROCCO_LOOKUP_FAQ,
  MOROCCO_PETIT_TAXI_COLORS,
  MOROCCO_URBAN_TRANSIT,
  findTransitInfo,
  lookupLandlineBlock,
  searchLookupFaq,
} from "../packages/ma-directory/src/index.js";

describe("@kharta/ma-directory — Landline 4/5-Digit Blocks & Lookup FAQ", () => {
  test("resolves major Moroccan 05xx 4-digit and 5-digit landline sub-areas", () => {
    expect(MOROCCO_LANDLINE_BLOCKS_4.length).toBeGreaterThanOrEqual(50);
    expect(lookupLandlineBlock("0522941234")?.city).toContain("Maârif");
    expect(lookupLandlineBlock("0522201122")?.city).toContain("Anfa");
    expect(lookupLandlineBlock("0524431234")?.city).toContain("Marrakech");
    expect(lookupLandlineBlock("0537689700")?.city).toContain("Agdal");
    expect(lookupLandlineBlock("0539412345")?.city).toContain("Boukhalef");
    expect(lookupLandlineBlock("0539941234")?.city).toContain("Tanger");
    expect(lookupLandlineBlock("+212520123456")?.operatorHint).toBe("Orange");
    expect(lookupLandlineBlock("00212526123456")?.operatorHint).toBe("Inwi");
    expect(lookupLandlineBlock("0661234567")).toBeNull();
  });

  test("searches Moroccan lookup FAQ cleanly", () => {
    expect(MOROCCO_LOOKUP_FAQ.length).toBe(9);
    expect(searchLookupFaq("mnp")[0]?.id).toBe("mnp-portability");
    expect(searchLookupFaq("ice")[0]?.portalUrl).toContain("directinfo.ma");
    expect(searchLookupFaq("cndp")[0]?.portalUrl).toContain("cndp.ma");
    expect(searchLookupFaq("merchich")[0]?.answer).toContain("26191");
    expect(searchLookupFaq("   ")).toEqual([]);
  });

  test("indexes urban transit lines and Petit Taxi colors by city", () => {
    expect(MOROCCO_URBAN_TRANSIT.length).toBeGreaterThanOrEqual(8);
    expect(MOROCCO_PETIT_TAXI_COLORS.length).toBeGreaterThanOrEqual(25);
    const casa = findTransitInfo("Casablanca");
    expect(casa.transit.some((t) => t.id === "casa-tram")).toBe(true);
    expect(casa.taxis[0]?.color).toBe("Red");
    expect(findTransitInfo("Marrakech").taxis[0]?.color).toContain("Beige");
    expect(findTransitInfo("Rabat").taxis[0]?.color).toBe("Blue");
  });
});
