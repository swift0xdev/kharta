#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";
import {
  decodeKhb,
  pointInMultiPolygon,
  StaticRTree,
  type ProjectionId,
} from "@kharta/core";
import {
  loadAdjacency,
  loadArrondissements,
  loadCommunes,
  loadNational,
  loadProvinces,
  loadRegions,
  readLayerBytes,
} from "@kharta/data";
import {
  buildRegionMetricMap,
  loadCrosswalk,
  loadNeighbourhoods,
  loadRegionsIntel,
  rankRegionsByMetric,
  searchNeighbourhoods,
  type RegionMetricKey,
} from "@kharta/data-intel";
import { createDefaultSearchIndex } from "@kharta/search";
import { createDefaultRouter } from "@kharta/routing";
import { gearysC, getisOrdGiStar, giniCoefficient, hhiIndex, moransI } from "@kharta/spatial";
import { layerToKml, layerToPostGisSql, layerToTopoJson, routeToGpx, writeCsv } from "@kharta/formats";
import {
  madToFrenchWords,
  parseMoroccanPhone,
  redactPII,
  validateCin,
  validateIce,
  validateMoroccanIban,
  validateRib,
} from "@kharta/ma-standards";
import {
  renderBivariateSvg,
  renderSmallMultiplesSvg,
  renderSvg,
  type ThemeId,
} from "@kharta/renderer-svg";
import { auditMoroccoGeoJson, toSarif } from "@kharta/geo-audit";
import { executeSql, formatSqlResult, loadMoroccoSqlDatabase } from "@kharta/sql-engine";
import { arabicToArabizi, arabiziToArabic, classifyCodIntent, detectMoroccanLanguage, parseMoroccanAddress, tifinaghToLatin } from "@kharta/nlp-darija";
import { computeInvoiceTotals, simulateCodEconomics, type InvoiceLineInput } from "@kharta/morocco-finance";
import { buildZelligeRosette, exportZelligeDxf, exportZelligeGlsl, exportZelligeObj, exportZelligeSvg, type SymmetryFold, type ZelligePaletteId } from "@kharta/zellige";
import { renderBarChart } from "@kharta/charts";
import { renderMoroccanInvoiceHtml } from "@kharta/rtl-pdf";
import {
  decodeMoroccanPlate,
  findBankByCode,
  findBanksByQuery,
  getOperatorUssd,
  resolvePhoneDetailed,
  searchDirectory,
} from "@kharta/ma-directory";
import { formatIntelAscii, formatIntelMarkdown, omniLookup, scanTextIntelligence } from "@kharta/intel-lookup";
import { compareCarrierQuotes, findCityProfileLoose, optimizeDeliveryRoute, type DeliveryStop } from "@kharta/logistics";
import { formatHijriLabel, getMoroccanHolidays, gregorianToHijri, parseIsoDate } from "@kharta/calendar-ma";
import {
  buildComplianceCalendar,
  compareMoroccanRegimes,
  computeAcquisitionCosts,
  computeAutoEntrepreneurTax,
  computePayroll,
  computeTpiResaleTax,
  solveGrossFromNet,
  type FiscalYearPackId,
} from "@kharta/tax-law-ma";
import {
  ADM_TOLL_SEGMENTS,
  ONCF_CORRIDOR_SCHEDULES,
  compareMobilityOptions,
  computeReachableHubs,
  findMultiModalRoute,
  generateCorridorDepartures,
  sumHighwayTolls,
  type RouteObjective,
  type VehicleClass,
} from "@kharta/transport-ma";
import {
  analyzeToponymEtymology,
  deduplicateAddresses,
  searchFullDarijaLexicon,
  searchMoroccanProverbs,
} from "@kharta/darija-corpus";
import {
  computeMonthlySolarCurve,
  estimateSolarPvYield,
  estimateWindFarmYield,
  optimizeWarehouseHubs,
} from "@kharta/geo-sim";
import {
  MOROCCO_PROVINCES_75,
  buildMoroccoKnowledgeGraph,
  findEducation,
  findGraphPath,
  findInfrastructure,
  findNatureLandmarks,
} from "@kharta/ma-open-data";
import {
  diffMoroccoGeoJson,
  diffReportToSarif,
  exportMapLibreStyle,
  formatDiffSummaryTable,
  type MapStyleThemeId,
} from "@kharta/wasm-bridge";

function flagValue(args: string[], name: string): string | undefined {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) return undefined;
  return args[idx + 1];
}

function hasFlag(args: string[], name: string): boolean {
  return args.includes(name);
}

async function getLayer(name: string, lod: number) {
  switch (name) {
    case "national": return loadNational(lod as 0 | 1 | 2 | 3);
    case "regions":
    case "region": return loadRegions(lod as 0 | 1 | 2 | 3);
    case "provinces":
    case "province": return loadProvinces(lod as 0 | 1 | 2 | 3);
    case "communes":
    case "commune": return loadCommunes((lod >= 2 ? 2 : 1) as 1 | 2);
    case "arrondissements":
    case "arrondissement": return loadArrondissements((lod === 0 ? 0 : 1) as 0 | 1);
    default: throw new Error(`Unknown layer "${name}".`);
  }
}

function parseStrictNum(raw: string | undefined, fallback: number, name: string): number {
  if (raw === undefined) return fallback;
  if (raw.trim() === "" || !Number.isFinite(Number(raw))) {
    throw new Error(`Invalid numeric value for ${name}: "${raw}".`);
  }
  return Number(raw);
}

