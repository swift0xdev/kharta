import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  closeRing,
  decodeTopoObject,
  encodeKhb,
  multiPolygonAreaKm2,
  multiPolygonBBox,
  normalizeMultiPolygonWinding,
  pointInRing,
  polygonLabelPoint,
  ringSignedArea,
  simplifyRing,
} from "../packages/core/dist/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const RAW = join(__dirname, "raw");
const OUT = join(__dirname, "..", "packages", "data", "data");
const GAZ_OVERRIDES = JSON.parse(await readFile(join(__dirname, "gazetteer-ma.json"), "utf8"));

const readJson = async (rel) => JSON.parse(await readFile(join(RAW, rel), "utf8"));

// ---------------------------------------------------------------------------
// Exact topological dissolve via quantized directed half-edge cancellation
// ---------------------------------------------------------------------------
const Q = 100_000; // ~1.1m quantization matching upstream OSM meter precision
const keyOf = (qx, qy) => `${qx},${qy}`;
const edgeKey = (ax, ay, bx, by) => `${ax},${ay}|${bx},${by}`;

/**
 * Dissolve a set of CCW-outer/CW-hole MultiPolygons into clean merged MultiPolygons.
 * Shared internal boundaries between adjacent polygons have opposite directed edges
 * and cancel exactly to zero, preventing gaps or slivers.
 */
function dissolveMultiPolygons(multiPolys) {
  /** @type {Map<string, {ax:number,ay:number,bx:number,by:number,count:number}>} */
  const edges = new Map();

  const addEdge = (ax, ay, bx, by) => {
    if (ax === bx && ay === by) return;
    const revK = edgeKey(bx, by, ax, ay);
    const rev = edges.get(revK);
    if (rev && rev.count > 0) {
      rev.count--;
      if (rev.count === 0) edges.delete(revK);
      return;
    }
    const fwdK = edgeKey(ax, ay, bx, by);
    const fwd = edges.get(fwdK);
    if (fwd) {
      fwd.count++;
    } else {
      edges.set(fwdK, { ax, ay, bx, by, count: 1 });
    }
  };

  for (const mp of multiPolys) {
    const norm = normalizeMultiPolygonWinding(mp);
    for (const poly of norm) {
      for (const ring of poly) {
        for (let i = 0; i < ring.length - 1; i++) {
          const a = ring[i];
          const b = ring[i + 1];
          addEdge(Math.round(a[0] * Q), Math.round(a[1] * Q), Math.round(b[0] * Q), Math.round(b[1] * Q));
        }
      }
    }
  }

  // Adjacency map: start vertex key -> array of outgoing edges
  /** @type {Map<string, Array<{ax:number,ay:number,bx:number,by:number,used:boolean}>>} */
  const adj = new Map();
  const allEdges = [];
  for (const e of edges.values()) {
    for (let c = 0; c < e.count; c++) {
      const obj = { ax: e.ax, ay: e.ay, bx: e.bx, by: e.by, used: false };
      allEdges.push(obj);
      const sk = keyOf(e.ax, e.ay);
      let list = adj.get(sk);
      if (!list) {
        list = [];
        adj.set(sk, list);
      }
      list.push(obj);
    }
  }

  const pickNext = (prevDx, prevDy, candidates) => {
    if (candidates.length === 1) return candidates[0];
    // Choose sharpest right turn relative to incoming direction to keep outer/hole loops simple
    const inAngle = Math.atan2(prevDy, prevDx);
    let best = candidates[0];
    let bestTurn = Infinity;
    for (const c of candidates) {
      const outAngle = Math.atan2(c.by - c.ay, c.bx - c.ax);
      let diff = inAngle - outAngle;
      while (diff <= -Math.PI) diff += 2 * Math.PI;
      while (diff > Math.PI) diff -= 2 * Math.PI;
      // Prefer smallest left-deviation / rightmost continuation
      const score = diff >= 0 ? diff : diff + 2 * Math.PI;
      if (score < bestTurn) {
        bestTurn = score;
        best = c;
      }
    }
    return best;
  };

  const rings = [];
  for (const startEdge of allEdges) {
    if (startEdge.used) continue;
    startEdge.used = true;
    const pts = [[startEdge.ax / Q, startEdge.ay / Q], [startEdge.bx / Q, startEdge.by / Q]];
    let curr = startEdge;
    const startKey = keyOf(startEdge.ax, startEdge.ay);
    let guard = allEdges.length + 5;

    while (guard-- > 0) {
      const endKey = keyOf(curr.bx, curr.by);
      if (endKey === startKey) break;
      const list = adj.get(endKey);
      if (!list) break;
      const unused = list.filter((e) => !e.used);
      if (unused.length === 0) break;
      const next = pickNext(curr.bx - curr.ax, curr.by - curr.ay, unused);
      next.used = true;
      pts.push([next.bx / Q, next.by / Q]);
      curr = next;
    }

    const closed = closeRing(pts);
    if (closed.length >= 4 && Math.abs(ringSignedArea(closed)) > 1e-12) {
      rings.push(closed);
    }
  }

  // Separate CCW outers and CW holes, assign holes to smallest enclosing outer ring
  const outers = [];
  const holes = [];
  for (const r of rings) {
    const a = ringSignedArea(r);
    if (a > 0) outers.push({ ring: r, area: a, holes: [] });
    else holes.push({ ring: r, area: Math.abs(a) });
  }
  outers.sort((a, b) => a.area - b.area); // smallest enclosing outer first

  for (const h of holes) {
    const sample = h.ring[0];
    let assigned = false;
    for (const o of outers) {
      if (h.area < o.area && pointInRing(sample[0], sample[1], o.ring)) {
        o.holes.push(h.ring);
        assigned = true;
        break;
      }
    }
    if (!assigned) {
      // Degenerate orientation safety fallback: treat as reversed island outer
      outers.push({ ring: [...h.ring].reverse(), area: h.area, holes: [] });
    }
  }

  outers.sort((a, b) => b.area - a.area);
  return normalizeMultiPolygonWinding(outers.map((o) => [o.ring, ...o.holes]));
}

