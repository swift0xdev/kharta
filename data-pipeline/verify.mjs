import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { decodeKhb, multiPolygonBBox, ringSignedArea } from "../packages/core/dist/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA = join(__dirname, "..", "packages", "data", "data");

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`VERIFY FAIL: ${msg}`);
  }
}

async function loadKhb(name) {
  const bytes = new Uint8Array(await readFile(join(DATA, name)));
  return decodeKhb(bytes);
}

async function main() {
  const national = await loadKhb("national.lod0.khb");
  const regions = await loadKhb("regions.lod0.khb");
  const provinces = await loadKhb("provinces.lod0.khb");
  const communes = await loadKhb("communes.lod1.khb");
  const arrond = await loadKhb("arrondissements.lod0.khb");

  assert(national.features.length === 1, `Expected 1 national feature, got ${national.features.length}`);
  assert(regions.features.length === 12, `Expected 12 regions, got ${regions.features.length}`);
  assert(provinces.features.length === 75, `Expected 75 provinces/prefectures, got ${provinces.features.length}`);
  assert(communes.features.length === 1502, `Expected 1502 commune geometries, got ${communes.features.length}`);
  assert(arrond.features.length === 41, `Expected 41 arrondissements, got ${arrond.features.length}`);

  // Verify full national territory extent (Tangier ~35.9°N down to Lagouira ~20.77°N)
  const natBox = multiPolygonBBox(national.features[0].polygons);
  assert(natBox[0] < -17.0, `Western extent too short: ${natBox[0]}`);
  assert(natBox[1] < 21.0, `Southern extent too short: ${natBox[1]}`);
  assert(natBox[2] > -1.05, `Eastern extent too short: ${natBox[2]}`);
  assert(natBox[3] > 35.8, `Northern extent too short: ${natBox[3]}`);

  // Verify ring closure & RFC 7946 winding across all layers
  for (const [label, layer] of [
    ["national", national],
    ["regions", regions],
    ["provinces", provinces],
    ["communes", communes],
    ["arrondissements", arrond],
  ]) {
    for (const f of layer.features) {
      assert(f.polygons.length > 0, `${label}/${f.meta.code} has no polygons`);
      for (const poly of f.polygons) {
        assert(poly.length > 0, `${label}/${f.meta.code} has empty polygon`);
        for (let r = 0; r < poly.length; r++) {
          const ring = poly[r];
          assert(ring.length >= 4, `${label}/${f.meta.code} ring ${r} has <4 points`);
          const first = ring[0];
          const last = ring[ring.length - 1];
          assert(
            Math.abs(first[0] - last[0]) < 1e-6 && Math.abs(first[1] - last[1]) < 1e-6,
            `${label}/${f.meta.code} ring ${r} not closed`
          );
          const sa = ringSignedArea(ring);
          if (r === 0) assert(sa >= 0, `${label}/${f.meta.code} outer ring not CCW`);
          else assert(sa <= 0, `${label}/${f.meta.code} hole ring not CW`);
        }
      }
    }
  }

  // Verify area conservation between dissolved regions and constituent communes
  const sumCommuneAreaByReg = new Map();
  for (const c of communes.features) {
    const k = c.meta.parentRegion;
    sumCommuneAreaByReg.set(k, (sumCommuneAreaByReg.get(k) ?? 0) + (c.meta.areaKm2 ?? 0));
  }
  console.log("=== REGION AREA CONSERVATION CHECK ===");
  for (const r of regions.features) {
    const regArea = r.meta.areaKm2 ?? 0;
    const comSum = sumCommuneAreaByReg.get(r.meta.code) ?? 0;
    const diffPct = Math.abs(regArea - comSum) / (comSum || 1) * 100;
    console.log(
      `  ${r.meta.code} ${r.meta.name.fr.padEnd(28)} dissolved=${regArea.toFixed(1).padStart(9)} km²  sum=${comSum.toFixed(1).padStart(9)} km²  diff=${diffPct.toFixed(3)}%`
    );
    assert(diffPct < 0.5, `Region ${r.meta.code} area mismatch: ${diffPct.toFixed(3)}%`);
  }

  console.log(
    `[kharta:verify] PASS — national bbox=[${natBox.map((n) => n.toFixed(3)).join(", ")}], area=${national.features[0].meta.areaKm2} km², pop=${national.features[0].meta.population2024.toLocaleString()}`
  );
}

main().catch((err) => {
  console.error("[kharta:verify]", err.message);
  process.exit(1);
});
