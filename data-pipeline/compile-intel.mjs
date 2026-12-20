import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const RAW = join(__dirname, "raw");
const OUT = join(__dirname, "..", "packages", "data-intel", "data");
const readJson = async (rel) => JSON.parse(await readFile(join(RAW, rel), "utf8"));

async function main() {
  await mkdir(OUT, { recursive: true });

  const [econNat, econReg, econProv, housNat, housReg, housProv, ind24Nat, ind24Reg, ind14Reg, crosswalk, nbRaw] =
    await Promise.all([
      readJson("data/v1/economy/national.json"),
      readJson("data/v1/economy/regions.json"),
      readJson("data/v1/economy/provinces.json"),
      readJson("data/v1/housing/national.json"),
      readJson("data/v1/housing/regions.json"),
      readJson("data/v1/housing/provinces.json"),
      readJson("data/v1/indicators/national.json"),
      readJson("data/v1/indicators/regions.json"),
      readJson("data/v1/indicators/2014/regions.json"),
      readJson("data/v1/crosswalk/2014-2024.json"),
      readJson("api/data/neighbourhoods.json"),
    ]);

  const ind14ByCode = new Map(ind14Reg.map((r) => [r.code, r]));
  const econByCode = new Map(econReg.map((r) => [r.code, r]));
  const housByCode = new Map(housReg.map((r) => [r.code, r]));

  const regionsIntel = ind24Reg.map((r) => {
    const a = r.people?.total?.all ?? {};
    const h = r.households?.total ?? {};
    const r14 = ind14ByCode.get(r.code);
    const pop24 = a.population?.legal ?? 0;
    const pop14 = r14?.people?.total?.all?.population?.legal ?? 0;
    const growthPct = pop14 > 0 ? Number((((pop24 - pop14) / pop14) * 100).toFixed(2)) : 0;
    const ec = econByCode.get(r.code)?.topics ?? {};
    const ho = housByCode.get(r.code)?.topics ?? {};

    return {
      code: r.code,
      name: r.name,
      population2024: pop24,
      population2014: pop14,
      growthPct,
      sex: a.sex ?? {},
      education: a.education ?? {},
      illiteracyRate10Plus: a.illiteracy?.rate10Plus ?? null,
      illiteracyRate15Plus: a.illiteracy?.rate15Plus ?? null,
      activityRate: a.labour?.activityRate ?? null,
      unemploymentRate: a.labour?.unemploymentRate ?? null,
      localLanguages: a.localLanguages ?? {},
      amenities: h.amenities ?? {},
      householdsTotal: h.households?.total ?? null,
      economy: {
        establishmentsTotal: ec.establishments?.total ?? 0,
        businesses: ec.establishments?.business ?? 0,
        jobs: ec.establishments?.jobs ?? 0,
        founded2020Plus: ec.founded?.["2020+"] ?? 0,
        sector: ec.sector ?? {},
        size: ec.size ?? {},
      },
      housing: {
        dwellingsTotal: ho.dwellings?.total ?? 0,
        deficitRate: ho.dwellings?.deficitRate ?? 0,
        occupiedPct: ho.occupancy?.occupied ?? 0,
        vacantPct: ho.occupancy?.vacant ?? 0,
        seasonalPct: ho.occupancy?.seasonal ?? 0,
        type: ho.type ?? {},
      },
    };
  });

  // Compact province economy & housing records (75 primary provinces/prefectures + 8 Casa sub-prefectures)
  const housProvByCode = new Map(housProv.map((p) => [p.code, p]));
  const provincesIntel = econProv.map((p) => {
    const ec = p.topics ?? {};
    const ho = housProvByCode.get(p.code)?.topics ?? {};
    return {
      code: p.code,
      name: p.name,
      establishmentsTotal: ec.establishments?.total ?? 0,
      businesses: ec.establishments?.business ?? 0,
      jobs: ec.establishments?.jobs ?? 0,
      founded2020Plus: ec.founded?.["2020+"] ?? 0,
      industry: ec.sector?.industry ?? 0,
      commerce: ec.sector?.commerce ?? 0,
      services: ec.sector?.services ?? 0,
      dwellingsTotal: ho.dwellings?.total ?? 0,
      deficitRate: ho.dwellings?.deficitRate ?? 0,
    };
  });

  const nA = ind24Nat?.people?.total?.all ?? {};
  const nH = ind24Nat?.households?.total ?? {};
  const nationalIntel = {
    population2024: nA.population?.legal ?? 0,
    sex: nA.sex ?? {},
    illiteracyRate10Plus: nA.illiteracy?.rate10Plus ?? null,
    activityRate: nA.labour?.activityRate ?? null,
    unemploymentRate: nA.labour?.unemploymentRate ?? null,
    localLanguages: nA.localLanguages ?? {},
    amenities: nH.amenities ?? {},
    economy: econNat?.topics ?? {},
    housing: housNat?.topics ?? {},
  };

  await writeFile(join(OUT, "national-intel.json"), JSON.stringify(nationalIntel), "utf8");
  await writeFile(join(OUT, "regions-intel.json"), JSON.stringify(regionsIntel), "utf8");
  await writeFile(join(OUT, "provinces-intel.json"), JSON.stringify(provincesIntel), "utf8");
  await writeFile(join(OUT, "crosswalk-2014-2024.json"), JSON.stringify(crosswalk), "utf8");
  await writeFile(join(OUT, "neighbourhoods.json"), JSON.stringify(nbRaw.places), "utf8");

  console.log(
    `[kharta:compile-intel] DONE — ${regionsIntel.length} regions, ${provincesIntel.length} provinces, ${crosswalk.length} crosswalk rows, ${nbRaw.places.length} neighbourhoods.`
  );
}

main().catch((err) => {
  console.error("[kharta:compile-intel] FAILED:", err);
  process.exit(1);
});
