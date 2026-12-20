import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const RAW_DIR = join(__dirname, "raw");
const MANIFEST_PATH = join(__dirname, "manifest.json");

const REPO = "zkousama/morocco-communes";
const PINNED_SHA = "4ec363333fea43e712820e20f59532bac5df0b07";
const BASE_URL = `https://raw.githubusercontent.com/${REPO}/${PINNED_SHA}`;

const ASSETS = [
  { path: "LICENSE", category: "license", license: "MIT" },
  { path: "data/v1/geometry/LICENSE", category: "license", license: "ODbL-1.0" },
  { path: "data/v1/attributes/regions.json", category: "attributes", license: "HCP-2024/MIT" },
  { path: "data/v1/attributes/provinces.json", category: "attributes", license: "HCP-2024/MIT" },
  { path: "data/v1/attributes/communes.json", category: "attributes", license: "HCP-2024/MIT+ODbL-fields" },
  { path: "data/v1/attributes/cercles.json", category: "attributes", license: "HCP-2024/MIT" },
  { path: "data/v1/attributes/arrondissements.json", category: "attributes", license: "HCP-2024/MIT+ODbL-fields" },
  { path: "data/v1/geometry/adjacency.json", category: "geometry", license: "ODbL-1.0" },
  { path: "data/v1/geometry/arrondissements.topojson", category: "geometry", license: "ODbL-1.0" },
  { path: "api/data/postcodes.json", category: "postcodes", license: "ODbL-1.0" },
  ...Array.from({ length: 12 }, (_, i) => ({
    path: `data/v1/geometry/${String(i + 1).padStart(2, "0")}.topojson`,
    category: "geometry",
    license: "ODbL-1.0",
  })),
];

async function fetchOne(asset) {
  const url = `${BASE_URL}/${asset.path}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "kharta-pipeline/0.1" },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const sha256 = createHash("sha256").update(buf).digest("hex");
  const outPath = join(RAW_DIR, asset.path);
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, buf);
  return {
    path: asset.path,
    url,
    category: asset.category,
    license: asset.license,
    bytes: buf.byteLength,
    sha256,
  };
}

async function main() {
  const startedAt = new Date().toISOString();
  console.log(`[kharta:fetch] Fetching ${ASSETS.length} verified assets from ${REPO}@${PINNED_SHA.slice(0, 12)}...`);
  const entries = [];
  for (const asset of ASSETS) {
    const meta = await fetchOne(asset);
    entries.push(meta);
    console.log(`  OK  ${meta.path} (${meta.bytes.toLocaleString()} B) sha256=${meta.sha256.slice(0, 12)}`);
  }

  const totalBytes = entries.reduce((sum, e) => sum + e.bytes, 0);
  const manifest = {
    schema: "kharta-manifest-v1",
    upstreamRepo: `https://github.com/${REPO}`,
    pinnedCommit: PINNED_SHA,
    fetchedAt: startedAt,
    totalFiles: entries.length,
    totalBytes,
    assets: entries,
  };
  await writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  console.log(`[kharta:fetch] Wrote ${MANIFEST_PATH} (${entries.length} files, ${(totalBytes / 1024 / 1024).toFixed(2)} MB).`);
}

main().catch((err) => {
  console.error("[kharta:fetch] FAILED:", err);
  process.exit(1);
});
