import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const RAW_DIR = join(__dirname, "raw");
const MANIFEST_PATH = join(__dirname, "manifest-intel.json");

const REPO = "zkousama/morocco-communes";
const PINNED_SHA = "4ec363333fea43e712820e20f59532bac5df0b07";
const BASE_URL = `https://raw.githubusercontent.com/${REPO}/${PINNED_SHA}`;

const INTEL_ASSETS = [
  { path: "data/v1/economy/national.json", category: "economy", license: "HCP-2024/MIT" },
  { path: "data/v1/economy/regions.json", category: "economy", license: "HCP-2024/MIT" },
  { path: "data/v1/economy/provinces.json", category: "economy", license: "HCP-2024/MIT" },
  { path: "data/v1/housing/national.json", category: "housing", license: "HCP-2024/MIT" },
  { path: "data/v1/housing/regions.json", category: "housing", license: "HCP-2024/MIT" },
  { path: "data/v1/housing/provinces.json", category: "housing", license: "HCP-2024/MIT" },
  { path: "data/v1/indicators/national.json", category: "indicators-2024", license: "HCP-2024/MIT" },
  { path: "data/v1/indicators/regions.json", category: "indicators-2024", license: "HCP-2024/MIT" },
  { path: "data/v1/indicators/2014/national.json", category: "indicators-2014", license: "HCP-2014/MIT" },
  { path: "data/v1/indicators/2014/regions.json", category: "indicators-2014", license: "HCP-2014/MIT" },
  { path: "data/v1/crosswalk/2014-2024.json", category: "crosswalk", license: "HCP/MIT" },
  { path: "api/data/neighbourhoods.json", category: "neighbourhoods", license: "ODbL-1.0" },
];

async function fetchOne(asset) {
  const url = `${BASE_URL}/${asset.path}`;
  const res = await fetch(url, { headers: { "User-Agent": "kharta-pipeline/0.2" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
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
  console.log(`[kharta:fetch-intel] Fetching ${INTEL_ASSETS.length} pinned RGPH/economy/housing assets...`);
  const assets = [];
  for (const asset of INTEL_ASSETS) {
    const meta = await fetchOne(asset);
    assets.push(meta);
    console.log(`  OK  ${meta.path} (${meta.bytes.toLocaleString()} B) sha256=${meta.sha256.slice(0, 12)}`);
  }
  const totalBytes = assets.reduce((s, a) => s + a.bytes, 0);
  await writeFile(
    MANIFEST_PATH,
    JSON.stringify({ schema: "kharta-intel-manifest-v1", pinnedCommit: PINNED_SHA, fetchedAt: startedAt, totalBytes, assets }, null, 2) + "\n",
    "utf8"
  );
  console.log(`[kharta:fetch-intel] Wrote ${MANIFEST_PATH} (${(totalBytes / 1024 / 1024).toFixed(2)} MB).`);
}

main().catch((err) => {
  console.error("[kharta:fetch-intel] FAILED:", err);
  process.exit(1);
});
