#!/usr/bin/env node
import { createInterface } from "node:readline";
import { pointInMultiPolygon, StaticRTree } from "@kharta/core";
import { loadAdjacency, loadCommunes, loadProvinces, loadRegions } from "@kharta/data";
import { buildRegionMetricMap, loadRegionsIntel, rankRegionsByMetric, type RegionMetricKey } from "@kharta/data-intel";
import { createDefaultSearchIndex } from "@kharta/search";
import { createDefaultRouter } from "@kharta/routing";
import { gearysC, getisOrdGiStar, giniCoefficient, moransI } from "@kharta/spatial";
import { layerToKml, layerToPostGisSql } from "@kharta/formats";
import { parseMoroccanPhone, redactPII, validateCin, validateIce, validateMoroccanIban, validateRib } from "@kharta/ma-standards";
import { renderSvg, type ThemeId } from "@kharta/renderer-svg";
import { auditMoroccoGeoJson } from "@kharta/geo-audit";
import { executeSql, loadMoroccoSqlDatabase } from "@kharta/sql-engine";
import { arabicToArabizi, arabiziToArabic, classifyCodIntent, parseMoroccanAddress, tifinaghToLatin } from "@kharta/nlp-darija";
import { simulateCodEconomics } from "@kharta/morocco-finance";
import { decodeMoroccanPlate } from "@kharta/ma-directory";
import { omniLookup, scanTextIntelligence } from "@kharta/intel-lookup";
import { compareCarrierQuotes } from "@kharta/logistics";
import { getMoroccanHolidays } from "@kharta/calendar-ma";
import {
  compareMoroccanRegimes,
  computeAcquisitionCosts,
  computeAutoEntrepreneurTax,
  computeCorporateIs,
  computePayroll,
  computeTpiResaleTax,
  solveGrossFromNet,
  type FiscalYearPackId,
} from "@kharta/tax-law-ma";
import {
  compareMobilityOptions,
  computeReachableHubs,
  findMultiModalRoute,
  type RouteObjective,
} from "@kharta/transport-ma";
import {
  analyzeToponymEtymology,
  deduplicateAddresses,
  scoreCodOrderMessage,
  searchFullDarijaLexicon,
} from "@kharta/darija-corpus";
import { estimateSolarPvYield, estimateWindFarmYield, optimizeWarehouseHubs } from "@kharta/geo-sim";
import {
  buildMoroccoKnowledgeGraph,
  findEducation,
  findGraphPath,
  findInfrastructure,
  findProvinceCrosswalk,
} from "@kharta/ma-open-data";
import { diffMoroccoGeoJson, exportMapLibreStyle, type MapStyleThemeId } from "@kharta/wasm-bridge";