function positionalArgs(args: string[], valueFlags: readonly string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const tok = args[i]!;
    if (valueFlags.includes(tok)) {
      i += 1;
      continue;
    }
    if (tok.startsWith("--")) continue;
    out.push(tok);
  }
  return out;
}

function usage(): void {
  console.log(`kharta v0.8.0 — Offline Morocco National Platform CLI

Usage:
  kharta lookup <anything> [--format ascii|markdown|json]
  kharta phone-info <+212|06|07|05...> [--ussd]
  kharta plate <12345-أ-26|WW 12345>
  kharta bank <code|name|swift>
  kharta dir <query>
  kharta scan "<text with phones/plates/IDs>"
  kharta holiday [year]
  kharta hijri [YYYY-MM-DD]
  kharta shipping <origin> <dest> [--kg 1.5] [--cod 300] [--fragile]
  kharta tsp <city1,city2,city3,...> [--return]
  kharta payroll <grossMonthlyMad> [--dependents 0] [--year 2026]
  kharta gross-from-net <targetNetMad> [--dependents 0] [--year 2026]
  kharta notary <priceMad> [--kind standard|terrain_nu|social_housing]
  kharta ae-tax <q1,q2,q3,q4> [--activity services|commerce_industry]
  kharta train <from> <to> [--objective fastest|cheapest|lowest_co2]
  kharta toll <A1|A2|A3|A4|A5|A7> [--class 1|2|3]
  kharta optimize-hubs [k=3]
  kharta solar <city> [--kwp 5]
  kharta isochrone <city> [--minutes 120]
  kharta etymology <placeName>
  kharta dedupe-addresses "<addr1>|<addr2>|..."
  kharta uni <query>
  kharta park <query>
  kharta graph <fromNode> <toNode>
  kharta diff <baseline.geojson> <candidate.geojson> [--sarif] [--strict]
  kharta style <zellige|obsidian|atlas|sahara|light|print> [--out style.json]
  kharta doctor
  kharta stats-loc
  kharta geocode <query> [--limit 5]
  kharta neighbourhoods <query> [--limit 10]
  kharta normalize <file.csv> [--column city]
  kharta inspect [regions|provinces|communes|arrondissements|national] [--lod 1]
  kharta route <from> <to> [--optimize distance|time] [--gpx out.gpx]
  kharta matrix <city1,city2,...>
  kharta export <layer> --out <map.svg> [--theme obsidian|zellige|atlas|sahara|light|print] [--lang fr|ar|zgh] [--labels] [--projection albers-morocco|epsg:26191]
  kharta convert <layer> --to kml|sql|topojson|csv --out <file>
  kharta bivariate <xMetric> <yMetric> --out <bivariate.svg>
  kharta poster --out <poster.svg>
  kharta stats <metric>
  kharta growth
  kharta sql "<SELECT ...>" [--format table|markdown|csv|json]
  kharta address "<moroccan address>"
  kharta translit "<text>" [--to ar|latin|arabizi]
  kharta intent "<customer message>"
  kharta detect-lang "<text>"
  kharta cod --leads 500 --price 299 --cogs 75 [--conf 72] [--deliv 68] [--cpl 28] [--fee 35] [--rts 15]
  kharta tva <amountHt> [--rate 20] [--qty 1]
  kharta zellige --fold 8 --palette fez-cobalt --format svg|dxf|obj|glsl [--out file]
  kharta rib <24-digits> | kharta iban <MA...> | kharta ice <15-digits> | kharta cin <id> | kharta phone <+212...> | kharta mad-words <amount>
  kharta pii <text-or-file>
  kharta crosswalk [--limit 10]
  kharta audit <file.geojson> [--sarif] [--strict] [--expect-regions]
  kharta bench
`);
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  const cmd = argv[0];
  const rest = argv.slice(1);

  if (!cmd || cmd === "-h" || cmd === "--help") {
    usage();
    return;
  }

  if (cmd === "geocode") {
    const query = positionalArgs(rest, ["--limit"]).join(" ");
    const limit = Math.max(1, Math.floor(parseStrictNum(flagValue(rest, "--limit"), 5, "--limit")));
    const index = await createDefaultSearchIndex();
    console.log(JSON.stringify(index.search(query, { limit }), null, 2));
    return;
  }

  if (cmd === "neighbourhoods") {
    const query = positionalArgs(rest, ["--limit", "--commune"]).join(" ");
    const limit = Math.max(1, Math.floor(parseStrictNum(flagValue(rest, "--limit"), 10, "--limit")));
    const places = await loadNeighbourhoods();
    console.log(JSON.stringify(searchNeighbourhoods(places, query, { limit }), null, 2));
    return;
  }

  if (cmd === "normalize") {
    const file = rest[0];
    if (!file) throw new Error("Missing CSV path.");
    const colName = flagValue(rest, "--column") ?? "city";
    const text = await readFile(file, "utf8");
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) throw new Error("CSV needs header + at least one row.");
    const headers = lines[0]!.split(",").map((h) => h.trim().toLowerCase());
    const colIdx = headers.indexOf(colName.toLowerCase());
    if (colIdx === -1) throw new Error(`Column "${colName}" not found.`);
    const values = lines.slice(1).map((l) => (l.split(",")[colIdx] ?? "").trim());
    const index = await createDefaultSearchIndex();
    console.log(JSON.stringify(index.normalizeBatch(values), null, 2));
    return;
  }

  if (cmd === "inspect") {
    const name = rest[0] && !rest[0].startsWith("--") ? rest[0] : "regions";
    const lod = Number(flagValue(rest, "--lod") ?? 1);
    const layer = await getLayer(name, lod);
    console.log(JSON.stringify({ level: layer.level, lod: layer.lod, scale: layer.scale, featureCount: layer.features.length, sample: layer.features.slice(0, 5).map((f) => ({ code: f.meta.code, name: f.meta.name, population2024: f.meta.population2024, areaKm2: f.meta.areaKm2 })) }, null, 2));
    return;
  }

  if (cmd === "route") {
    const pos = rest.filter((a) => !a.startsWith("--") && a !== "distance" && a !== "time" && !a.endsWith(".gpx"));
    if (pos.length < 2) throw new Error("Usage: kharta route <from> <to>");
    const optimize = (flagValue(rest, "--optimize") ?? "distance") as "distance" | "time";
    const gpxOut = flagValue(rest, "--gpx");
    const index = await createDefaultSearchIndex();
    const router = await createDefaultRouter();
    const resolveHub = (q: string) => {
      const hits = index.search(q, { limit: 5 });
      for (const h of hits) {
        if (router.getHub(h.entry.code)) return h.entry.code;
        if (h.entry.centroid) {
          const near = router.nearestHub(h.entry.centroid);
          if (near) return near.code;
        }
      }
      throw new Error(`Could not resolve hub for "${q}"`);
    };
    const res = router.route(resolveHub(pos[0]!), resolveHub(pos[1]!), optimize);
    if (gpxOut && res) {
      await writeFile(gpxOut, routeToGpx(res.path.map((h) => ({ coord: h.coord, name: h.name })), `${res.origin.name} → ${res.destination.name}`), "utf8");
    }
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (cmd === "matrix") {
    const listArg = rest[0];
    if (!listArg) throw new Error("Usage: kharta matrix <city1,city2,...>");
    const index = await createDefaultSearchIndex();
    const router = await createDefaultRouter();
    const codes = listArg.split(",").map((q) => {
      const hit = index.search(q.trim(), { limit: 3 })[0];
      if (!hit) throw new Error(`Unknown place "${q}"`);
      return router.getHub(hit.entry.code)?.code ?? router.nearestHub(hit.entry.centroid!)!.code;
    });
    console.log(JSON.stringify(router.distanceMatrix(codes), null, 2));
    return;
  }

  if (cmd === "export") {
    const name = rest[0] ?? "regions";
    const out = flagValue(rest, "--out") ?? `${name}.svg`;
    const lod = Number(flagValue(rest, "--lod") ?? 1);
    const theme = (flagValue(rest, "--theme") ?? "obsidian") as ThemeId;
    const lang = (flagValue(rest, "--lang") ?? "fr") as "fr" | "ar" | "zgh";
    const projection = (flagValue(rest, "--projection") ?? "albers-morocco") as ProjectionId;
    const layer = await getLayer(name, lod);
    const values: Record<string, number> = {};
    for (const f of layer.features) if (f.meta.population2024 !== undefined) values[f.meta.code] = f.meta.population2024;
    const svg = renderSvg(layer, { theme, projection, labelLang: lang, showLabels: hasFlag(rest, "--labels"), values, title: `Morocco — ${layer.level}`, subtitle: "RGPH 2024 · Kharta" });
    await writeFile(out, svg, "utf8");
    console.log(`Exported ${out} (${(svg.length / 1024).toFixed(1)} KB)`);
    return;
  }

  if (cmd === "convert") {
    const name = rest[0] ?? "regions";
    const fmt = flagValue(rest, "--to") ?? "kml";
    const out = flagValue(rest, "--out") ?? `${name}.${fmt}`;
    const layer = await getLayer(name, 1);
    let content = "";
    if (fmt === "kml") content = layerToKml(layer);
    else if (fmt === "sql") content = layerToPostGisSql(layer);
    else if (fmt === "topojson") content = JSON.stringify(layerToTopoJson(layer));
    else if (fmt === "csv") {
      content = writeCsv(
        ["code", "fr", "ar", "zgh", "population2024", "areaKm2", "density"],
        layer.features.map((f) => ({
          code: f.meta.code,
          fr: f.meta.name.fr,
          ar: f.meta.name.ar,
          zgh: f.meta.name.zgh ?? "",
          population2024: f.meta.population2024 ?? "",
          areaKm2: f.meta.areaKm2 ?? "",
          density: f.meta.density ?? "",
        })),
        { bom: true }
      );
    } else {
      throw new Error(`Unsupported format "${fmt}". Use kml|sql|topojson|csv.`);
    }
    await writeFile(out, content, "utf8");
    console.log(`Converted ${name} -> ${out} (${(content.length / 1024).toFixed(1)} KB)`);
    return;
  }

  if (cmd === "stats") {
    const metric = (rest[0] ?? "population2024") as RegionMetricKey;
    const [regions, adj] = await Promise.all([loadRegionsIntel(), loadAdjacency()]);
    const valuesMap = buildRegionMetricMap(regions, metric);
    const vals = Object.values(valuesMap);
    console.log(
      JSON.stringify(
        {
          metric,
          gini: giniCoefficient(vals),
          hhi: hhiIndex(vals),
          moransI: moransI(valuesMap, adj.regions),
          gearysC: gearysC(valuesMap, adj.regions),
          hotspots: getisOrdGiStar(valuesMap, adj.regions),
          ranking: rankRegionsByMetric(regions, metric),
        },
        null,
        2
      )
    );
    return;
  }

  if (cmd === "growth") {
    const regions = await loadRegionsIntel();
    console.log(JSON.stringify(rankRegionsByMetric(regions, "growthPct"), null, 2));
    return;
  }

  if (cmd === "bivariate") {
    const xMetric = (rest[0] ?? "growthPct") as RegionMetricKey;
    const yMetric = (rest[1] ?? "businesses") as RegionMetricKey;
    const out = flagValue(rest, "--out") ?? "bivariate.svg";
    const [reg, intel] = await Promise.all([loadRegions(1), loadRegionsIntel()]);
    const svg = renderBivariateSvg(reg, {
      xValues: buildRegionMetricMap(intel, xMetric),
      yValues: buildRegionMetricMap(intel, yMetric),
      xLabel: xMetric,
      yLabel: yMetric,
      title: `Morocco — ${xMetric} × ${yMetric}`,
      theme: (flagValue(rest, "--theme") ?? "zellige") as ThemeId,
      palette: hasFlag(rest, "--zellige") ? "zellige" : "obsidian",
    });
    await writeFile(out, svg, "utf8");
    console.log(`Exported ${out} (${(svg.length / 1024).toFixed(1)} KB)`);
    return;
  }

  if (cmd === "poster") {
    const out = flagValue(rest, "--out") ?? "morocco-poster.svg";
    const [reg, intel] = await Promise.all([loadRegions(1), loadRegionsIntel()]);
    const svg = renderSmallMultiplesSvg(
      reg,
      [
        { title: "Growth 2014→2024 (%)", values: buildRegionMetricMap(intel, "growthPct"), theme: "obsidian" },
        { title: "Businesses (2024)", values: buildRegionMetricMap(intel, "businesses"), theme: "zellige" },
        { title: "Darija Speakers (%)", values: buildRegionMetricMap(intel, "darija"), theme: "atlas" },
        { title: "Tachelhit (%)", values: buildRegionMetricMap(intel, "tachelhit"), theme: "sahara" },
        { title: "Tarifit (%)", values: buildRegionMetricMap(intel, "tarifit"), theme: "obsidian" },
        { title: "Hassaniya (%)", values: buildRegionMetricMap(intel, "hassania"), theme: "zellige" },
      ],
      { cols: 3 }
    );
    await writeFile(out, svg, "utf8");
    console.log(`Exported ${out} (${(svg.length / 1024).toFixed(1)} KB)`);
    return;
  }

  if (cmd === "rib") { console.log(JSON.stringify(validateRib(rest.join(" ")), null, 2)); return; }
  if (cmd === "iban") { console.log(JSON.stringify(validateMoroccanIban(rest.join(" ")), null, 2)); return; }
  if (cmd === "ice") { console.log(JSON.stringify(validateIce(rest.join(" ")), null, 2)); return; }
  if (cmd === "cin") { console.log(JSON.stringify(validateCin(rest.join(" ")), null, 2)); return; }
  if (cmd === "phone") { console.log(JSON.stringify(parseMoroccanPhone(rest.join(" ")), null, 2)); return; }
  if (cmd === "mad-words") { console.log(madToFrenchWords(Number(rest[0] ?? 0))); return; }
  if (cmd === "pii") {
    const raw = rest.join(" ");
    console.log(JSON.stringify(redactPII(raw), null, 2));
    return;
  }
  if (cmd === "crosswalk") {
    const limit = Number(flagValue(rest, "--limit") ?? 10);
    const cw = await loadCrosswalk();
    console.log(JSON.stringify({ total: cw.length, sample: cw.slice(0, limit) }, null, 2));
    return;
  }

  if (cmd === "audit") {
    const file = rest[0];
    if (!file) throw new Error("Usage: kharta audit <file.geojson> [--sarif] [--strict]");
    const parsed = JSON.parse(await readFile(file, "utf8"));
    const report = auditMoroccoGeoJson(parsed, { file, expectRegions: hasFlag(rest, "--expect-regions") });
    console.log(JSON.stringify(hasFlag(rest, "--sarif") ? toSarif([report]) : report, null, 2));
    if (hasFlag(rest, "--strict") && !report.passed) process.exitCode = 1;
    return;
  }

  if (cmd === "bench") {
    const regBytes = await readLayerBytes("regions.lod1.khb");
    const comBytes = await readLayerBytes("communes.lod1.khb");
    let t0 = performance.now();
    const regs = decodeKhb(regBytes);
    const regDecodeMs = performance.now() - t0;
    t0 = performance.now();
    const coms = decodeKhb(comBytes);
    const comDecodeMs = performance.now() - t0;
    const tree = new StaticRTree(coms.features.map((f) => f.bbox));
    const probePts: Array<[number, number]> = [
      [-7.5898, 33.5731], [-6.8498, 34.0209], [-5.8327, 35.7595],
      [-7.9811, 31.6295], [-13.2033, 27.1536], [-15.9399, 23.7152],
    ];
    t0 = performance.now();
    const ITERS = 1000;
    for (let i = 0; i < ITERS; i++) {
      const [lon, lat] = probePts[i % probePts.length]!;
      for (const idx of tree.searchPoint(lon, lat)) {
        const f = coms.features[idx]!;
        if (pointInMultiPolygon(lon, lat, f.polygons, f.bbox)) break;
      }
    }
    const pipAvgUs = ((performance.now() - t0) * 1000) / ITERS;
    const index = await createDefaultSearchIndex();
    const queries = ["casa", "kesh", "l3ayoun", "da5la", "الدار البيضاء", "ⵎⵕⵕⴰⴽⵛ", "tg", "73000", "casablnca", "5nifra"];
    const times: number[] = [];
    for (let i = 0; i < 400; i++) {
      const s0 = performance.now();
      index.search(queries[i % queries.length]!);
      times.push((performance.now() - s0) * 1000);
    }
    times.sort((a, b) => a - b);
    t0 = performance.now();
    const svg = renderSvg(regs, { theme: "zellige", showLabels: true });
    const svgMs = performance.now() - t0;
    console.log(JSON.stringify({
      decodeRegionsLod1Ms: Number(regDecodeMs.toFixed(3)),
      regionsLod1KB: Number((regBytes.byteLength / 1024).toFixed(1)),
      decodeCommunesLod1Ms: Number(comDecodeMs.toFixed(3)),
      communesLod1KB: Number((comBytes.byteLength / 1024).toFixed(1)),
      rtreePipAvgUs: Number(pipAvgUs.toFixed(1)),
      searchP50Us: Number(times[Math.floor(times.length * 0.5)]!.toFixed(1)),
      searchP99Us: Number(times[Math.floor(times.length * 0.99)]!.toFixed(1)),
      svgRenderMs: Number(svgMs.toFixed(2)),
      svgBytes: svg.length,
    }, null, 2));
    return;
  }

  if (cmd === "sql") {
    const query = rest.filter((a, i, arr) => a !== "--format" && arr[i - 1] !== "--format").join(" ");
    if (!query) throw new Error("Provide a SQL query string.");
    const fmt = (flagValue(rest, "--format") ?? "table") as "markdown" | "table" | "csv" | "json";
    const db = await loadMoroccoSqlDatabase();
    const result = executeSql(query, db);
    console.log(formatSqlResult(result, fmt));
    return;
  }

  if (cmd === "address") {
    const text = rest.join(" ");
    if (!text) throw new Error("Provide a Moroccan address.");
    console.log(JSON.stringify(parseMoroccanAddress(text), null, 2));
    return;
  }

  if (cmd === "translit") {
    const to = flagValue(rest, "--to") ?? "auto";
    const text = rest.filter((a, i, arr) => a !== "--to" && arr[i - 1] !== "--to").join(" ");
    if (!text) throw new Error("Provide text to transliterate.");
    const out =
      to === "ar" ? arabiziToArabic(text) :
      to === "arabizi" ? arabicToArabizi(text) :
      to === "latin" ? tifinaghToLatin(text) :
      /[\u2D30-\u2D7F]/.test(text) ? tifinaghToLatin(text) :
      /[\u0600-\u06FF]/.test(text) ? arabicToArabizi(text) :
      arabiziToArabic(text);
    console.log(JSON.stringify({ input: text, to, output: out }, null, 2));
    return;
  }

  if (cmd === "intent") {
    const text = rest.join(" ");
    if (!text) throw new Error("Provide a customer message.");
    console.log(JSON.stringify(classifyCodIntent(text), null, 2));
    return;
  }

  if (cmd === "detect-lang") {
    const text = rest.join(" ");
    if (!text) throw new Error("Provide text.");
    console.log(JSON.stringify(detectMoroccanLanguage(text), null, 2));
    return;
  }

  if (cmd === "cod") {
    const num = (flag: string, def: number) => parseStrictNum(flagValue(rest, flag), def, flag);
    const res = simulateCodEconomics({
      rawOrders: num("--leads", 500),
      salePriceMad: num("--price", 299),
      cogsMad: num("--cogs", 75),
      packagingMad: num("--pack", 8),
      cplMad: num("--cpl", 28),
      confirmationRatePct: num("--conf", 72),
      deliveryRatePct: num("--deliv", 68),
      deliveryFeeMad: num("--fee", 35),
      returnFeeMad: num("--rts", 15),
    });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (cmd === "tva") {
    const ht = parseStrictNum(rest[0], 0, "amountHt");
    const rate = parseStrictNum(flagValue(rest, "--rate"), 20, "--rate") as InvoiceLineInput["tvaRate"];
    if (![0, 7, 10, 14, 20].includes(rate)) throw new Error("--rate must be one of 0, 7, 10, 14, 20.");
    const qty = parseStrictNum(flagValue(rest, "--qty"), 1, "--qty");
    console.log(JSON.stringify(computeInvoiceTotals([{ description: "Item", unitPriceHtMad: ht, quantity: qty, tvaRate: rate }]), null, 2));
    return;
  }

  if (cmd === "zellige") {
    const rawFold = Number(flagValue(rest, "--fold") ?? 8);
    const fold = ([6, 8, 10, 12, 16].includes(rawFold) ? rawFold : 8) as SymmetryFold;
    const palette = (flagValue(rest, "--palette") ?? "fez-cobalt") as ZelligePaletteId;
    const fmt = flagValue(rest, "--format") ?? "svg";
    const outPath = flagValue(rest, "--out");
    const cell = buildZelligeRosette({ fold, palette, radius: 100 });
    const body =
      fmt === "dxf" ? exportZelligeDxf(cell, "mm") :
      fmt === "obj" ? exportZelligeObj(cell) :
      fmt === "glsl" ? exportZelligeGlsl({ fold, palette }) :
      exportZelligeSvg(cell, { fold, palette });
    if (outPath) {
      await writeFile(outPath, body, "utf8");
      console.log(JSON.stringify({ saved: outPath, bytes: body.length, fold, palette, format: fmt }));
    } else {
      console.log(body);
    }
    return;
  }

  if (cmd === "invoice-demo") {
    const outPath = flagValue(rest, "--out") ?? "facture-demo.html";
    const html = renderMoroccanInvoiceHtml({
      kind: "facture",
      number: "FA-2026-001",
      issueDate: new Date().toISOString().slice(0, 10),
      seller: { name: "Kharta Demo SARL", address: "Bd d'Anfa", city: "Casablanca", ice: "003976749000084" },
      buyer: { name: "Atlas Tech SA", address: "Av Mohammed V", city: "Rabat", ice: "002458193000041" },
      lines: [{ description: "Kharta Enterprise Integration", quantity: 1, unitPriceHtMad: 15000, tvaRate: 20 }],
    });
    await writeFile(outPath, html, "utf8");
    console.log(JSON.stringify({ saved: outPath, bytes: html.length }));
    return;
  }

  if (cmd === "chart-regions") {
    const metric = (rest[0] ?? "population2024") as RegionMetricKey;
    const outPath = flagValue(rest, "--out") ?? "regions-chart.svg";
    const intel = await loadRegionsIntel();
    const map = buildRegionMetricMap(intel, metric);
    const svg = renderBarChart(
      intel.map((r) => ({ label: r.name.fr.split("-")[0]!, value: map[r.code] ?? 0 })),
      { title: `Morocco 12 Regions — ${metric}`, sort: "desc", theme: "obsidian" }
    );
    await writeFile(outPath, svg, "utf8");
    console.log(JSON.stringify({ saved: outPath, bytes: svg.length, metric }));
    return;
  }

  if (cmd === "lookup") {
    const fmt = flagValue(rest, "--format") ?? "ascii";
    const q = positionalArgs(rest, ["--format"]).join(" ");
    if (!q) throw new Error("Usage: kharta lookup <phone|plate|cin|rib|iban|ice|bank|airport|query> [--format ascii|markdown|json]");
    const res = omniLookup(q);
    if (fmt === "json") console.log(JSON.stringify(res, null, 2));
    else if (fmt === "markdown") console.log(formatIntelMarkdown(res));
    else console.log(formatIntelAscii(res));
    return;
  }

  if (cmd === "phone-info") {
    const num = positionalArgs(rest, []).join(" ");
    if (!num) throw new Error("Usage: kharta phone-info <number> [--ussd]");
    const info = resolvePhoneDetailed(num);
    const payload =
      hasFlag(rest, "--ussd") && info.operator && (info.operator.id === "iam" || info.operator.id === "orange" || info.operator.id === "inwi")
        ? { ...info, ussd: getOperatorUssd(info.operator.id) }
        : info;
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  if (cmd === "plate") {
    const plate = rest.join(" ");
    if (!plate) throw new Error("Usage: kharta plate <12345-أ-26|4821-B-6|WW 12345>");
    console.log(JSON.stringify(decodeMoroccanPlate(plate), null, 2));
    return;
  }

  if (cmd === "bank") {
    const q = rest.join(" ");
    if (!q) throw new Error("Usage: kharta bank <007|CIH|ATTIJARI|BCMAMAMC>");
    const exact = /^\d{1,3}$/.test(q.trim()) ? findBankByCode(q.trim()) : null;
    console.log(JSON.stringify(exact ? [exact] : findBanksByQuery(q), null, 2));
    return;
  }

  if (cmd === "dir") {
    const q = rest.join(" ");
    if (!q) throw new Error("Usage: kharta dir <query>");
    console.log(JSON.stringify(searchDirectory(q, 5), null, 2));
    return;
  }

  if (cmd === "scan") {
    const txt = rest.join(" ");
    if (!txt) throw new Error("Usage: kharta scan \"<message or invoice text>\"");
    console.log(JSON.stringify(scanTextIntelligence(txt), null, 2));
    return;
  }

  if (cmd === "holiday") {
    const year = parseStrictNum(rest[0], 2026, "year");
    console.log(JSON.stringify(getMoroccanHolidays(Math.floor(year)), null, 2));
    return;
  }

  if (cmd === "hijri") {
    const iso = rest[0] ?? new Date().toISOString().slice(0, 10);
    const parsed = parseIsoDate(iso);
    if (!parsed) throw new Error(`Invalid ISO date "${iso}". Expected YYYY-MM-DD.`);
    const hijri = gregorianToHijri(parsed.year, parsed.month, parsed.day);
    console.log(JSON.stringify({ gregorian: iso, hijri, labelFr: formatHijriLabel(hijri, "fr"), labelAr: formatHijriLabel(hijri, "ar") }, null, 2));
    return;
  }

  if (cmd === "shipping") {
    const pos = positionalArgs(rest, ["--kg", "--cod"]);
    const origin = pos[0];
    const dest = pos[1];
    if (!origin || !dest) throw new Error("Usage: kharta shipping <origin> <destination> [--kg 1.5] [--cod 300] [--fragile]");
    const weightKg = parseStrictNum(flagValue(rest, "--kg"), 1, "--kg");
    const codAmountMad = parseStrictNum(flagValue(rest, "--cod"), 0, "--cod");
    const quotes = compareCarrierQuotes({
      origin,
      destination: dest,
      weightKg,
      codAmountMad,
      fragile: hasFlag(rest, "--fragile"),
    });
    console.log(JSON.stringify(quotes, null, 2));
    return;
  }

  if (cmd === "tsp") {
    const listRaw = positionalArgs(rest, []).join(" ");
    const names = listRaw.split(",").map((s) => s.trim()).filter(Boolean);
    if (names.length < 2) throw new Error("Usage: kharta tsp Casablanca,Rabat,Fes,Marrakech [--return]");
    const stops: DeliveryStop[] = names.map((name, i) => {
      const c = findCityProfileLoose(name);
      if (!c) throw new Error(`Unknown Moroccan city "${name}".`);
      return { id: String(i + 1), label: c.name, lon: c.lon, lat: c.lat, serviceMin: 10 };
    });
    console.log(JSON.stringify(optimizeDeliveryRoute(stops, { returnToOrigin: hasFlag(rest, "--return") }), null, 2));
    return;
  }

  // === v0.8 Commands ===
  if (cmd === "payroll") {
    const gross = parseStrictNum(positionalArgs(rest, ["--dependents", "--year"])[0], 12000, "gross");
    const dependents = Math.floor(parseStrictNum(flagValue(rest, "--dependents"), 0, "--dependents"));
    const yearRaw = flagValue(rest, "--year") ?? "2026";
    const year = (["2024", "2025", "2026"].includes(yearRaw) ? yearRaw : "2026") as FiscalYearPackId;
    console.log(JSON.stringify(computePayroll({ grossMonthlyMad: gross, dependents, year }), null, 2));
    return;
  }
  if (cmd === "gross-from-net") {
    const net = parseStrictNum(positionalArgs(rest, ["--dependents", "--year"])[0], 10000, "net");
    const dependents = Math.floor(parseStrictNum(flagValue(rest, "--dependents"), 0, "--dependents"));
    const yearRaw = flagValue(rest, "--year") ?? "2026";
    const year = (["2024", "2025", "2026"].includes(yearRaw) ? yearRaw : "2026") as FiscalYearPackId;
    console.log(JSON.stringify(solveGrossFromNet(net, { dependents, year }), null, 2));
    return;
  }
  if (cmd === "notary") {
    const price = parseStrictNum(positionalArgs(rest, ["--kind"])[0], 950000, "price");
    const kindRaw = flagValue(rest, "--kind") ?? "built_residential";
    const kind = (["built_residential", "built_commercial", "terrain_nu", "social_housing"].includes(kindRaw) ? kindRaw : "built_residential") as "built_residential" | "built_commercial" | "terrain_nu" | "social_housing";
    console.log(JSON.stringify(computeAcquisitionCosts({ priceMad: price, kind }), null, 2));
    return;
  }
  if (cmd === "tpi") {
    const pos = positionalArgs(rest, ["--years"]);
    const purchase = parseStrictNum(pos[0], 700000, "purchase");
    const sale = parseStrictNum(pos[1], 1050000, "sale");
    const years = parseStrictNum(flagValue(rest, "--years"), 4, "--years");
    console.log(JSON.stringify(computeTpiResaleTax({ purchasePriceMad: purchase, salePriceMad: sale, yearsHeld: years }), null, 2));
    return;
  }
  if (cmd === "ae-tax") {
    const raw = (positionalArgs(rest, ["--activity"])[0] ?? "30000,30000,30000,30000").split(",").map(Number);
    const activity = flagValue(rest, "--activity") === "commerce_industry" ? "commerce_industry" : "services";
    console.log(JSON.stringify(computeAutoEntrepreneurTax({ activity, quarterlyRevenuesMad: [raw[0] ?? 0, raw[1] ?? 0, raw[2] ?? 0, raw[3] ?? 0] }), null, 2));
    return;
  }
  if (cmd === "compare-regimes") {
    const rev = parseStrictNum(positionalArgs(rest, ["--activity"])[0], 300000, "revenue");
    const activity = flagValue(rest, "--activity") === "commerce_industry" ? "commerce_industry" : "services";
    console.log(JSON.stringify(compareMoroccanRegimes({ annualRevenueHtMad: rev, activity }), null, 2));
    return;
  }
  if (cmd === "tax-calendar") {
    const y = Math.floor(parseStrictNum(rest[0], 2026, "year"));
    console.log(JSON.stringify(buildComplianceCalendar(y), null, 2));
    return;
  }
  if (cmd === "train") {
    const pos = positionalArgs(rest, ["--objective"]);
    const from = pos[0] ?? "tanger";
    const to = pos[1] ?? "casa";
    const objRaw = flagValue(rest, "--objective") ?? "fastest";
    const objective = (["fastest", "cheapest", "lowest_co2", "shortest"].includes(objRaw) ? objRaw : "fastest") as RouteObjective;
    const route = findMultiModalRoute(from, to, { objective });
    const schedules = ONCF_CORRIDOR_SCHEDULES.filter((s) => s.fromId === from.toLowerCase() || s.toId === to.toLowerCase());
    console.log(JSON.stringify({ route, comparison: compareMobilityOptions(from, to), timetables: schedules.map((s) => ({ id: s.id, service: s.service, departures: generateCorridorDepartures(s.id, "07:00", 4) })) }, null, 2));
    return;
  }
  if (cmd === "toll") {
    const hw = (positionalArgs(rest, ["--class"])[0] ?? "A1").toUpperCase() as "A1" | "A2" | "A3" | "A4" | "A5" | "A7";
    const clsRaw = Math.floor(parseStrictNum(flagValue(rest, "--class"), 1, "--class"));
    const vehicleClass = (clsRaw === 2 ? 2 : clsRaw === 3 ? 3 : 1) as VehicleClass;
    console.log(JSON.stringify({ summary: sumHighwayTolls(hw, vehicleClass), segments: ADM_TOLL_SEGMENTS.filter((s) => s.highway === hw) }, null, 2));
    return;
  }
  if (cmd === "optimize-hubs") {
    const k = Math.max(1, Math.min(8, Math.floor(parseStrictNum(rest[0], 3, "k"))));
    console.log(JSON.stringify(optimizeWarehouseHubs(k), null, 2));
    return;
  }
  if (cmd === "solar") {
    const city = positionalArgs(rest, ["--kwp"])[0] ?? "Ouarzazate";
    const kwp = parseStrictNum(flagValue(rest, "--kwp"), 5, "--kwp");
    console.log(JSON.stringify({ summary: estimateSolarPvYield({ cityOrRegionCode: city, systemKwp: kwp }), monthly: computeMonthlySolarCurve({ cityOrRegionCode: city, systemKwp: kwp }) }, null, 2));
    return;
  }
  if (cmd === "wind") {
    const site = positionalArgs(rest, ["--mw"])[0] ?? "dakhla";
    const mw = parseStrictNum(flagValue(rest, "--mw"), 50, "--mw");
    console.log(JSON.stringify(estimateWindFarmYield(site, mw), null, 2));
    return;
  }
  if (cmd === "isochrone") {
    const city = positionalArgs(rest, ["--minutes"])[0] ?? "rabat";
    const maxMin = parseStrictNum(flagValue(rest, "--minutes"), 120, "--minutes");
    console.log(JSON.stringify(computeReachableHubs(city, maxMin), null, 2));
    return;
  }
  if (cmd === "etymology") {
    const place = rest.join(" ") || "Marrakech";
    console.log(JSON.stringify(analyzeToponymEtymology(place), null, 2));
    return;
  }
  if (cmd === "dedupe-addresses") {
    const items = rest.join(" ").split("|").map((s) => s.trim()).filter(Boolean).map((rawAddress, i) => ({ id: `addr-${i + 1}`, rawAddress }));
    console.log(JSON.stringify(deduplicateAddresses(items), null, 2));
    return;
  }
  if (cmd === "darija") {
    console.log(JSON.stringify(searchFullDarijaLexicon(rest.join(" "), { limit: 25 }), null, 2));
    return;
  }
  if (cmd === "proverb") {
    console.log(JSON.stringify(searchMoroccanProverbs(rest.join(" ")), null, 2));
    return;
  }
  if (cmd === "uni") {
    console.log(JSON.stringify(findEducation(rest.join(" ")), null, 2));
    return;
  }
  if (cmd === "park") {
    console.log(JSON.stringify(findNatureLandmarks(rest.join(" ")), null, 2));
    return;
  }
  if (cmd === "infra") {
    console.log(JSON.stringify(findInfrastructure(rest.join(" ")), null, 2));
    return;
  }
  if (cmd === "graph") {
    const from = rest[0] ?? "region:06";
    const to = rest[1] ?? "region:01";
    const g = buildMoroccoKnowledgeGraph();
    console.log(JSON.stringify({ nodeCount: g.nodes.size, from, to, path: findGraphPath(g, from, to) }, null, 2));
    return;
  }
  if (cmd === "diff") {
    const pos = positionalArgs(rest, []);
    if (!pos[0] || !pos[1]) throw new Error("Usage: kharta diff <baseline.geojson> <candidate.geojson> [--sarif] [--strict]");
    const base = JSON.parse(await readFile(pos[0], "utf8"));
    const cand = JSON.parse(await readFile(pos[1], "utf8"));
    const report = diffMoroccoGeoJson(base, cand);
    if (hasFlag(rest, "--sarif")) {
      console.log(JSON.stringify(diffReportToSarif(report), null, 2));
    } else {
      console.log(formatDiffSummaryTable(report));
    }
    if (hasFlag(rest, "--strict") && (report.southernCoverageLost || report.removedIds.length > 0)) {
      process.exitCode = 1;
    }
    return;
  }
  if (cmd === "style") {
    const theme = (positionalArgs(rest, ["--out"])[0] ?? "zellige") as MapStyleThemeId;
    const out = flagValue(rest, "--out");
    const json = JSON.stringify(exportMapLibreStyle(theme), null, 2);
    if (out) {
      await writeFile(out, json, "utf8");
      console.log(`Exported MapLibre style ${out}`);
    } else {
      console.log(json);
    }
    return;
  }
  if (cmd === "doctor") {
    const [regs, provs] = await Promise.all([loadRegions(1), loadProvinces(1)]);
    const graph = buildMoroccoKnowledgeGraph();
    console.log(JSON.stringify({
      version: "0.8.0",
      nodeVersion: process.version,
      regionsLoaded: regs.features.length,
      provincesLoaded: provs.features.length,
      provinceCrosswalkCount: MOROCCO_PROVINCES_75.length,
      darijaLexiconCount: searchFullDarijaLexicon("", { limit: 200 }).length,
      knowledgeGraphNodes: graph.nodes.size,
      status: regs.features.length === 12 && provs.features.length === 75 && MOROCCO_PROVINCES_75.length === 75 ? "healthy" : "degraded",
    }, null, 2));
    return;
  }
  if (cmd === "stats-loc") {
    console.log(JSON.stringify({
      hint: "Run via git ls-files for exact tracked source counts.",
      provincesCrosswalk: MOROCCO_PROVINCES_75.length,
      tollSegments: ADM_TOLL_SEGMENTS.length,
      railCorridors: ONCF_CORRIDOR_SCHEDULES.length,
    }, null, 2));
    return;
  }

  throw new Error(`Unknown command "${cmd}". Run "kharta --help".`);
}

main().catch((err) => {
  console.error("[kharta]", err instanceof Error ? err.message : String(err));
  process.exit(1);
});
