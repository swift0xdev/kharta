import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const RAW_DIR = join(__dirname, "raw");
const OUT_DIR = join(__dirname, "..", "packages", "data-intel", "data");
const REPO = "zkousama/morocco-communes";
const PINNED_SHA = "4ec363333fea43e712820e20f59532bac5df0b07";
const BASE_URL = `https://raw.githubusercontent.com/${REPO}/${PINNED_SHA}`;

const ASSETS = [
  { path: "data/v1/indicators/provinces.json", license: "HCP-2024/MIT" },
  { path: "data/v1/economy/communes.json", license: "HCP-2024/MIT" },
  { path: "data/v1/housing/communes.json", license: "HCP-2024/MIT" },
  { path: "data/v1/indicators/fields.json", license: "HCP-2024/MIT" },
];

async function fetchOne(a) {
  const url = `${BASE_URL}/${a.path}`;
  const res = await fetch(url, { headers: { "User-Agent": "kharta-pipeline/0.3" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const sha256 = createHash("sha256").update(buf).digest("hex");
  const out = join(RAW_DIR, a.path);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, buf);
  console.log(`  OK  ${a.path} (${buf.byteLength.toLocaleString()} B) sha256=${sha256.slice(0, 12)}`);
  return { path: a.path, url, license: a.license, bytes: buf.byteLength, sha256 };
}

async function main() {
  const manifest = [];
  for (const a of ASSETS) manifest.push(await fetchOne(a));
  await writeFile(join(__dirname, "manifest-v3.json"), JSON.stringify({ pinnedCommit: PINNED_SHA, assets: manifest }, null, 2) + "\n", "utf8");

  // Compile compact province RGPH 2024 indicators + commune economy/housing snapshots
  const indProv = JSON.parse(await readFile(join(RAW_DIR, "data/v1/indicators/provinces.json"), "utf8"));
  const econCom = JSON.parse(await readFile(join(RAW_DIR, "data/v1/economy/communes.json"), "utf8"));
  const housCom = JSON.parse(await readFile(join(RAW_DIR, "data/v1/housing/communes.json"), "utf8"));

  const provIndicators = indProv.map((p) => {
    const a = p.people?.total?.all ?? {};
    const h = p.households?.total ?? {};
    return {
      code: p.code,
      name: p.name,
      population2024: a.population?.legal ?? 0,
      sex: a.sex ?? {},
      illiteracyRate10Plus: a.illiteracy?.rate10Plus ?? null,
      activityRate: a.labour?.activityRate ?? null,
      unemploymentRate: a.labour?.unemploymentRate ?? null,
      higherEdPct: a.education?.higher ?? null,
      localLanguages: a.localLanguages ?? {},
      runningWaterPct: h.amenities?.runningWater ?? null,
      electricityPct: h.amenities?.electricity ?? null,
    };
  });

  const housByCode = new Map(housCom.map((c) => [c.code, c.topics ?? {}]));
  const communeIntel = econCom.map((c) => {
    const ec = c.topics ?? {};
    const ho = housByCode.get(c.code) ?? {};
    return {
      code: c.code,
      name: c.name,
      establishments: ec.establishments?.total ?? 0,
      businesses: ec.establishments?.business ?? 0,
      jobs: ec.establishments?.jobs ?? 0,
      founded2020Plus: ec.founded?.["2020+"] ?? 0,
      industry: ec.sector?.industry ?? 0,
      commerce: ec.sector?.commerce ?? 0,
      services: ec.sector?.services ?? 0,
      construction: ec.sector?.construction ?? 0,
      dwellings: ho.dwellings?.total ?? 0,
      deficitRate: ho.dwellings?.deficitRate ?? null,
    };
  });

  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(join(OUT_DIR, "provinces-indicators.json"), JSON.stringify(provIndicators), "utf8");
  await writeFile(join(OUT_DIR, "communes-intel.json"), JSON.stringify(communeIntel), "utf8");
  console.log(`[kharta:v3-intel] DONE — ${provIndicators.length} provinces, ${communeIntel.length} communes.`);
}

main().catch((err) => {
  console.error("[kharta:v3-intel] FAILED:", err);
  process.exit(1);
});