function simplifyMultiPolygon(mp, tolerance) {
  if (tolerance <= 0) return mp;
  const out = [];
  for (const poly of mp) {
    const rings = [];
    for (let r = 0; r < poly.length; r++) {
      const ring = poly[r];
      // Scale tolerance gently for tiny urban polygons so they never collapse
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const p of ring) {
        if (p[0] < minX) minX = p[0];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[1] > maxY) maxY = p[1];
      }
      const span = Math.max(maxX - minX, maxY - minY);
      const effTol = Math.min(tolerance, span * 0.08);
      const simp = simplifyRing(ring, effTol);
      if (simp.length >= 4 && Math.abs(ringSignedArea(simp)) > 1e-11) {
        rings.push(simp);
      } else if (r === 0) {
        rings.push(ring);
      }
    }
    if (rings.length > 0) out.push(rings);
  }
  return normalizeMultiPolygonWinding(out);
}

function toGeoJsonFC(level, features) {
  return {
    type: "FeatureCollection",
    properties: {
      generator: "kharta-pipeline/0.1",
      level,
      attribution: "© OpenStreetMap contributors (ODbL v1.0) · HCP RGPH 2024",
    },
    features: features.map((f) => ({
      type: "Feature",
      id: f.meta.code,
      bbox: multiPolygonBBox(f.polygons),
      properties: f.meta,
      geometry: {
        type: f.polygons.length === 1 ? "Polygon" : "MultiPolygon",
        coordinates: f.polygons.length === 1 ? f.polygons[0] : f.polygons,
      },
    })),
  };
}

