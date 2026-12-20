import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  MOROCCO_CRAFT_HERITAGE,
  MOROCCO_EDUCATION_CATALOG,
  MOROCCO_INFRASTRUCTURE_CULTURE,
  MOROCCO_JUDICIAL_AND_CRI,
  MOROCCO_NATURE_ATLAS,
  MOROCCO_PROVINCES_75,
  MOROCCO_REGION_CROSSWALK,
  buildMoroccoKnowledgeGraph,
  findEducation,
  findGraphPath,
  findInfrastructure,
  findJudicialOrCri,
  findNatureLandmarks,
  findProvinceCrosswalk,
  getProvincesByRegion,
  getRegionBundle,
} from "../packages/ma-open-data/src/index.js";

describe("@kharta/ma-open-data v0.8", () => {
  test("all 75 province crosswalk rows match exact verified provinces.geojson codes", async () => {
    const raw = await readFile(resolve(process.cwd(), "packages/data/data/provinces.geojson"), "utf8");
    const geo = JSON.parse(raw) as { features: Array<{ properties: { code: string; parentRegion: string } }> };
    expect(MOROCCO_PROVINCES_75.length).toBe(75);
    expect(geo.features.length).toBe(75);

    const geoCodes = new Set(geo.features.map((f) => f.properties.code));
    for (const row of MOROCCO_PROVINCES_75) {
      expect(geoCodes.has(row.code)).toBe(true);
    }
    expect(getProvincesByRegion("12").length).toBe(2);
    expect(findProvinceCrosswalk("BE").some((p) => p.chefLieu === "Casablanca")).toBe(true);
  });

  test("12-region crosswalk, education, nature, crafts, infrastructure & CRIs have zero dangling region codes", () => {
    const validRegions = new Set(MOROCCO_REGION_CROSSWALK.map((r) => r.regionCode));
    expect(validRegions.size).toBe(12);
    for (const e of MOROCCO_EDUCATION_CATALOG) expect(validRegions.has(e.regionCode)).toBe(true);
    for (const n of MOROCCO_NATURE_ATLAS) expect(validRegions.has(n.regionCode)).toBe(true);
    for (const c of MOROCCO_CRAFT_HERITAGE) expect(validRegions.has(c.regionCode)).toBe(true);
    for (const a of MOROCCO_INFRASTRUCTURE_CULTURE) expect(validRegions.has(a.regionCode)).toBe(true);
    for (const j of MOROCCO_JUDICIAL_AND_CRI) expect(validRegions.has(j.regionCode)).toBe(true);

    expect(findEducation("ENSIAS").length).toBe(1);
    expect(findNatureLandmarks("Toubkal").length).toBeGreaterThanOrEqual(1);
    expect(findInfrastructure("", "unesco").length).toBe(9);
    expect(findJudicialOrCri("", "cri").length).toBe(12);
  });

  test("knowledge graph builds cleanly and finds cross-region shortest paths", () => {
    const graph = buildMoroccoKnowledgeGraph();
    expect(graph.nodes.size).toBeGreaterThan(50);
    const path = findGraphPath(graph, "region:06", "region:01");
    expect(path).not.toBeNull();
    expect(path![0]!.node.id).toBe("region:06");
    expect(path![path!.length - 1]!.node.id).toBe("region:01");

    const bundle = getRegionBundle("06");
    expect(bundle).not.toBeNull();
    expect(bundle!.crosswalk.chefLieu).toBe("Casablanca");
  });
});
