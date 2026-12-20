import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import {
  decodeKhb,
  detectMerchichZone,
  encodeKhb,
  getProjection,
  greatCircleArc,
  hasSelfIntersection,
  haversineKm,
  pointInMultiPolygon,
  pointInPolygon,
  StaticRTree,
  triangulatePolygon,
  vincentyInverse,
  type LngLat,
  type Polygon,
} from "@kharta/core";
import {
  dataFilePath,
  loadArrondissements,
  loadCommunes,
  loadNational,
  loadProvinces,
  loadRegions,
} from "@kharta/data";
import { createDefaultSearchIndex } from "@kharta/search";
import { createDefaultRouter } from "@kharta/routing";
import { buildColorScale, KHARTA_THEMES, renderSvg, type ThemeId } from "@kharta/renderer-svg";
import { auditMoroccoGeoJson, toSarif } from "@kharta/geo-audit";

describe("@kharta/core — geodesy & projections", () => {
  test("Haversine and Vincenty agree on Moroccan city pairs", () => {
    const casa: LngLat = [-7.5898, 33.5731];
    const rabat: LngLat = [-6.8498, 34.0209];
    const tanger: LngLat = [-5.8327, 35.7595];
    const dakhla: LngLat = [-15.933, 23.6848];

    const hCR = haversineKm(casa, rabat);
    const vCR = vincentyInverse(casa, rabat).distanceMeters / 1000;
    expect(hCR).toBeGreaterThan(80);
    expect(hCR).toBeLessThan(95);
    expect(Math.abs(hCR - vCR)).toBeLessThan(0.5);

    const vTD = vincentyInverse(tanger, dakhla).distanceMeters / 1000;
    expect(vTD).toBeGreaterThan(1550);
    expect(vTD).toBeLessThan(1750);

    expect(vincentyInverse(casa, casa).distanceMeters).toBe(0);
  });

  test("greatCircleArc preserves endpoints", () => {
    const a: LngLat = [-7.5898, 33.5731];
    const b: LngLat = [-15.933, 23.6848];
    const arc = greatCircleArc(a, b, 24);
    expect(arc.length).toBe(25);
    expect(Math.abs(arc[0]![0] - a[0])).toBeLessThan(1e-6);
    expect(Math.abs(arc[24]![1] - b[1])).toBeLessThan(1e-6);
  });

  test("all projections round-trip cleanly including Merchich EPSG:26191-26195", () => {
    const cases: Array<{ id: Parameters<typeof getProjection>[0]; pt: LngLat }> = [
      { id: "equirectangular", pt: [-7.5898, 33.5731] },
      { id: "mercator", pt: [-7.5898, 33.5731] },
      { id: "albers-morocco", pt: [-13.2033, 27.1536] },
      { id: "epsg:26191", pt: [-5.8327, 35.7595] },
      { id: "epsg:26192", pt: [-9.5981, 30.4278] },
      { id: "epsg:26194", pt: [-13.2033, 27.1536] },
      { id: "epsg:26195", pt: [-15.933, 23.6848] },
    ];
    for (const c of cases) {
      const proj = getProjection(c.id);
      const xy = proj.project(c.pt);
      expect(Number.isFinite(xy[0]) && Number.isFinite(xy[1])).toBe(true);
      const back = proj.unproject(xy);
      expect(Math.abs(back[0] - c.pt[0])).toBeLessThan(1e-4);
      expect(Math.abs(back[1] - c.pt[1])).toBeLessThan(1e-4);
    }
    expect(detectMerchichZone(35.7)).toBe(26191);
    expect(detectMerchichZone(30.4)).toBe(26192);
    expect(detectMerchichZone(27.1)).toBe(26194);
    expect(detectMerchichZone(23.6)).toBe(26195);
  });
});