const TOOLS = [
  { name: "kharta_geocode", description: "Resolve Moroccan regions, provinces, communes, arrondissements, or postcodes across AR/FR/Tifinagh/Arabizi/typos.", inputSchema: { type: "object", properties: { query: { type: "string" }, limit: { type: "number", default: 5 } }, required: ["query"] } },
  { name: "kharta_normalize_batch", description: "Batch-normalize messy Moroccan city/region strings to HCP 2024 codes.", inputSchema: { type: "object", properties: { inputs: { type: "array", items: { type: "string" } } }, required: ["inputs"] } },
  { name: "kharta_point_lookup", description: "Find region, province, and commune containing a WGS84 (lon, lat) point.", inputSchema: { type: "object", properties: { lon: { type: "number" }, lat: { type: "number" } }, required: ["lon", "lat"] } },
  { name: "kharta_route", description: "Compute an offline corridor route estimate between two Moroccan hubs.", inputSchema: { type: "object", properties: { from: { type: "string" }, to: { type: "string" }, optimize: { type: "string", enum: ["distance", "time"], default: "distance" } }, required: ["from", "to"] } },
  { name: "kharta_audit_geojson", description: "Audit a Morocco GeoJSON FeatureCollection for completeness, winding, and WGS84 integrity.", inputSchema: { type: "object", properties: { geojson: { type: "object" }, expectRegions: { type: "boolean" } }, required: ["geojson"] } },
  { name: "kharta_render_svg", description: "Render a themed SSR-safe SVG map of Morocco regions or provinces.", inputSchema: { type: "object", properties: { level: { type: "string", enum: ["regions", "provinces"], default: "regions" }, theme: { type: "string", enum: ["obsidian", "zellige", "atlas", "sahara", "light", "print"], default: "zellige" }, title: { type: "string" }, values: { type: "object" }, showLabels: { type: "boolean", default: true }, labelLang: { type: "string", enum: ["fr", "ar", "zgh"], default: "fr" } } } },
  { name: "kharta_spatial_stats", description: "Compute Gini, Moran's I, Geary's C, Getis-Ord Gi* hotspots, and rankings for a real RGPH 2024 metric.", inputSchema: { type: "object", properties: { metric: { type: "string", default: "population2024" } } } },
  { name: "kharta_census_profile", description: "Return verified HCP RGPH 2024/2014 demographics, languages, economy, and housing profile for all 12 regions or one region code.", inputSchema: { type: "object", properties: { regionCode: { type: "string" } } } },
  { name: "kharta_validate_ma_id", description: "Validate Moroccan RIB (24-digit mod-97), IBAN (MA), ICE (15-digit mod-97), CIN/CNIE, or +212 ANRT phone number.", inputSchema: { type: "object", properties: { kind: { type: "string", enum: ["rib", "iban", "ice", "cin", "phone"] }, value: { type: "string" } }, required: ["kind", "value"] } },
  { name: "kharta_scrub_pii", description: "Scan and reversibly tokenize Moroccan PII (RIB, IBAN, ICE, CIN, +212, email) for CNDP Loi 09-08.", inputSchema: { type: "object", properties: { text: { type: "string" } }, required: ["text"] } },
  { name: "kharta_convert_layer", description: "Export verified Morocco regions/provinces layer as KML or PostGIS SQL DDL+INSERT.", inputSchema: { type: "object", properties: { level: { type: "string", enum: ["regions", "provinces"], default: "regions" }, format: { type: "string", enum: ["kml", "sql"], default: "kml" } } } },
  { name: "kharta_sql", description: "Execute a read-only SQL query over verified Morocco tables (regions, provinces, communes, neighbourhoods, postcodes, crosswalk) with ST_DISTANCE_KM / ST_GEOHASH / ARABIZI_MATCH.", inputSchema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } },
  { name: "kharta_parse_address", description: "Parse an unstructured Moroccan address (FR/AR/Darija/Arabizi) into structured apartment/floor/building/street/neighbourhood/city/communeCode/postcode/phone.", inputSchema: { type: "object", properties: { text: { type: "string" } }, required: ["text"] } },
  { name: "kharta_darija_intent", description: "Classify Moroccan Cash-on-Delivery customer message intent (confirm, cancel, reschedule, address_change, price_inquiry, delivery_status, complaint, return_refund) and extract slots.", inputSchema: { type: "object", properties: { text: { type: "string" } }, required: ["text"] } },
  { name: "kharta_transliterate", description: "Transliterate Moroccan Arabizi <-> Arabic or Neo-Tifinagh -> Latin.", inputSchema: { type: "object", properties: { text: { type: "string" }, to: { type: "string", enum: ["auto", "ar", "arabizi", "latin"], default: "auto" } }, required: ["text"] } },
  { name: "kharta_cod_sim", description: "Simulate Moroccan Cash-on-Delivery unit economics, net profit, ROAS, break-even delivery rate, and max CPL.", inputSchema: { type: "object", properties: { rawOrders: { type: "number" }, salePriceMad: { type: "number" }, cogsMad: { type: "number" }, packagingMad: { type: "number" }, cplMad: { type: "number" }, confirmationRatePct: { type: "number" }, deliveryRatePct: { type: "number" }, deliveryFeeMad: { type: "number" }, returnFeeMad: { type: "number" } }, required: ["rawOrders", "salePriceMad", "cogsMad"] } },
  { name: "kharta_omni_lookup", description: "Unified Moroccan identifier & registry intelligence: auto-detects phones (IAM/Orange/Inwi), RIB/IBAN+SWIFT, ICE, CNIE issuing area, vehicle plates (1-89), postcodes, GPS coords, airports, ports, rail, universities & free zones.", inputSchema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } },
  { name: "kharta_scan_text_intel", description: "Extract structured Moroccan intelligence cards (phones, plates, IBAN/RIB, ICE, CNIE, emails, postcodes) and CNDP-safe redacted text from free-form messages.", inputSchema: { type: "object", properties: { text: { type: "string" } }, required: ["text"] } },
  { name: "kharta_decode_plate", description: "Decode a Moroccan civil or special vehicle registration plate (e.g. 12345-أ-26, WW 12345, CD 12-4) to its prefecture/city/region.", inputSchema: { type: "object", properties: { plate: { type: "string" } }, required: ["plate"] } },
  { name: "kharta_shipping_quote", description: "Estimate Moroccan shipping Zones 1-4, volumetric/billable weight, SLA days, and COD fees across benchmark rate-card templates.", inputSchema: { type: "object", properties: { origin: { type: "string" }, destination: { type: "string" }, weightKg: { type: "number", default: 1 }, codAmountMad: { type: "number", default: 0 }, fragile: { type: "boolean", default: false } }, required: ["origin", "destination"] } },
  { name: "kharta_ma_holidays", description: "List official fixed national Moroccan holidays (incl. Yennayer 14 Jan) and estimated lunar Islamic holidays for a given Gregorian year.", inputSchema: { type: "object", properties: { year: { type: "number", default: 2026 } } } },
  { name: "kharta_payroll_ma", description: "Compute Moroccan payroll (CNSS, AMO, IPE, IR, family deductions, net & employer cost) under CGI 2024–2026.", inputSchema: { type: "object", properties: { grossMonthlyMad: { type: "number" }, dependents: { type: "number", default: 0 }, year: { type: "string", enum: ["2024", "2025", "2026"], default: "2026" } }, required: ["grossMonthlyMad"] } },
  { name: "kharta_gross_from_net", description: "Reverse-solve monthly gross salary in MAD needed for a target net salary.", inputSchema: { type: "object", properties: { targetNetMonthlyMad: { type: "number" }, dependents: { type: "number", default: 0 }, year: { type: "string", enum: ["2024", "2025", "2026"], default: "2026" } }, required: ["targetNetMonthlyMad"] } },
  { name: "kharta_corporate_is", description: "Compute Moroccan corporate tax (IS), Cotisation Minimale & dividend withholding.", inputSchema: { type: "object", properties: { annualRevenueHtMad: { type: "number" }, taxableProfitMad: { type: "number" }, year: { type: "string", enum: ["2024", "2025", "2026"], default: "2026" } }, required: ["annualRevenueHtMad", "taxableProfitMad"] } },
  { name: "kharta_ae_tax", description: "Track Moroccan Auto-Entrepreneur quarterly tax & annual revenue ceiling.", inputSchema: { type: "object", properties: { activity: { type: "string", enum: ["services", "commerce_industry"], default: "services" }, quarterlyRevenuesMad: { type: "array", items: { type: "number" } } }, required: ["quarterlyRevenuesMad"] } },
  { name: "kharta_real_estate_tax", description: "Estimate Moroccan acquisition costs (registration, ANCFCC, notary) or resale TPI.", inputSchema: { type: "object", properties: { priceMad: { type: "number" }, propertyType: { type: "string", enum: ["standard", "terrain_nu", "social_housing"], default: "standard" }, purchasePriceMad: { type: "number" }, holdingYears: { type: "number" } }, required: ["priceMad"] } },
  { name: "kharta_compare_regimes", description: "Compare CDI vs Auto-Entrepreneur vs SARL AU annual net take-home on a fixed budget.", inputSchema: { type: "object", properties: { annualRevenueHtMad: { type: "number" }, activity: { type: "string", enum: ["services", "commerce_industry"], default: "services" } }, required: ["annualRevenueHtMad"] } },
  { name: "kharta_multimodal_route", description: "Compute offline multi-modal Morocco route (Al Boraq LGV, ONCF, ADM tolls, coach, air, ferry).", inputSchema: { type: "object", properties: { from: { type: "string" }, to: { type: "string" }, objective: { type: "string", enum: ["fastest", "cheapest", "lowest_co2", "shortest"], default: "fastest" } }, required: ["from", "to"] } },
  { name: "kharta_reachable_hubs", description: "List Moroccan transport hubs reachable within maxMin minutes from origin.", inputSchema: { type: "object", properties: { from: { type: "string" }, maxMin: { type: "number", default: 120 } }, required: ["from"] } },
  { name: "kharta_optimize_hubs", description: "Run population-weighted P-Median warehouse optimizer across Morocco's 12 regions.", inputSchema: { type: "object", properties: { k: { type: "number", default: 3 } } } },
  { name: "kharta_renewable_yield", description: "Estimate regional rooftop solar PV yield or onshore wind farm annual energy output in Morocco.", inputSchema: { type: "object", properties: { mode: { type: "string", enum: ["solar", "wind"], default: "solar" }, location: { type: "string" }, size: { type: "number", default: 5 } }, required: ["location"] } },
  { name: "kharta_darija_lexicon", description: "Search expanded trilingual Darija/FR/AR/EN lexicon with regional dialect tags.", inputSchema: { type: "object", properties: { query: { type: "string" }, limit: { type: "number", default: 15 } }, required: ["query"] } },
  { name: "kharta_toponym_etymology", description: "Analyze Amazigh/Arabic/Iberian etymology of Moroccan city & place names.", inputSchema: { type: "object", properties: { place: { type: "string" } }, required: ["place"] } },
  { name: "kharta_dedupe_addresses", description: "Cluster and deduplicate messy Moroccan FR/AR/Arabizi addresses.", inputSchema: { type: "object", properties: { addresses: { type: "array", items: { type: "string" } } }, required: ["addresses"] } },
  { name: "kharta_open_data_search", description: "Search verified 75-province crosswalk, universities, dams, renewables, stadiums, UNESCO & CHUs.", inputSchema: { type: "object", properties: { dataset: { type: "string", enum: ["provinces", "education", "infrastructure", "graph_path", "cod_risk", "style"] }, query: { type: "string" }, to: { type: "string" } }, required: ["dataset", "query"] } },
  { name: "kharta_diff_geojson", description: "Diff baseline vs candidate Morocco GeoJSON layers for dropped regions or southern truncation.", inputSchema: { type: "object", properties: { baseline: { type: "object" }, candidate: { type: "object" } }, required: ["baseline", "candidate"] } },
];

