import { loadGazetteer, loadPostcodes } from "@kharta/data";
import {
  loadCommunesIntel,
  loadCrosswalk,
  loadNeighbourhoods,
  loadProvincesIndicators,
  loadProvincesIntel,
  loadRegionsIntel,
} from "@kharta/data-intel";
import type { SqlDatabase, SqlRow } from "./executor.js";

export * from "./lexer.js";
export * from "./parser.js";
export * from "./executor.js";

let dbCache: Promise<SqlDatabase> | null = null;

/** Load all verified Kharta Morocco tables into an in-memory queryable SQL database. */
export function loadMoroccoSqlDatabase(): Promise<SqlDatabase> {
  if (!dbCache) {
    dbCache = (async () => {
      const [regs, provEcon, provInd, coms, gaz, nb, cw, postcodes] = await Promise.all([
        loadRegionsIntel(),
        loadProvincesIntel(),
        loadProvincesIndicators(),
        loadCommunesIntel(),
        loadGazetteer(),
        loadNeighbourhoods(),
        loadCrosswalk(),
        loadPostcodes(),
      ]);

      const regCentroid = new Map(
        gaz.filter((g) => g.level === "region").map((g) => [g.code, g.centroid])
      );
      const provCentroid = new Map(
        gaz.filter((g) => g.level === "province").map((g) => [g.code, g.centroid])
      );
      const comCentroid = new Map(
        gaz.filter((g) => g.level === "commune").map((g) => [g.code, g.centroid])
      );
      const provEconByCode = new Map(provEcon.map((p) => [p.code, p]));

      const regions: SqlRow[] = regs.map((r) => {
        const c = regCentroid.get(r.code);
        return {
          code: r.code,
          fr: r.name.fr,
          ar: r.name.ar,
          population2024: r.population2024,
          population2014: r.population2014,
          growthPct: r.growthPct,
          illiteracyRate10Plus: r.illiteracyRate10Plus,
          activityRate: r.activityRate,
          unemploymentRate: r.unemploymentRate,
          businesses: r.economy.businesses,
          jobs: r.economy.jobs,
          founded2020Plus: r.economy.founded2020Plus,
          industry: r.economy.sector.industry ?? 0,
          commerce: r.economy.sector.commerce ?? 0,
          services: r.economy.sector.services ?? 0,
          dwellings: r.housing.dwellingsTotal,
          deficitRate: r.housing.deficitRate,
          darija: r.localLanguages.darija ?? 0,
          tachelhit: r.localLanguages.tachelhit ?? 0,
          tamazight: r.localLanguages.tamazight ?? 0,
          tarifit: r.localLanguages.tarifit ?? 0,
          hassania: r.localLanguages.hassania ?? 0,
          runningWater: r.amenities.runningWater ?? 0,
          electricity: r.amenities.electricity ?? 0,
          lon: c?.[0] ?? null,
          lat: c?.[1] ?? null,
        };
      });

      const provinces: SqlRow[] = provInd.map((p) => {
        const ec = provEconByCode.get(p.code);
        const c = provCentroid.get(p.code);
        return {
          code: p.code,
          regionCode: p.code.slice(0, 2),
          fr: p.name.fr,
          ar: p.name.ar,
          population2024: p.population2024,
          illiteracyRate10Plus: p.illiteracyRate10Plus,
          unemploymentRate: p.unemploymentRate,
          higherEdPct: p.higherEdPct,
          businesses: ec?.businesses ?? 0,
          jobs: ec?.jobs ?? 0,
          dwellings: ec?.dwellingsTotal ?? 0,
          deficitRate: ec?.deficitRate ?? null,
          darija: p.localLanguages.darija ?? 0,
          tachelhit: p.localLanguages.tachelhit ?? 0,
          tamazight: p.localLanguages.tamazight ?? 0,
          tarifit: p.localLanguages.tarifit ?? 0,
          hassania: p.localLanguages.hassania ?? 0,
          lon: c?.[0] ?? null,
          lat: c?.[1] ?? null,
        };
      });

      const communes: SqlRow[] = coms.map((c) => {
        const pt = comCentroid.get(c.code);
        return {
          code: c.code,
          regionCode: c.code.slice(0, 2),
          provinceCode: c.code.slice(0, 6),
          fr: c.name.fr,
          ar: c.name.ar,
          establishments: c.establishments,
          businesses: c.businesses,
          jobs: c.jobs,
          founded2020Plus: c.founded2020Plus,
          industry: c.industry,
          commerce: c.commerce,
          services: c.services,
          construction: c.construction,
          dwellings: c.dwellings,
          deficitRate: c.deficitRate,
          lon: pt?.[0] ?? null,
          lat: pt?.[1] ?? null,
        };
      });

      const neighbourhoods: SqlRow[] = nb.map(([name, nameAr, communeCode, source]) => ({
        name,
        nameAr,
        communeCode,
        source,
      }));

      const postcodesRows: SqlRow[] = postcodes.map(([postcode, communeCode, labels]) => ({
        postcode,
        communeCode,
        labels: labels.join(", "),
      }));

      const crosswalkRows: SqlRow[] = cw.map((row) => ({ ...row }));

      return {
        regions,
        provinces,
        communes,
        neighbourhoods,
        postcodes: postcodesRows,
        crosswalk: crosswalkRows,
      };
    })();
  }
  return dbCache;
}