describe("@kharta/core — geometry, triangulation, R-tree & .khb", () => {
  test("pointInPolygon respects holes and ear-clipping triangulates cleanly", () => {
    const polyWithHole: Polygon = [
      [[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]],
      [[3, 3], [3, 7], [7, 7], [7, 3], [3, 3]],
    ];
    expect(pointInPolygon(1, 1, polyWithHole)).toBe(true);
    expect(pointInPolygon(5, 5, polyWithHole)).toBe(false);
    expect(hasSelfIntersection(polyWithHole[0]!)).toBe(false);
    expect(hasSelfIntersection([[0, 0], [10, 10], [10, 0], [0, 10], [0, 0]])).toBe(true);

    const mesh = triangulatePolygon(polyWithHole);
    expect(mesh.indices.length).toBeGreaterThanOrEqual(24);
    expect(mesh.indices.length % 3).toBe(0);
  });

  test(".khb codec round-trips and rejects tampered bytes", () => {
    const encoded = encodeKhb({
      level: "region",
      lod: 1,
      scale: 100_000,
      features: [
        {
          meta: { code: "06", name: { fr: "Casablanca-Settat", ar: "الدار البيضاء-سطات" } },
          polygons: [[[[ -8, 33], [-7, 33], [-7, 34], [-8, 34], [-8, 33]]]],
        },
      ],
    });
    const decoded = decodeKhb(encoded);
    expect(decoded.features.length).toBe(1);
    expect(decoded.features[0]!.meta.code).toBe("06");
    expect(decoded.features[0]!.polygons[0]![0]![0]).toEqual([-8, 33]);

    const corrupted = new Uint8Array(encoded);
    corrupted[corrupted.length - 2]! ^= 0xff;
    expect(() => decodeKhb(corrupted)).toThrow(/CRC32/);
    expect(() => decodeKhb(encoded.subarray(0, 20))).toThrow();
    expect(() => decodeKhb(new Uint8Array(64))).toThrow(/magic/);
  });

  test("StaticRTree matches brute-force point lookup across all 1,502 communes", async () => {
    const coms = await loadCommunes(1);
    const tree = new StaticRTree(coms.features.map((f) => f.bbox));
    const probes: LngLat[] = [
      [-7.5898, 33.5731],
      [-6.8498, 34.0209],
      [-5.8327, 35.7595],
      [-7.9811, 31.6295],
      [-13.2033, 27.1536],
      [-15.9399, 23.7152],
    ];
    for (const [lon, lat] of probes) {
      const hitTree = tree
        .searchPoint(lon, lat)
        .map((i) => coms.features[i]!)
        .find((f) => pointInMultiPolygon(lon, lat, f.polygons, f.bbox));
      const hitBrute = coms.features.find((f) =>
        pointInMultiPolygon(lon, lat, f.polygons, f.bbox)
      );
      expect(hitTree?.meta.code).toBe(hitBrute?.meta.code);
      expect(hitTree).toBeDefined();
    }
  });
});

describe("@kharta/data — verified administrative coverage", () => {
  test("counts, full territory extent, and RGPH 2024 totals match HCP", async () => {
    const [nat, reg, prov, com, arr] = await Promise.all([
      loadNational(1),
      loadRegions(1),
      loadProvinces(1),
      loadCommunes(1),
      loadArrondissements(1),
    ]);
    expect(nat.features.length).toBe(1);
    expect(reg.features.length).toBe(12);
    expect(prov.features.length).toBe(75);
    expect(com.features.length).toBe(1502);
    expect(arr.features.length).toBe(41);
    expect(nat.features[0]!.meta.population2024).toBe(36_828_330);
    expect(nat.features[0]!.bbox[1]).toBeLessThan(21.0);
    expect(nat.features[0]!.bbox[3]).toBeGreaterThan(35.8);
  });
});

describe("@kharta/search — Arabic, French, Tifinagh, Arabizi & typos", () => {
  test("resolves multilingual, slang, postcode, and typo queries accurately", async () => {
    const idx = await createDefaultSearchIndex();
    const cases: Array<[string, string]> = [
      ["casa", "Casablanca"],
      ["CASA ", "Casablanca"],
      ["dar lbida", "Casablanca"],
      ["casablnca", "Casablanca"],
      ["الدار البيضاء", "Casablanca"],
      ["ⴰⵏⴼⴰ", "Casablanca"],
      ["20000", "Casablanca"],
      ["kesh", "Marrakech"],
      ["mrakch", "Marrakech"],
      ["marrakeck", "Marrakech"],
      ["مراكش", "Marrakech"],
      ["ⵎⵕⵕⴰⴽⵛ", "Marrakech"],
      ["40000", "Marrakech"],
      ["tg", "Tanger"],
      ["tanja", "Tanger"],
      ["طنجة", "Tanger"],
      ["ⵟⴰⵏⵊⴰ", "Tanger"],
      ["90000", "Tanger"],
      ["l3ayoun", "Laâyoune"],
      ["العيون", "Laâyoune"],
      ["ⵍⵄⵢⵓⵏ", "Laâyoune"],
      ["da5la", "Dakhla"],
      ["dakhala", "Dakhla"],
      ["الداخلة", "Dakhla"],
      ["ⴷⴷⴰⵅⵍⴰ", "Dakhla"],
      ["73000", "Dakhla"],
      ["5nifra", "Khenifra"],
      ["l7ousima", "Al Hoceima"],
      ["rbt", "Rabat"],
      ["الرباط", "Rabat"],
      ["ⵕⵕⴱⴰⵟ", "Rabat"],
      ["10000", "Rabat"],
      ["06", "Casablanca-Settat"],
      ["12", "Dakhla-Oued Ed-Dahab"],
    ];
    for (const [q, expectedFr] of cases) {
      const hits = idx.search(q, { limit: 3 });
      expect(hits.length).toBeGreaterThan(0);
      expect(hits[0]!.entry.fr).toBe(expectedFr);
    }

    const batch = idx.normalizeBatch(["casa", "kesh", "da5la", "zz_not_a_city_999"]);
    expect(batch.total).toBe(4);
    expect(batch.matched).toBe(3);
    expect(batch.unmatched).toBe(1);
    expect(idx.search("")).toEqual([]);
    expect(idx.search("   \u200B\t  ")).toEqual([]);
  });
});