let spatialCache: Promise<{
  reg: { features: Awaited<ReturnType<typeof loadRegions>>["features"]; tree: StaticRTree };
  prov: { features: Awaited<ReturnType<typeof loadProvinces>>["features"]; tree: StaticRTree };
  com: { features: Awaited<ReturnType<typeof loadCommunes>>["features"]; tree: StaticRTree };
}> | null = null;

function getSpatial() {
  if (!spatialCache) {
    spatialCache = (async () => {
      const [reg, prov, com] = await Promise.all([loadRegions(1), loadProvinces(1), loadCommunes(1)]);
      return {
        reg: { features: reg.features, tree: new StaticRTree(reg.features.map((f) => f.bbox)) },
        prov: { features: prov.features, tree: new StaticRTree(prov.features.map((f) => f.bbox)) },
        com: { features: com.features, tree: new StaticRTree(com.features.map((f) => f.bbox)) },
      };
    })();
  }
  return spatialCache;
}

async function handleCall(name: string, args: Record<string, unknown>) {
  if (name === "kharta_geocode") return (await createDefaultSearchIndex()).search(String(args.query ?? ""), { limit: Number(args.limit ?? 5) });
  if (name === "kharta_normalize_batch") return (await createDefaultSearchIndex()).normalizeBatch(Array.isArray(args.inputs) ? args.inputs.map(String) : []);
  if (name === "kharta_point_lookup") {
    const lonRaw = args.lon;
    const latRaw = args.lat;
    if (
      lonRaw === undefined || lonRaw === null || lonRaw === "" ||
      latRaw === undefined || latRaw === null || latRaw === ""
    ) {
      throw new Error("kharta_point_lookup requires numeric lon and lat.");
    }
    const lon = Number(lonRaw), lat = Number(latRaw);
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
      throw new Error("kharta_point_lookup lon and lat must be finite numbers.");
    }
    const sp = await getSpatial();
    const hitIn = (b: { features: typeof sp.reg.features; tree: StaticRTree }) => {
      for (const i of b.tree.searchPoint(lon, lat)) {
        const f = b.features[i]!;
        if (pointInMultiPolygon(lon, lat, f.polygons, f.bbox)) return f.meta;
      }
      return null;
    };
    return { region: hitIn(sp.reg), province: hitIn(sp.prov), commune: hitIn(sp.com) };
  }
  if (name === "kharta_route") {
    const idx = await createDefaultSearchIndex();
    const router = await createDefaultRouter();
    const toHub = (q: string) => {
      const hit = idx.search(q, { limit: 3 })[0];
      if (!hit) throw new Error(`Unknown place "${q}"`);
      return router.getHub(hit.entry.code)?.code ?? router.nearestHub(hit.entry.centroid!)!.code;
    };
    return router.route(toHub(String(args.from ?? "")), toHub(String(args.to ?? "")), args.optimize === "time" ? "time" : "distance");
  }
  if (name === "kharta_audit_geojson") return auditMoroccoGeoJson(args.geojson, { expectRegions: Boolean(args.expectRegions) });
  if (name === "kharta_render_svg") {
    const layer = args.level === "provinces" ? await loadProvinces(1) : await loadRegions(1);
    const svg = renderSvg(layer, {
      theme: (args.theme ?? "zellige") as ThemeId,
      showLabels: args.showLabels !== false,
      labelLang: (args.labelLang ?? "fr") as "fr" | "ar" | "zgh",
      ...(typeof args.title === "string" ? { title: args.title } : {}),
      ...(args.values && typeof args.values === "object" ? { values: args.values as Record<string, number> } : {}),
    });
    return { mimeType: "image/svg+xml", bytes: svg.length, svg };
  }
  if (name === "kharta_spatial_stats") {
    const metric = String(args.metric ?? "population2024") as RegionMetricKey;
    const [intel, adj] = await Promise.all([loadRegionsIntel(), loadAdjacency()]);
    const map = buildRegionMetricMap(intel, metric);
    const vals = Object.values(map);
    return { metric, gini: giniCoefficient(vals), moransI: moransI(map, adj.regions), gearysC: gearysC(map, adj.regions), hotspots: getisOrdGiStar(map, adj.regions), ranking: rankRegionsByMetric(intel, metric) };
  }
  if (name === "kharta_census_profile") {
    const intel = await loadRegionsIntel();
    const rc = args.regionCode ? String(args.regionCode) : null;
    return rc ? intel.find((r) => r.code === rc) ?? null : intel;
  }
  if (name === "kharta_validate_ma_id") {
    const v = String(args.value ?? "");
    switch (args.kind) {
      case "rib": return validateRib(v);
      case "iban": return validateMoroccanIban(v);
      case "ice": return validateIce(v);
      case "cin": return validateCin(v);
      case "phone": return parseMoroccanPhone(v);
      default: throw new Error(`Unknown kind "${String(args.kind)}"`);
    }
  }
  if (name === "kharta_scrub_pii") return redactPII(String(args.text ?? ""));
  if (name === "kharta_convert_layer") {
    const layer = args.level === "provinces" ? await loadProvinces(1) : await loadRegions(1);
    const text = args.format === "sql" ? layerToPostGisSql(layer) : layerToKml(layer);
    return { format: args.format ?? "kml", bytes: text.length, preview: text.slice(0, 600) };
  }
  if (name === "kharta_sql") {
    const db = await loadMoroccoSqlDatabase();
    return executeSql(String(args.query ?? ""), db);
  }
  if (name === "kharta_parse_address") return parseMoroccanAddress(String(args.text ?? ""));
  if (name === "kharta_darija_intent") return classifyCodIntent(String(args.text ?? ""));
  if (name === "kharta_transliterate") {
    const text = String(args.text ?? "");
    const to = String(args.to ?? "auto");
    const output =
      to === "ar" ? arabiziToArabic(text) :
      to === "arabizi" ? arabicToArabizi(text) :
      to === "latin" ? tifinaghToLatin(text) :
      /[\u2D30-\u2D7F]/.test(text) ? tifinaghToLatin(text) :
      /[\u0600-\u06FF]/.test(text) ? arabicToArabizi(text) :
      arabiziToArabic(text);
    return { input: text, to, output };
  }
  if (name === "kharta_cod_sim") {
    const n = (k: string, d: number) => {
      const raw = args[k];
      if (raw === undefined || raw === null || (typeof raw === "string" && raw.trim() === "")) return d;
      const v = Number(raw);
      return Number.isFinite(v) ? v : d;
    };
    return simulateCodEconomics({
      rawOrders: n("rawOrders", 500),
      salePriceMad: n("salePriceMad", 299),
      cogsMad: n("cogsMad", 75),
      packagingMad: n("packagingMad", 8),
      cplMad: n("cplMad", 28),
      confirmationRatePct: n("confirmationRatePct", 72),
      deliveryRatePct: n("deliveryRatePct", 68),
      deliveryFeeMad: n("deliveryFeeMad", 35),
      returnFeeMad: n("returnFeeMad", 15),
    });
  }
  if (name === "kharta_omni_lookup") return omniLookup(String(args.query ?? ""));
  if (name === "kharta_scan_text_intel") return scanTextIntelligence(String(args.text ?? ""));
  if (name === "kharta_decode_plate") return decodeMoroccanPlate(String(args.plate ?? ""));
  if (name === "kharta_shipping_quote") {
    const origin = String(args.origin ?? "");
    const destination = String(args.destination ?? "");
    if (!origin.trim() || !destination.trim()) throw new Error("kharta_shipping_quote requires origin and destination.");
    const weightKg = Number(args.weightKg ?? 1);
    const codAmountMad = Number(args.codAmountMad ?? 0);
    return compareCarrierQuotes({
      origin,
      destination,
      weightKg: Number.isFinite(weightKg) ? weightKg : 1,
      codAmountMad: Number.isFinite(codAmountMad) ? codAmountMad : 0,
      fragile: Boolean(args.fragile),
    });
  }
  if (name === "kharta_ma_holidays") {
    const y = Number(args.year ?? 2026);
    return getMoroccanHolidays(Number.isFinite(y) ? Math.floor(y) : 2026);
  }
  if (name === "kharta_payroll_ma") {
    const yearRaw = String(args.year ?? "2026");
    const year = (["2024", "2025", "2026"].includes(yearRaw) ? yearRaw : "2026") as FiscalYearPackId;
    return computePayroll({ grossMonthlyMad: Number(args.grossMonthlyMad ?? 0), dependents: Number(args.dependents ?? 0), year });
  }
  if (name === "kharta_gross_from_net") {
    const yearRaw = String(args.year ?? "2026");
    const year = (["2024", "2025", "2026"].includes(yearRaw) ? yearRaw : "2026") as FiscalYearPackId;
    return solveGrossFromNet(Number(args.targetNetMonthlyMad ?? 0), { dependents: Number(args.dependents ?? 0), year });
  }
  if (name === "kharta_corporate_is") {
    const yearRaw = String(args.year ?? "2026");
    const year = (["2024", "2025", "2026"].includes(yearRaw) ? yearRaw : "2026") as FiscalYearPackId;
    return computeCorporateIs({ annualRevenueHtMad: Number(args.annualRevenueHtMad ?? 0), taxableProfitMad: Number(args.taxableProfitMad ?? 0), year });
  }
  if (name === "kharta_ae_tax") {
    const arr = Array.isArray(args.quarterlyRevenuesMad) ? args.quarterlyRevenuesMad.map(Number) : [0, 0, 0, 0];
    const activity = args.activity === "commerce_industry" ? "commerce_industry" : "services";
    return computeAutoEntrepreneurTax({ activity, quarterlyRevenuesMad: [arr[0] ?? 0, arr[1] ?? 0, arr[2] ?? 0, arr[3] ?? 0] });
  }
  if (name === "kharta_real_estate_tax") {
    const price = Number(args.priceMad ?? 0);
    if (args.purchasePriceMad !== undefined && args.holdingYears !== undefined) {
      return { acquisition: computeAcquisitionCosts({ priceMad: price }), tpi: computeTpiResaleTax({ purchasePriceMad: Number(args.purchasePriceMad), salePriceMad: price, yearsHeld: Number(args.holdingYears) }) };
    }
    const kindRaw = String(args.propertyType ?? "built_residential");
    const kind = (["built_residential", "built_commercial", "terrain_nu", "social_housing"].includes(kindRaw) ? kindRaw : "built_residential") as "built_residential" | "built_commercial" | "terrain_nu" | "social_housing";
    return computeAcquisitionCosts({ priceMad: price, kind });
  }
  if (name === "kharta_compare_regimes") {
    const activity = args.activity === "commerce_industry" ? "commerce_industry" : "services";
    return compareMoroccanRegimes({ annualRevenueHtMad: Number(args.annualRevenueHtMad ?? 300000), activity });
  }
  if (name === "kharta_multimodal_route") {
    const from = String(args.from ?? "tanger");
    const to = String(args.to ?? "marrakech");
    const objRaw = String(args.objective ?? "fastest");
    const objective = (["fastest", "cheapest", "lowest_co2", "shortest"].includes(objRaw) ? objRaw : "fastest") as RouteObjective;
    return { route: findMultiModalRoute(from, to, { objective }), comparison: compareMobilityOptions(from, to) };
  }
  if (name === "kharta_reachable_hubs") return computeReachableHubs(String(args.from ?? "rabat"), Number(args.maxMin ?? 120));
  if (name === "kharta_optimize_hubs") return optimizeWarehouseHubs(Math.max(1, Math.min(8, Math.floor(Number(args.k ?? 3)))));
  if (name === "kharta_renewable_yield") {
    if (args.mode === "wind") return estimateWindFarmYield(String(args.location ?? "dakhla"), Number(args.size ?? 50));
    return estimateSolarPvYield({ cityOrRegionCode: String(args.location ?? "Ouarzazate"), systemKwp: Number(args.size ?? 5) });
  }
  if (name === "kharta_darija_lexicon") return searchFullDarijaLexicon(String(args.query ?? ""), { limit: Number(args.limit ?? 15) });
  if (name === "kharta_toponym_etymology") return analyzeToponymEtymology(String(args.query ?? args.place ?? "Marrakech"));
  if (name === "kharta_dedupe_addresses") {
    const items = Array.isArray(args.addresses)
      ? args.addresses.map((a, i) =>
          typeof a === "string" ? { id: `addr-${i + 1}`, rawAddress: a } : (a as { id: string; rawAddress: string })
        )
      : [];
    return deduplicateAddresses(items);
  }
  if (name === "kharta_open_data_search") {
    const q = String(args.query ?? "");
    const ds = String(args.dataset ?? "provinces");
    if (ds === "education") return findEducation(q);
    if (ds === "infrastructure") return findInfrastructure(q);
    if (ds === "graph_path") return findGraphPath(buildMoroccoKnowledgeGraph(), q, String(args.to ?? "region:01"));
    if (ds === "cod_risk") return scoreCodOrderMessage(q);
    if (ds === "style") return exportMapLibreStyle((q || "zellige") as MapStyleThemeId);
    return findProvinceCrosswalk(q);
  }
  if (name === "kharta_diff_geojson") return diffMoroccoGeoJson((args.baseline ?? {}) as { features?: never[] }, (args.candidate ?? {}) as { features?: never[] });
  throw new Error(`Unknown tool: ${name}`);
}

function send(msg: Record<string, unknown>): void {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req: { id?: string | number | null; method?: string; params?: Record<string, unknown> };
  try { req = JSON.parse(trimmed); } catch { return; }
  if (req.id === undefined) return;

  try {
    if (req.method === "initialize") {
      send({ jsonrpc: "2.0", id: req.id, result: { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "kharta-mcp", version: "0.8.0" } } });
    } else if (req.method === "tools/list") {
      send({ jsonrpc: "2.0", id: req.id, result: { tools: TOOLS } });
    } else if (req.method === "tools/call") {
      const params = req.params ?? {};
      const result = await handleCall(String(params.name ?? ""), (params.arguments as Record<string, unknown>) ?? {});
      send({ jsonrpc: "2.0", id: req.id, result: { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] } });
    } else if (req.method === "ping") {
      send({ jsonrpc: "2.0", id: req.id, result: {} });
    } else {
      send({ jsonrpc: "2.0", id: req.id, error: { code: -32601, message: `Method not found: ${req.method}` } });
    }
  } catch (err) {
    send({ jsonrpc: "2.0", id: req.id, error: { code: -32000, message: err instanceof Error ? err.message : String(err) } });
  }
});