async function main() {
  await mkdir(OUT, { recursive: true });
  console.log("[kharta:compile] Loading pinned raw assets...");

  const regionsAttr = await readJson("data/v1/attributes/regions.json");
  const provincesAttr = await readJson("data/v1/attributes/provinces.json");
  const communesAttr = await readJson("data/v1/attributes/communes.json");
  const arrondAttr = await readJson("data/v1/attributes/arrondissements.json");
  const postcodesRaw = await readJson("api/data/postcodes.json");
  const adjacencyRaw = await readJson("data/v1/geometry/adjacency.json");

  // Index postcodes by commune code
  /** @type {Map<string, string[]>} */
  const postcodesByCommune = new Map();
  for (const [zip, communeCode] of postcodesRaw.postcodes) {
    let list = postcodesByCommune.get(communeCode);
    if (!list) {
      list = [];
      postcodesByCommune.set(communeCode, list);
    }
    list.push(zip);
  }

  const communeAttrByCode = new Map(communesAttr.map((c) => [c.code, c]));
  const communeAttrByDigits = new Map(communesAttr.map((c) => [c.codeDigits, c]));
  const arrondAttrByDigits = new Map(arrondAttr.map((a) => [a.codeDigits, a]));

  // Decode all 12 regional TopoJSON files
  const communeFeatures = [];
  /** @type {Map<string, Array>} */
  const polysByRegion = new Map();
  /** @type {Map<string, Array>} */
  const polysByProvince = new Map();

  for (let i = 1; i <= 12; i++) {
    const rCode = String(i).padStart(2, "0");
    const topo = await readJson(`data/v1/geometry/${rCode}.topojson`);
    const decoded = decodeTopoObject(topo, "communes");
    const regPolys = [];
    polysByRegion.set(rCode, regPolys);

    for (const f of decoded) {
      const rawKey = String(f.properties.code ?? f.id ?? "");
      const attr = communeAttrByDigits.get(rawKey) ?? communeAttrByCode.get(rawKey);
      if (!attr) {
        console.warn(`  WARN: commune code ${rawKey} missing in attributes`);
        continue;
      }
      const code = attr.code;
      regPolys.push(f.polygons);
      const pCode = attr.parents.province;
      let pList = polysByProvince.get(pCode);
      if (!pList) {
        pList = [];
        polysByProvince.set(pCode, pList);
      }
      pList.push(f.polygons);

      const cityOverride = GAZ_OVERRIDES.cities[code];
      const name = cityOverride?.zgh
        ? { fr: attr.name.fr, ar: attr.name.ar, zgh: cityOverride.zgh }
        : { fr: attr.name.fr, ar: attr.name.ar };

      communeFeatures.push({
        meta: {
          code,
          name,
          type: attr.type,
          parentRegion: attr.parents.region,
          parentProvince: pCode,
          population2024: attr.population?.["2024"]?.total ?? 0,
          households2024: attr.population?.["2024"]?.households ?? 0,
          areaKm2: attr.areaKm2 ?? Number(multiPolygonAreaKm2(f.polygons).toFixed(2)),
          density: attr.density ?? 0,
          centroid: attr.centroid ? [attr.centroid.lng, attr.centroid.lat] : polygonLabelPoint(f.polygons),
          postcodes: postcodesByCommune.get(code) ?? [],
          ...(cityOverride?.aliases ? { aliases: cityOverride.aliases } : {}),
        },
        polygons: f.polygons,
      });
    }
  }

  console.log(`[kharta:compile] Loaded ${communeFeatures.length} commune geometries.`);

  // Dissolve 12 regions
  console.log("[kharta:compile] Dissolving 12 regions via half-edge cancellation...");
  const regionFeatures = [];
  for (const r of regionsAttr) {
    const polys = dissolveMultiPolygons(polysByRegion.get(r.code) ?? []);
    const override = GAZ_OVERRIDES.regions[r.code];
    const areaKm2 = Number(multiPolygonAreaKm2(polys).toFixed(2));
    regionFeatures.push({
      meta: {
        code: r.code,
        name: override?.zgh
          ? { fr: r.name.fr, ar: r.name.ar, zgh: override.zgh }
          : { fr: r.name.fr, ar: r.name.ar },
        population2024: r.population?.["2024"]?.total ?? 0,
        households2024: r.population?.["2024"]?.households ?? 0,
        provinceCount: r.provinceCount,
        communeCount: r.communeCount,
        areaKm2,
        density: areaKm2 > 0 ? Number(((r.population?.["2024"]?.total ?? 0) / areaKm2).toFixed(2)) : 0,
        centroid: polygonLabelPoint(polys),
        ...(override?.aliases ? { aliases: override.aliases } : {}),
      },
      polygons: polys,
    });
  }

  // Dissolve 75 provinces/prefectures (those with direct commune children)
  console.log("[kharta:compile] Dissolving 75 provinces & prefectures...");
  const provinceFeatures = [];
  for (const p of provincesAttr) {
    const pList = polysByProvince.get(p.code);
    if (!pList || pList.length === 0) continue; // skip 8 Casablanca sub-prefectures of arrondissements
    const polys = dissolveMultiPolygons(pList);
    const areaKm2 = Number(multiPolygonAreaKm2(polys).toFixed(2));
    provinceFeatures.push({
      meta: {
        code: p.code,
        name: { fr: p.name.fr, ar: p.name.ar },
        type: p.type,
        parentRegion: p.regionCode,
        population2024: p.population?.["2024"]?.total ?? 0,
        households2024: p.population?.["2024"]?.households ?? 0,
        communeCount: p.communeCount,
        areaKm2,
        density: areaKm2 > 0 ? Number(((p.population?.["2024"]?.total ?? 0) / areaKm2).toFixed(2)) : 0,
        centroid: polygonLabelPoint(polys),
      },
      polygons: polys,
    });
  }

  // Dissolve national outline from the 12 regions
  console.log("[kharta:compile] Dissolving national outline...");
  const nationalPolys = dissolveMultiPolygons(regionFeatures.map((r) => r.polygons));
  const totalPop = regionFeatures.reduce((s, r) => s + (r.meta.population2024 ?? 0), 0);
  const nationalArea = Number(multiPolygonAreaKm2(nationalPolys).toFixed(2));
  const nationalFeatures = [
    {
      meta: {
        code: "MA",
        name: { fr: "Royaume du Maroc", ar: "المملكة المغربية", zgh: "ⵜⴰⴳⵍⴷⵉⵜ ⵏ ⵍⵎⵖⵔⵉⴱ" },
        population2024: totalPop,
        areaKm2: nationalArea,
        density: Number((totalPop / nationalArea).toFixed(2)),
        centroid: polygonLabelPoint(nationalPolys),
        provinceCount: provinceFeatures.length,
        communeCount: communesAttr.length,
        aliases: ["morocco", "maroc", "lmaghrib", "maghrib", "lmghrib", "ma", "mar"],
      },
      polygons: nationalPolys,
    },
  ];

  // Decode 41 arrondissements
  const arrTopo = await readJson("data/v1/geometry/arrondissements.topojson");
  const arrDecoded = decodeTopoObject(arrTopo, "arrondissements");
  const arrFeatures = [];
  for (const f of arrDecoded) {
    const rawKey = String(f.properties.code ?? f.id ?? "");
    const attr = arrondAttrByDigits.get(rawKey);
    if (!attr) continue;
    const code = attr.code;
    const parentCom = communeAttrByCode.get(attr.communeCode);
    arrFeatures.push({
      meta: {
        code,
        name: { fr: attr.name.fr, ar: attr.name.ar },
        parentRegion: parentCom?.parents.region ?? attr.code.slice(0, 2),
        parentProvince: parentCom?.parents.province ?? attr.code.slice(0, 6),
        parentCommune: attr.communeCode,
        population2024: attr.population?.["2024"]?.total ?? 0,
        areaKm2: attr.areaKm2 ?? Number(multiPolygonAreaKm2(f.polygons).toFixed(2)),
        density: attr.density ?? 0,
        centroid: attr.centroid ? [attr.centroid.lng, attr.centroid.lat] : polygonLabelPoint(f.polygons),
      },
      polygons: f.polygons,
    });
  }

  // Write `.khb` binary layers across LODs
  const writeKhb = async (name, level, lod, feats, tol, scale) => {
    const simp = feats.map((f) => ({
      meta: f.meta,
      polygons: simplifyMultiPolygon(f.polygons, tol),
    }));
    const bytes = encodeKhb({ level, lod, scale, features: simp });
    const file = join(OUT, `${name}.lod${lod}.khb`);
    await writeFile(file, bytes);
    console.log(`  KHB ${name}.lod${lod}.khb -> ${(bytes.byteLength / 1024).toFixed(1)} KB (${simp.length} features)`);
    return { file: `${name}.lod${lod}.khb`, bytes: bytes.byteLength, count: simp.length, simp };
  };

  await writeKhb("national", "national", 0, nationalFeatures, 0, 100_000);
  await writeKhb("national", "national", 1, nationalFeatures, 0.008, 10_000);
  await writeKhb("national", "national", 2, nationalFeatures, 0.03, 10_000);
  await writeKhb("national", "national", 3, nationalFeatures, 0.08, 1_000);

  await writeKhb("regions", "region", 0, regionFeatures, 0, 100_000);
  const regLod1 = await writeKhb("regions", "region", 1, regionFeatures, 0.005, 10_000);
  await writeKhb("regions", "region", 2, regionFeatures, 0.018, 10_000);
  await writeKhb("regions", "region", 3, regionFeatures, 0.05, 1_000);

  await writeKhb("provinces", "province", 0, provinceFeatures, 0, 100_000);
  const provLod1 = await writeKhb("provinces", "province", 1, provinceFeatures, 0.004, 10_000);
  await writeKhb("provinces", "province", 2, provinceFeatures, 0.015, 10_000);
  await writeKhb("provinces", "province", 3, provinceFeatures, 0.04, 1_000);

  await writeKhb("communes", "commune", 1, communeFeatures, 0.0025, 10_000);
  await writeKhb("communes", "commune", 2, communeFeatures, 0.01, 10_000);

  await writeKhb("arrondissements", "arrondissement", 0, arrFeatures, 0, 100_000);
  await writeKhb("arrondissements", "arrondissement", 1, arrFeatures, 0.001, 10_000);

  // Write clean GeoJSON for regions & provinces (LOD1) for GIS / geo-audit / docs
  const regGeo = JSON.stringify(toGeoJsonFC("region", regLod1.simp));
  const provGeo = JSON.stringify(toGeoJsonFC("province", provLod1.simp));
  await writeFile(join(OUT, "regions.geojson"), regGeo, "utf8");
  await writeFile(join(OUT, "provinces.geojson"), provGeo, "utf8");
  console.log(`  GEOJSON regions.geojson -> ${(regGeo.length / 1024).toFixed(1)} KB`);
  console.log(`  GEOJSON provinces.geojson -> ${(provGeo.length / 1024).toFixed(1)} KB`);

  // Write compact unified gazetteer index for @kharta/search & Python SDK
  const gazetteer = [];
  for (const r of regionFeatures) {
    gazetteer.push({
      code: r.meta.code,
      level: "region",
      fr: r.meta.name.fr,
      ar: r.meta.name.ar,
      ...(r.meta.name.zgh ? { zgh: r.meta.name.zgh } : {}),
      pop: r.meta.population2024 ?? 0,
      centroid: r.meta.centroid,
      bbox: multiPolygonBBox(r.polygons),
      ...(r.meta.aliases ? { aliases: r.meta.aliases } : {}),
    });
  }
  for (const p of provinceFeatures) {
    gazetteer.push({
      code: p.meta.code,
      level: "province",
      fr: p.meta.name.fr,
      ar: p.meta.name.ar,
      parentRegion: p.meta.parentRegion,
      type: p.meta.type,
      pop: p.meta.population2024 ?? 0,
      centroid: p.meta.centroid,
      bbox: multiPolygonBBox(p.polygons),
    });
  }
  for (const c of communeFeatures) {
    gazetteer.push({
      code: c.meta.code,
      level: "commune",
      fr: c.meta.name.fr,
      ar: c.meta.name.ar,
      ...(c.meta.name.zgh ? { zgh: c.meta.name.zgh } : {}),
      parentRegion: c.meta.parentRegion,
      parentProvince: c.meta.parentProvince,
      type: c.meta.type,
      pop: c.meta.population2024 ?? 0,
      centroid: c.meta.centroid,
      bbox: multiPolygonBBox(c.polygons),
      ...(c.meta.postcodes?.length ? { postcodes: c.meta.postcodes } : {}),
      ...(c.meta.aliases ? { aliases: c.meta.aliases } : {}),
    });
  }
  for (const a of arrFeatures) {
    gazetteer.push({
      code: a.meta.code,
      level: "arrondissement",
      fr: a.meta.name.fr,
      ar: a.meta.name.ar,
      parentRegion: a.meta.parentRegion,
      parentProvince: a.meta.parentProvince,
      parentCommune: a.meta.parentCommune,
      pop: a.meta.population2024 ?? 0,
      centroid: a.meta.centroid,
      bbox: multiPolygonBBox(a.polygons),
    });
  }
  // Track the single missing-geometry commune honestly inside gazetteer
  const geomCodes = new Set(communeFeatures.map((c) => c.meta.code));
  for (const c of communesAttr) {
    if (!geomCodes.has(c.code)) {
      gazetteer.push({
        code: c.code,
        level: "commune",
        fr: c.name.fr,
        ar: c.name.ar,
        parentRegion: c.parents.region,
        parentProvince: c.parents.province,
        type: c.type,
        pop: c.population?.["2024"]?.total ?? 0,
        geometryMissing: true,
      });
    }
  }

  const gazStr = JSON.stringify(gazetteer);
  await writeFile(join(OUT, "gazetteer.json"), gazStr, "utf8");
  console.log(`  JSON gazetteer.json -> ${(gazStr.length / 1024).toFixed(1)} KB (${gazetteer.length} entries)`);

  // Derive region-level & province-level adjacency from commune adjacency pairs
  const regAdj = new Map();
  const provAdj = new Map();
  const addAdj = (m, a, b) => {
    if (!a || !b || a === b) return;
    if (!m.has(a)) m.set(a, new Set());
    if (!m.has(b)) m.set(b, new Set());
    m.get(a).add(b);
    m.get(b).add(a);
  };
  for (const entry of adjacencyRaw) {
    const a = communeAttrByCode.get(entry.code);
    if (!a) continue;
    for (const n of entry.neighbours ?? []) {
      const b = communeAttrByCode.get(n.code);
      if (!b) continue;
      addAdj(regAdj, a.parents.region, b.parents.region);
      addAdj(provAdj, a.parents.province, b.parents.province);
    }
  }
  const adjObj = {
    regions: Object.fromEntries([...regAdj.entries()].sort().map(([k, v]) => [k, [...v].sort()])),
    provinces: Object.fromEntries([...provAdj.entries()].sort().map(([k, v]) => [k, [...v].sort()])),
  };
  await writeFile(join(OUT, "adjacency.json"), JSON.stringify(adjObj, null, 2), "utf8");
  await writeFile(join(OUT, "postcodes.json"), JSON.stringify(postcodesRaw.postcodes), "utf8");
  console.log("[kharta:compile] DONE.");
}

main().catch((err) => {
  console.error("[kharta:compile] FAILED:", err);
  process.exit(1);
});