describe("@kharta/routing — corridor graph & matrix invariants", () => {
  test("computes valid routes, symmetric matrix, and ordered shipping zones", async () => {
    const router = await createDefaultRouter();
    const route = router.route("01.511.01.0", "12.391.01.01", "distance");
    expect(route).not.toBeNull();
    expect(route!.estimatedRoadKm).toBeGreaterThan(route!.straightLineKm);
    expect(route!.path[0]!.name).toBe("Tanger");
    expect(route!.path[route!.path.length - 1]!.name).toBe("Dakhla");

    const mat = router.distanceMatrix(["06.141.01.0", "04.421.01.0", "07.351.01.0"]);
    expect(mat.km[0]![1]).toBe(mat.km[1]![0]);
    expect(mat.km[0]![0]).toBe(0);
    // Triangle inequality
    expect(mat.km[0]![2]!).toBeLessThanOrEqual(mat.km[0]![1]! + mat.km[1]![2]! + 0.5);

    const idx = await createDefaultSearchIndex();
    const casa = idx.getByCode("06.141.01.0")!;
    const dakhla = idx.getByCode("12.391.01.01")!;
    expect(router.estimateShippingZone("06.141.01.0", casa)!.zone).toBe(1);
    expect(router.estimateShippingZone("06.141.01.0", dakhla)!.zone).toBe(4);
  });
});

describe("@kharta/renderer-svg — themes, scales & SSR safety", () => {
  test("renders valid SVG across all 6 themes and color scales", async () => {
    const reg = await loadRegions(1);
    const values: Record<string, number> = {};
    for (const f of reg.features) values[f.meta.code] = f.meta.population2024 ?? 0;

    for (const theme of Object.keys(KHARTA_THEMES) as ThemeId[]) {
      const svg = renderSvg(reg, {
        theme,
        values,
        showLabels: true,
        labelLang: theme === "zellige" ? "ar" : "fr",
        arcs: [{ from: [-7.5898, 33.5731], to: [-15.933, 23.6848], value: 500 }],
      });
      expect(svg.startsWith("<svg ")).toBe(true);
      expect(svg.endsWith("</svg>")).toBe(true);
      expect(svg).toContain('data-code="06"');
      expect(svg).toContain('data-code="11"');
      expect(svg).toContain('data-code="12"');
    }

    const scale = buildColorScale([10, 20, 30, 100, 500], KHARTA_THEMES.obsidian.ramp, "jenks");
    expect(scale.stops.length).toBeGreaterThanOrEqual(4);
  });
});

describe("@kharta/geo-audit — completeness, topology & SARIF", () => {
  test("passes on compiled regions.geojson and catches broken fixtures", async () => {
    const valid = JSON.parse(await readFile(dataFilePath("regions.geojson"), "utf8"));
    const okRep = auditMoroccoGeoJson(valid, { file: "regions.geojson", expectRegions: true });
    expect(okRep.passed).toBe(true);
    expect(okRep.summary.errors).toBe(0);

    // Truncated map stopping north of 27.6°N
    const truncated = {
      type: "FeatureCollection",
      features: Array.from({ length: 16 }, (_, i) => ({
        type: "Feature",
        properties: { name: `OldRegion ${i}` },
        geometry: {
          type: "Polygon",
          coordinates: [[[-6, 30], [-5, 30], [-5, 35], [-6, 35], [-6, 30]]],
        },
      })),
    };
    const badRep = auditMoroccoGeoJson(truncated, { file: "bad.geojson", expectRegions: true });
    expect(badRep.passed).toBe(false);
    expect(badRep.findings.some((f) => f.ruleId === "MA001")).toBe(true);
    expect(badRep.findings.some((f) => f.ruleId === "MA002")).toBe(true);

    // Non-WGS84 Merchich meter coords
    const projected = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          properties: { name: "casa" },
          geometry: {
            type: "Polygon",
            coordinates: [[[300000, 300000], [310000, 300000], [310000, 310000], [300000, 310000], [300000, 300000]]],
          },
        },
      ],
    };
    expect(auditMoroccoGeoJson(projected).findings.some((f) => f.ruleId === "MA006")).toBe(true);

    const sarif = toSarif([badRep]);
    expect(sarif.version).toBe("2.1.0");
    expect(sarif.runs[0]!.results.length).toBe(badRep.findings.length);
  });
});
