import { createHash } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { gzipSync } from "node:zlib";
import { pointInMultiPolygon, StaticRTree } from "@kharta/core";
import { loadAdjacency, loadCommunes, loadProvinces, loadRegions, readLayerBytes } from "@kharta/data";
import {
  buildRegionMetricMap,
  loadNeighbourhoods,
  loadProvincesIntel,
  loadRegionsIntel,
  rankRegionsByMetric,
  searchNeighbourhoods,
  type RegionMetricKey,
} from "@kharta/data-intel";
import { createDefaultSearchIndex } from "@kharta/search";
import { createDefaultRouter } from "@kharta/routing";
import { gearysC, getisOrdGiStar, giniCoefficient, hhiIndex, moransI } from "@kharta/spatial";
import {
  parseMoroccanPhone,
  redactPII,
  validateCin,
  validateIce,
  validateMoroccanIban,
  validateRib,
} from "@kharta/ma-standards";
import {
  buildZelligeRosette,
  exportZelligeDxf,
  exportZelligeGlsl,
  exportZelligeObj,
  exportZelligeSvg,
  type SymmetryFold,
  type ZelligePaletteId,
} from "@kharta/zellige";
import { renderSvg, type ThemeId } from "@kharta/renderer-svg";
import { executeSql, loadMoroccoSqlDatabase } from "@kharta/sql-engine";
import { arabicToArabizi, arabiziToArabic, classifyCodIntent, detectMoroccanLanguage, parseMoroccanAddress, tifinaghToLatin } from "@kharta/nlp-darija";
import { computeInvoiceTotals, simulateCodEconomics, type InvoiceLineInput } from "@kharta/morocco-finance";
import {
  MOROCCAN_BANKS,
  MOROCCO_AIRPORTS,
  MOROCCO_CIN_SERIES,
  MOROCCO_INDUSTRIAL_ZONES,
  MOROCCO_OPERATOR_USSD,
  MOROCCO_PLATE_CODES,
  MOROCCO_PORTS,
  MOROCCO_PUBLIC_ENTITIES,
  MOROCCO_RAIL_STATIONS,
  MOROCCO_RC_COURTS,
  decodeMoroccanPlate,
  lookupCinSeries,
  resolvePhoneDetailed,
  searchDirectory,
} from "@kharta/ma-directory";
import { omniLookup, scanTextIntelligence } from "@kharta/intel-lookup";
import { compareCarrierQuotes, optimizeDeliveryRoute, type DeliveryStop } from "@kharta/logistics";
import {
  countMoroccanBusinessDaysBetween,
  formatHijriLabel,
  getMoroccanHolidays,
  gregorianToHijri,
  parseIsoDate,
} from "@kharta/calendar-ma";
import { buildOpenApiSpec } from "./openapi.js";
import { renderApiDocsHtml } from "./docs-ui.js";
import {
  buildComplianceCalendar,
  compareMoroccanRegimes,
  computeAcquisitionCosts,
  computeAutoEntrepreneurTax,
  computeCorporateIs,
  computePayroll,
  computeRentalIncomeTax,
  computeTpiResaleTax,
  solveGrossFromNet,
  type FiscalYearPackId,
} from "@kharta/tax-law-ma";
import {
  ADM_TOLL_SEGMENTS,
  ONCF_CORRIDOR_SCHEDULES,
  compareMobilityOptions,
  computeReachableHubs,
  estimateRoadTripCost,
  findMultiModalRoute,
  listUrbanLinesByCity,
  type RouteObjective,
  type VehicleClass,
} from "@kharta/transport-ma";
import {
  analyzeToponymEtymology,
  deduplicateAddresses,
  scoreCodOrderMessage,
  searchDarijaCorpus,
  searchFullDarijaLexicon,
  searchMoroccanProverbs,
  type DialectRegion,
  type LexiconCategory,
} from "@kharta/darija-corpus";
import {
  computeMonthlySolarCurve,
  estimateSolarPvYield,
  estimateWindFarmYield,
  optimizeWarehouseHubs,
} from "@kharta/geo-sim";
import {
  MOROCCO_REGION_CROSSWALK,
  buildMoroccoKnowledgeGraph,
  findEducation,
  findGraphPath,
  findInfrastructure,
  findNatureLandmarks,
  findProvinceCrosswalk,
  type InfrastructureAsset,
} from "@kharta/ma-open-data";
import { diffMoroccoGeoJson, exportMapLibreStyle, type MapStyleThemeId } from "@kharta/wasm-bridge";

export interface KhartaServerOptions {
  host?: string;
  port?: number;
  maxRequestsPerMinute?: number;
  corsOrigin?: string;
  maxBodyBytes?: number;
}

class TokenBucketLimiter {
  private readonly buckets = new Map<string, { tokens: number; updatedAt: number }>();
  private readonly maxKeys = 5000;
  constructor(private readonly ratePerMin: number) {}

  allow(ip: string): boolean {
    const now = Date.now();
    if (!this.buckets.has(ip) && this.buckets.size >= this.maxKeys) {
      for (const [k, v] of this.buckets) {
        if (now - v.updatedAt > 120_000) this.buckets.delete(k);
        if (this.buckets.size < this.maxKeys * 0.9) break;
      }
      if (this.buckets.size >= this.maxKeys) {
        const first = this.buckets.keys().next().value;
        if (first !== undefined) this.buckets.delete(first);
      }
    }
    const cur = this.buckets.get(ip) ?? { tokens: this.ratePerMin, updatedAt: now };
    const elapsedMin = (now - cur.updatedAt) / 60_000;
    cur.tokens = Math.min(this.ratePerMin, cur.tokens + elapsedMin * this.ratePerMin);
    cur.updatedAt = now;
    if (cur.tokens < 1) {
      this.buckets.set(ip, cur);
      return false;
    }
    cur.tokens -= 1;
    this.buckets.set(ip, cur);
    return true;
  }
}

function sendBody(
  req: IncomingMessage,
  res: ServerResponse,
  status: number,
  body: string | Uint8Array,
  contentType: string,
  corsOrigin: string
): void {
  const raw = typeof body === "string" ? Buffer.from(body, "utf8") : Buffer.from(body);
  const etag = `"${createHash("sha1").update(raw).digest("hex").slice(0, 16)}"`;
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (contentType.startsWith("text/html")) {
    res.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:");
  }
  res.setHeader("Access-Control-Allow-Origin", corsOrigin);
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("ETag", etag);
  res.setHeader("Vary", "Accept-Encoding");

  const ifNoneMatch = String(req.headers["if-none-match"] ?? "");
  if (ifNoneMatch) {
    const tags = ifNoneMatch.split(",").map((s) => s.trim().replace(/^W\//, ""));
    if (tags.includes("*") || tags.includes(etag)) {
      res.writeHead(304);
      res.end();
      return;
    }
  }

  const acceptEnc = String(req.headers["accept-encoding"] ?? "");
  const shouldGzip = raw.byteLength > 1024 && acceptEnc.includes("gzip") && !contentType.includes("octet-stream");
  const out = shouldGzip ? gzipSync(raw) : raw;
  res.setHeader("Content-Type", contentType);
  if (shouldGzip) res.setHeader("Content-Encoding", "gzip");
  res.setHeader("Content-Length", out.byteLength);
  res.writeHead(status);
  res.end(out);
}

function readJsonBody(req: IncomingMessage, maxBytes: number): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on("data", (chunk: Buffer) => {
      total += chunk.byteLength;
      if (total > maxBytes) {
        reject(new Error("Request body exceeds maximum allowed size."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          reject(new Error("Request JSON body must be an object."));
          return;
        }
        resolve(parsed as Record<string, unknown>);
      } catch {
        reject(new Error("Invalid JSON request body."));
      }
    });
    req.on("error", reject);
  });
}

/**
 * Create a self-hosted zero-dependency Kharta REST & OpenAPI 3.1 HTTP server.
 */
export function createKhartaServer(options: KhartaServerOptions = {}): Server {
  const host = options.host ?? "127.0.0.1";
  const port = options.port ?? 4321;
  const cors = options.corsOrigin ?? "*";
  const maxBodyBytes = options.maxBodyBytes ?? 256 * 1024;
  const limiter = new TokenBucketLimiter(options.maxRequestsPerMinute ?? 300);

  let spatialReady: Promise<{
    reg: { features: Awaited<ReturnType<typeof loadRegions>>["features"]; tree: StaticRTree };
    prov: { features: Awaited<ReturnType<typeof loadProvinces>>["features"]; tree: StaticRTree };
    com: { features: Awaited<ReturnType<typeof loadCommunes>>["features"]; tree: StaticRTree };
  }> | null = null;

  const getSpatial = () => {
    if (!spatialReady) {
      spatialReady = (async () => {
        const [reg, prov, com] = await Promise.all([loadRegions(1), loadProvinces(1), loadCommunes(1)]);
        return {
          reg: { features: reg.features, tree: new StaticRTree(reg.features.map((f) => f.bbox)) },
          prov: { features: prov.features, tree: new StaticRTree(prov.features.map((f) => f.bbox)) },
          com: { features: com.features, tree: new StaticRTree(com.features.map((f) => f.bbox)) },
        };
      })();
    }
    return spatialReady;
  };

  const finiteParam = (raw: string | null, fallback: number): number => {
    if (raw === null || raw.trim() === "") return fallback;
    const v = Number(raw);
    return Number.isFinite(v) ? v : fallback;
  };

  return createServer(async (req, res) => {
    const method = req.method ?? "GET";
    if (method === "OPTIONS") {
      res.setHeader("Access-Control-Allow-Origin", cors);
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      res.writeHead(204);
      res.end();
      return;
    }

    const ip = String(req.socket.remoteAddress ?? "local");
    if (!limiter.allow(ip)) {
      sendBody(req, res, 429, JSON.stringify({ error: "Rate limit exceeded" }), "application/json", cors);
      return;
    }

    try {
      const url = new URL(req.url ?? "/", `http://${host}:${port}`);
      const p = url.pathname;

      if (p === "/v1/health") {
        sendBody(req, res, 200, JSON.stringify({ status: "ok", version: "0.8.0" }), "application/json", cors);
        return;
      }
      if (p === "/v1/docs") {
        sendBody(req, res, 200, renderApiDocsHtml(`http://${host}:${port}`), "text/html; charset=utf-8", cors);
        return;
      }
      if (p === "/v1/openapi.json") {
        sendBody(req, res, 200, JSON.stringify(buildOpenApiSpec(`http://${host}:${port}`), null, 2), "application/json", cors);
        return;
      }

      const tileMatch = /^\/v1\/layers\/(national|regions|provinces|communes|arrondissements)\/([0-3])\.khb$/.exec(p);
      if (tileMatch) {
        try {
          const bytes = await readLayerBytes(`${tileMatch[1]}.lod${tileMatch[2]}.khb`);
          sendBody(req, res, 200, bytes, "application/octet-stream", cors);
        } catch {
          sendBody(req, res, 404, JSON.stringify({ error: "Tile LOD not available for this layer." }), "application/json", cors);
        }
        return;
      }

      if (p === "/v1/geocode") {
        const q = url.searchParams.get("q") ?? "";
        const rawLim = url.searchParams.get("limit");
        const parsedLim = rawLim && rawLim.trim() !== "" ? Number(rawLim) : 8;
        const limit = Number.isFinite(parsedLim) ? Math.min(50, Math.max(1, Math.floor(parsedLim))) : 8;
        const idx = await createDefaultSearchIndex();
        sendBody(req, res, 200, JSON.stringify(idx.search(q, { limit })), "application/json", cors);
        return;
      }

      if (p === "/v1/neighbourhoods") {
        const q = url.searchParams.get("q") ?? "";
        const rawLim = url.searchParams.get("limit");
        const parsedLim = rawLim && rawLim.trim() !== "" ? Number(rawLim) : 20;
        const limit = Number.isFinite(parsedLim) ? Math.min(100, Math.max(1, Math.floor(parsedLim))) : 20;
        const nb = await loadNeighbourhoods();
        sendBody(req, res, 200, JSON.stringify(searchNeighbourhoods(nb, q, { limit })), "application/json", cors);
        return;
      }

      if (p === "/v1/lookup") {
        const lonRaw = url.searchParams.get("lon");
        const latRaw = url.searchParams.get("lat");
        const lon = lonRaw !== null && lonRaw.trim() !== "" ? Number(lonRaw) : NaN;
        const lat = latRaw !== null && latRaw.trim() !== "" ? Number(latRaw) : NaN;
        if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
          sendBody(req, res, 400, JSON.stringify({ error: "Provide finite lon and lat query params." }), "application/json", cors);
          return;
        }
        const sp = await getSpatial();
        const findIn = (b: { features: typeof sp.reg.features; tree: StaticRTree }) => {
          for (const i of b.tree.searchPoint(lon, lat)) {
            const f = b.features[i]!;
            if (pointInMultiPolygon(lon, lat, f.polygons, f.bbox)) return f.meta;
          }
          return null;
        };
        sendBody(req, res, 200, JSON.stringify({ region: findIn(sp.reg), province: findIn(sp.prov), commune: findIn(sp.com) }), "application/json", cors);
        return;
      }

      if (p === "/v1/route") {
        const from = url.searchParams.get("from") ?? "";
        const to = url.searchParams.get("to") ?? "";
        const opt = url.searchParams.get("optimize") === "time" ? "time" : "distance";
        const [idx, router] = await Promise.all([createDefaultSearchIndex(), createDefaultRouter()]);
        const toHub = (q: string) => {
          const hit = idx.search(q, { limit: 3 })[0];
          if (!hit) return null;
          return router.getHub(hit.entry.code)?.code ?? (hit.entry.centroid ? router.nearestHub(hit.entry.centroid)?.code ?? null : null);
        };
        const a = toHub(from);
        const b = toHub(to);
        if (!a || !b) {
          sendBody(req, res, 404, JSON.stringify({ error: "Origin or destination not found." }), "application/json", cors);
          return;
        }
        sendBody(req, res, 200, JSON.stringify(router.route(a, b, opt)), "application/json", cors);
        return;
      }

      if (p === "/v1/intel/regions") {
        sendBody(req, res, 200, JSON.stringify(await loadRegionsIntel()), "application/json", cors);
        return;
      }

      if (p === "/v1/intel/provinces") {
        sendBody(req, res, 200, JSON.stringify(await loadProvincesIntel()), "application/json", cors);
        return;
      }

      const statsMatch = /^\/v1\/stats\/([a-zA-Z0-9]+)$/.exec(p);
      if (statsMatch) {
        const metric = statsMatch[1]! as RegionMetricKey;
        const [intel, adj] = await Promise.all([loadRegionsIntel(), loadAdjacency()]);
        const map = buildRegionMetricMap(intel, metric);
        const vals = Object.values(map);
        sendBody(
          req,
          res,
          200,
          JSON.stringify({ metric, gini: giniCoefficient(vals), hhi: hhiIndex(vals), moransI: moransI(map, adj.regions), gearysC: gearysC(map, adj.regions), hotspots: getisOrdGiStar(map, adj.regions), ranking: rankRegionsByMetric(intel, metric) }),
          "application/json",
          cors
        );
        return;
      }

      const stdMatch = /^\/v1\/standards\/(rib|iban|ice|cin|phone)$/.exec(p);
      if (stdMatch) {
        const val = url.searchParams.get("value") ?? "";
        const kind = stdMatch[1]!;
        const out =
          kind === "rib" ? validateRib(val) :
          kind === "iban" ? validateMoroccanIban(val) :
          kind === "ice" ? validateIce(val) :
          kind === "cin" ? validateCin(val) :
          parseMoroccanPhone(val);
        sendBody(req, res, 200, JSON.stringify(out), "application/json", cors);
        return;
      }

      if (p === "/v1/pii/redact" && method === "POST") {
        const body = await readJsonBody(req, maxBodyBytes);
        sendBody(req, res, 200, JSON.stringify(redactPII(String(body.text ?? ""))), "application/json", cors);
        return;
      }

      const renderMatch = /^\/v1\/render\/(regions|provinces)\.svg$/.exec(p);
      if (renderMatch) {
        const layer = renderMatch[1] === "provinces" ? await loadProvinces(1) : await loadRegions(1);
        const theme = (url.searchParams.get("theme") ?? "zellige") as ThemeId;
        const lang = (url.searchParams.get("lang") ?? "fr") as "fr" | "ar" | "zgh";
        const svg = renderSvg(layer, { theme, labelLang: lang, showLabels: url.searchParams.get("labels") === "1" });
        sendBody(req, res, 200, svg, "image/svg+xml; charset=utf-8", cors);
        return;
      }

      if (p.startsWith("/v1/zellige.")) {
        const rawFold = Number(url.searchParams.get("fold") ?? 12);
        const fold = ([6, 8, 10, 12, 16].includes(rawFold) ? rawFold : 12) as SymmetryFold;
        const palette = (url.searchParams.get("palette") ?? "fez-cobalt") as ZelligePaletteId;
        const rawRadius = url.searchParams.get("radius");
        const parsedRadius = rawRadius && rawRadius.trim() !== "" ? Number(rawRadius) : 100;
        const radius = Number.isFinite(parsedRadius) ? Math.min(500, Math.max(16, parsedRadius)) : 100;
        const cell = buildZelligeRosette({ fold, radius, palette });
        if (p === "/v1/zellige.svg") sendBody(req, res, 200, exportZelligeSvg(cell, { palette }), "image/svg+xml; charset=utf-8", cors);
        else if (p === "/v1/zellige.dxf") sendBody(req, res, 200, exportZelligeDxf(cell), "application/dxf", cors);
        else if (p === "/v1/zellige.obj") sendBody(req, res, 200, exportZelligeObj(cell), "text/plain; charset=utf-8", cors);
        else if (p === "/v1/zellige.glsl") sendBody(req, res, 200, exportZelligeGlsl({ fold, palette }), "text/plain; charset=utf-8", cors);
        else sendBody(req, res, 404, JSON.stringify({ error: "Not found" }), "application/json", cors);
        return;
      }

      if (p === "/v1/sql" && method === "POST") {
        const body = await readJsonBody(req, maxBodyBytes);
        const query = String(body.query ?? "");
        const db = await loadMoroccoSqlDatabase();
        sendBody(req, res, 200, JSON.stringify(executeSql(query, db)), "application/json", cors);
        return;
      }

      if (p === "/v1/nlp/translit" && method === "POST") {
        const body = await readJsonBody(req, maxBodyBytes);
        const text = String(body.text ?? "");
        const to = String(body.to ?? "auto");
        const output =
          to === "ar" ? arabiziToArabic(text) :
          to === "arabizi" ? arabicToArabizi(text) :
          to === "latin" ? tifinaghToLatin(text) :
          /[\u2D30-\u2D7F]/.test(text) ? tifinaghToLatin(text) :
          /[\u0600-\u06FF]/.test(text) ? arabicToArabizi(text) :
          arabiziToArabic(text);
        sendBody(req, res, 200, JSON.stringify({ input: text, to, output }), "application/json", cors);
        return;
      }

      if (p === "/v1/nlp/address" && method === "POST") {
        const body = await readJsonBody(req, maxBodyBytes);
        sendBody(req, res, 200, JSON.stringify(parseMoroccanAddress(String(body.text ?? ""))), "application/json", cors);
        return;
      }

      if (p === "/v1/nlp/intent" && method === "POST") {
        const body = await readJsonBody(req, maxBodyBytes);
        sendBody(req, res, 200, JSON.stringify(classifyCodIntent(String(body.text ?? ""))), "application/json", cors);
        return;
      }

      if (p === "/v1/nlp/detect-lang" && method === "POST") {
        const body = await readJsonBody(req, maxBodyBytes);
        sendBody(req, res, 200, JSON.stringify(detectMoroccanLanguage(String(body.text ?? ""))), "application/json", cors);
        return;
      }

      if (p === "/v1/finance/tva" && method === "POST") {
        const body = await readJsonBody(req, maxBodyBytes);
        const rawLines = Array.isArray(body.lines) ? body.lines : [];
        const validRates = new Set([0, 7, 10, 14, 20]);
        const lines: InvoiceLineInput[] = rawLines.map((item) => {
          const obj = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
          const rate = Number(obj.tvaRate);
          const qty = Number(obj.quantity);
          const ht = Number(obj.unitPriceHtMad);
          if (!Number.isFinite(ht) || !Number.isFinite(qty) || !validRates.has(rate)) {
            throw new Error("Each invoice line requires finite unitPriceHtMad, quantity, and tvaRate in {0,7,10,14,20}.");
          }
          return {
            description: String(obj.description ?? "Item"),
            unitPriceHtMad: Math.max(0, ht),
            quantity: Math.max(0, qty),
            tvaRate: rate as InvoiceLineInput["tvaRate"],
          };
        });
        sendBody(req, res, 200, JSON.stringify(computeInvoiceTotals(lines)), "application/json", cors);
        return;
      }

      if (p === "/v1/finance/cod" && method === "POST") {
        const body = await readJsonBody(req, maxBodyBytes);
        const num = (k: string, d: number) => {
          const raw = body[k];
          if (raw === undefined || raw === null || (typeof raw === "string" && raw.trim() === "")) return d;
          const v = Number(raw);
          return Number.isFinite(v) ? v : d;
        };
        sendBody(
          req,
          res,
          200,
          JSON.stringify(
            simulateCodEconomics({
              rawOrders: num("rawOrders", 500),
              salePriceMad: num("salePriceMad", 299),
              cogsMad: num("cogsMad", 75),
              packagingMad: num("packagingMad", 8),
              cplMad: num("cplMad", 28),
              confirmationRatePct: num("confirmationRatePct", 72),
              deliveryRatePct: num("deliveryRatePct", 68),
              deliveryFeeMad: num("deliveryFeeMad", 35),
              returnFeeMad: num("returnFeeMad", 15),
            })
          ),
          "application/json",
          cors
        );
        return;
      }

      if (p === "/v1/lookup/omni" && (method === "GET" || method === "POST")) {
        const q = method === "POST"
          ? String((await readJsonBody(req, maxBodyBytes)).query ?? "")
          : (url.searchParams.get("q") ?? "");
        sendBody(req, res, 200, JSON.stringify(omniLookup(q)), "application/json", cors);
        return;
      }

      if (p === "/v1/lookup/scan" && method === "POST") {
        const body = await readJsonBody(req, maxBodyBytes);
        sendBody(req, res, 200, JSON.stringify(scanTextIntelligence(String(body.text ?? ""))), "application/json", cors);
        return;
      }

      if (p === "/v1/directory/banks" && method === "GET") {
        sendBody(req, res, 200, JSON.stringify(MOROCCAN_BANKS), "application/json", cors);
        return;
      }
      if (p === "/v1/directory/telecom" && method === "GET") {
        const num = url.searchParams.get("number") ?? "";
        sendBody(req, res, 200, JSON.stringify(resolvePhoneDetailed(num)), "application/json", cors);
        return;
      }
      if (p === "/v1/directory/plates" && method === "GET") {
        const plate = url.searchParams.get("plate");
        sendBody(req, res, 200, JSON.stringify(plate ? decodeMoroccanPlate(plate) : MOROCCO_PLATE_CODES), "application/json", cors);
        return;
      }
      if (p === "/v1/directory/cin" && method === "GET") {
        const prefix = url.searchParams.get("prefix");
        sendBody(req, res, 200, JSON.stringify(prefix ? lookupCinSeries(prefix) : MOROCCO_CIN_SERIES), "application/json", cors);
        return;
      }
      if (p === "/v1/directory/airports" && method === "GET") {
        sendBody(req, res, 200, JSON.stringify(MOROCCO_AIRPORTS), "application/json", cors);
        return;
      }
      if (p === "/v1/directory/ports" && method === "GET") {
        sendBody(req, res, 200, JSON.stringify(MOROCCO_PORTS), "application/json", cors);
        return;
      }
      if (p === "/v1/directory/stations" && method === "GET") {
        sendBody(req, res, 200, JSON.stringify(MOROCCO_RAIL_STATIONS), "application/json", cors);
        return;
      }
      if (p === "/v1/directory/tribunals" && method === "GET") {
        sendBody(req, res, 200, JSON.stringify(MOROCCO_RC_COURTS), "application/json", cors);
        return;
      }
      if (p === "/v1/directory/zones" && method === "GET") {
        sendBody(req, res, 200, JSON.stringify(MOROCCO_INDUSTRIAL_ZONES), "application/json", cors);
        return;
      }
      if (p === "/v1/directory/entities" && method === "GET") {
        sendBody(req, res, 200, JSON.stringify(MOROCCO_PUBLIC_ENTITIES), "application/json", cors);
        return;
      }
      if (p === "/v1/directory/ussd" && method === "GET") {
        sendBody(req, res, 200, JSON.stringify(MOROCCO_OPERATOR_USSD), "application/json", cors);
        return;
      }
      if (p === "/v1/directory/search" && method === "GET") {
        const q = url.searchParams.get("q") ?? "";
        const lim = Number(url.searchParams.get("limit") ?? 5);
        sendBody(req, res, 200, JSON.stringify(searchDirectory(q, Number.isFinite(lim) && lim > 0 ? Math.min(25, Math.floor(lim)) : 5)), "application/json", cors);
        return;
      }

      if (p === "/v1/logistics/quote" && method === "POST") {
        const body = await readJsonBody(req, maxBodyBytes);
        const origin = String(body.origin ?? "");
        const destination = String(body.destination ?? "");
        if (!origin || !destination) {
          sendBody(req, res, 400, JSON.stringify({ error: "origin and destination are required" }), "application/json", cors);
          return;
        }
        const weightKg = Number(body.weightKg ?? 1);
        const codAmountMad = Number(body.codAmountMad ?? 0);
        const lengthCm = Number(body.lengthCm ?? 0);
        const widthCm = Number(body.widthCm ?? 0);
        const heightCm = Number(body.heightCm ?? 0);
        const shipDateIso = typeof body.shipDateIso === "string" ? body.shipDateIso : undefined;
        const quotes = compareCarrierQuotes({
          origin,
          destination,
          weightKg: Number.isFinite(weightKg) ? weightKg : 1,
          codAmountMad: Number.isFinite(codAmountMad) ? codAmountMad : 0,
          lengthCm: Number.isFinite(lengthCm) ? lengthCm : 0,
          widthCm: Number.isFinite(widthCm) ? widthCm : 0,
          heightCm: Number.isFinite(heightCm) ? heightCm : 0,
          fragile: Boolean(body.fragile),
          ...(shipDateIso ? { shipDateIso } : {}),
        });
        sendBody(req, res, 200, JSON.stringify(quotes), "application/json", cors);
        return;
      }

      if (p === "/v1/logistics/optimize" && method === "POST") {
        const body = await readJsonBody(req, maxBodyBytes);
        const rawStops = Array.isArray(body.stops) ? body.stops : [];
        const stops: DeliveryStop[] = rawStops.map((s, idx) => {
          const obj = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
          const lon = Number(obj.lon);
          const lat = Number(obj.lat);
          if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
            throw new Error(`Stop #${idx + 1} requires finite numeric lon and lat.`);
          }
          return {
            id: String(obj.id ?? idx + 1),
            label: String(obj.label ?? `Stop ${idx + 1}`),
            lon,
            lat,
            ...(Number.isFinite(Number(obj.serviceMin)) ? { serviceMin: Number(obj.serviceMin) } : {}),
          };
        });
        sendBody(req, res, 200, JSON.stringify(optimizeDeliveryRoute(stops, { returnToOrigin: Boolean(body.returnToOrigin) })), "application/json", cors);
        return;
      }

      if (p === "/v1/calendar/holidays" && method === "GET") {
        const yearRaw = Number(url.searchParams.get("year") ?? 2026);
        const year = Number.isFinite(yearRaw) ? Math.min(2100, Math.max(1900, Math.floor(yearRaw))) : 2026;
        sendBody(req, res, 200, JSON.stringify(getMoroccanHolidays(year)), "application/json", cors);
        return;
      }

      if (p === "/v1/calendar/hijri" && method === "GET") {
        const iso = url.searchParams.get("date") ?? new Date().toISOString().slice(0, 10);
        const parsed = parseIsoDate(iso);
        if (!parsed) {
          sendBody(req, res, 400, JSON.stringify({ error: "Invalid ISO date (expected YYYY-MM-DD)" }), "application/json", cors);
          return;
        }
        const hijri = gregorianToHijri(parsed.year, parsed.month, parsed.day);
        sendBody(req, res, 200, JSON.stringify({ gregorian: iso, hijri, labelFr: formatHijriLabel(hijri, "fr"), labelAr: formatHijriLabel(hijri, "ar") }), "application/json", cors);
        return;
      }

      if (p === "/v1/calendar/business-days" && method === "GET") {
        const from = url.searchParams.get("from") ?? "";
        const to = url.searchParams.get("to") ?? "";
        if (!parseIsoDate(from) || !parseIsoDate(to)) {
          sendBody(req, res, 400, JSON.stringify({ error: "from and to must be valid YYYY-MM-DD dates" }), "application/json", cors);
          return;
        }
        const includeSaturday = url.searchParams.get("saturday") === "1";
        sendBody(
          req,
          res,
          200,
          JSON.stringify({ from, to, includeSaturday, businessDays: countMoroccanBusinessDaysBetween(from, to, { includeSaturday }) }),
          "application/json",
          cors
        );
        return;
      }

      // === v0.8 Tax, Payroll & Compliance ===
      if (p === "/v1/tax/payroll" && method === "GET") {
        const gross = Math.max(0, finiteParam(url.searchParams.get("gross"), 12000));
        const dependents = Math.max(0, Math.min(6, Math.floor(finiteParam(url.searchParams.get("dependents"), 0))));
        const yearRaw = url.searchParams.get("year") ?? "2026";
        const year = (["2024", "2025", "2026"].includes(yearRaw) ? yearRaw : "2026") as FiscalYearPackId;
        sendBody(req, res, 200, JSON.stringify(computePayroll({ grossMonthlyMad: gross, dependents, year })), "application/json", cors);
        return;
      }
      if (p === "/v1/tax/gross-from-net" && method === "GET") {
        const net = Math.max(0, finiteParam(url.searchParams.get("net"), 10000));
        const dependents = Math.max(0, Math.min(6, Math.floor(finiteParam(url.searchParams.get("dependents"), 0))));
        const yearRaw = url.searchParams.get("year") ?? "2026";
        const year = (["2024", "2025", "2026"].includes(yearRaw) ? yearRaw : "2026") as FiscalYearPackId;
        sendBody(req, res, 200, JSON.stringify(solveGrossFromNet(net, { dependents, year })), "application/json", cors);
        return;
      }
      if (p === "/v1/tax/is" && method === "GET") {
        const revenue = Math.max(0, finiteParam(url.searchParams.get("revenue"), 1000000));
        const profit = finiteParam(url.searchParams.get("profit"), 250000);
        const yearRaw = url.searchParams.get("year") ?? "2026";
        const year = (["2024", "2025", "2026"].includes(yearRaw) ? yearRaw : "2026") as FiscalYearPackId;
        sendBody(req, res, 200, JSON.stringify(computeCorporateIs({ annualRevenueHtMad: revenue, taxableProfitMad: profit, year })), "application/json", cors);
        return;
      }
      if (p === "/v1/tax/ae" && method === "GET") {
        const act = url.searchParams.get("activity") === "commerce_industry" ? "commerce_industry" : "services";
        const q1 = Math.max(0, finiteParam(url.searchParams.get("q1"), 30000));
        const q2 = Math.max(0, finiteParam(url.searchParams.get("q2"), 30000));
        const q3 = Math.max(0, finiteParam(url.searchParams.get("q3"), 30000));
        const q4 = Math.max(0, finiteParam(url.searchParams.get("q4"), 30000));
        sendBody(req, res, 200, JSON.stringify(computeAutoEntrepreneurTax({ activity: act, quarterlyRevenuesMad: [q1, q2, q3, q4] })), "application/json", cors);
        return;
      }
      if (p === "/v1/tax/real-estate" && method === "GET") {
        const price = Math.max(0, finiteParam(url.searchParams.get("price"), 950000));
        const kindRaw = url.searchParams.get("kind") ?? "built_residential";
        const kind = (["built_residential", "built_commercial", "terrain_nu", "social_housing"].includes(kindRaw) ? kindRaw : "built_residential") as "built_residential" | "built_commercial" | "terrain_nu" | "social_housing";
        sendBody(req, res, 200, JSON.stringify(computeAcquisitionCosts({ priceMad: price, kind })), "application/json", cors);
        return;
      }
      if (p === "/v1/tax/tpi" && method === "GET") {
        const purchase = Math.max(0, finiteParam(url.searchParams.get("purchase"), 700000));
        const sale = Math.max(0, finiteParam(url.searchParams.get("sale"), 1050000));
        const years = Math.max(0, finiteParam(url.searchParams.get("years"), 4));
        sendBody(req, res, 200, JSON.stringify(computeTpiResaleTax({ purchasePriceMad: purchase, salePriceMad: sale, yearsHeld: years })), "application/json", cors);
        return;
      }
      if (p === "/v1/tax/compare" && method === "GET") {
        const revenue = Math.max(0, finiteParam(url.searchParams.get("revenue"), 300000));
        const activity = url.searchParams.get("activity") === "commerce_industry" ? "commerce_industry" : "services";
        sendBody(req, res, 200, JSON.stringify(compareMoroccanRegimes({ annualRevenueHtMad: revenue, activity })), "application/json", cors);
        return;
      }
      if (p === "/v1/tax/rental" && method === "GET") {
        const rent = Math.max(0, finiteParam(url.searchParams.get("rent"), 6500));
        const cost = Math.max(0, finiteParam(url.searchParams.get("cost"), 1100000));
        sendBody(req, res, 200, JSON.stringify(computeRentalIncomeTax({ monthlyRentMad: rent, propertyTotalCostMad: cost })), "application/json", cors);
        return;
      }
      if (p === "/v1/tax/calendar" && method === "GET") {
        const year = Math.min(2100, Math.max(2020, Math.floor(finiteParam(url.searchParams.get("year"), 2026))));
        sendBody(req, res, 200, JSON.stringify(buildComplianceCalendar(year)), "application/json", cors);
        return;
      }

      // === v0.8 Multi-Modal Transport ===
      if (p === "/v1/transport/route" && method === "GET") {
        const from = url.searchParams.get("from") ?? "tanger";
        const to = url.searchParams.get("to") ?? "marrakech";
        const objRaw = url.searchParams.get("objective") ?? "fastest";
        const objective = (["fastest", "cheapest", "lowest_co2", "shortest"].includes(objRaw) ? objRaw : "fastest") as RouteObjective;
        const route = findMultiModalRoute(from, to, { objective });
        sendBody(req, res, route ? 200 : 404, JSON.stringify(route ?? { error: "Route not found" }), "application/json", cors);
        return;
      }
      if (p === "/v1/transport/compare" && method === "GET") {
        const from = url.searchParams.get("from") ?? "tanger";
        const to = url.searchParams.get("to") ?? "casa";
        sendBody(req, res, 200, JSON.stringify(compareMobilityOptions(from, to)), "application/json", cors);
        return;
      }
      if (p === "/v1/transport/trip-cost" && method === "GET") {
        const from = url.searchParams.get("from") ?? "casa";
        const to = url.searchParams.get("to") ?? "marrakech";
        const passengers = Math.max(1, Math.min(9, Math.floor(finiteParam(url.searchParams.get("passengers"), 1))));
        const est = estimateRoadTripCost(from, to, { passengers });
        sendBody(req, res, est ? 200 : 404, JSON.stringify(est ?? { error: "Road route not found" }), "application/json", cors);
        return;
      }
      if (p === "/v1/transport/reachable" && method === "GET") {
        const from = url.searchParams.get("from") ?? "rabat";
        const maxMin = Math.max(1, finiteParam(url.searchParams.get("maxMin"), 120));
        sendBody(req, res, 200, JSON.stringify(computeReachableHubs(from, maxMin)), "application/json", cors);
        return;
      }
      if (p === "/v1/transport/urban" && method === "GET") {
        const city = url.searchParams.get("city") ?? "";
        sendBody(req, res, 200, JSON.stringify(listUrbanLinesByCity(city)), "application/json", cors);
        return;
      }
      if (p === "/v1/transport/timetables" && method === "GET") {
        const corridor = (url.searchParams.get("corridor") ?? "").toLowerCase();
        const rows = corridor
          ? ONCF_CORRIDOR_SCHEDULES.filter((s) => s.id.includes(corridor) || s.fromId.includes(corridor) || s.toId.includes(corridor))
          : ONCF_CORRIDOR_SCHEDULES;
        sendBody(req, res, 200, JSON.stringify(rows), "application/json", cors);
        return;
      }
      if (p === "/v1/transport/tolls" && method === "GET") {
        const hw = (url.searchParams.get("highway") ?? "").toUpperCase();
        const clsRaw = finiteParam(url.searchParams.get("class"), 1);
        const vehicleClass = (clsRaw === 2 ? 2 : clsRaw === 3 ? 3 : 1) as VehicleClass;
        const segs = hw ? ADM_TOLL_SEGMENTS.filter((s) => s.highway === hw) : ADM_TOLL_SEGMENTS;
        sendBody(req, res, 200, JSON.stringify({ vehicleClass, count: segs.length, segments: segs }), "application/json", cors);
        return;
      }

      // === v0.8 Darija Corpus ===
      if (p === "/v1/darija/lexicon" && method === "GET") {
        const q = url.searchParams.get("q") ?? "";
        const catRaw = url.searchParams.get("category");
        const regRaw = url.searchParams.get("region");
        const results = searchFullDarijaLexicon(q, {
          ...(catRaw ? { category: catRaw as LexiconCategory } : {}),
          ...(regRaw ? { region: regRaw as DialectRegion } : {}),
          limit: 60,
        });
        sendBody(req, res, 200, JSON.stringify({ total: results.length, legacyCoreCount: searchDarijaCorpus("").length, results }), "application/json", cors);
        return;
      }
      if (p === "/v1/darija/etymology" && method === "GET") {
        const place = url.searchParams.get("place") ?? "Marrakech";
        sendBody(req, res, 200, JSON.stringify(analyzeToponymEtymology(place)), "application/json", cors);
        return;
      }
      if (p === "/v1/darija/dedupe" && method === "POST") {
        const body = await readJsonBody(req, maxBodyBytes);
        const items: Array<{ id: string; rawAddress: string; city?: string; postcode?: string; phone?: string }> = [];
        if (Array.isArray(body.addresses)) {
          body.addresses.forEach((a, idx) => {
            if (typeof a === "string") {
              items.push({ id: `addr-${idx + 1}`, rawAddress: a });
            } else if (a && typeof a === "object" && !Array.isArray(a)) {
              const rec = a as Record<string, unknown>;
              if (typeof rec.rawAddress === "string") {
                items.push({
                  id: typeof rec.id === "string" && rec.id.trim() ? rec.id : `addr-${idx + 1}`,
                  rawAddress: rec.rawAddress,
                  ...(typeof rec.city === "string" ? { city: rec.city } : {}),
                  ...(typeof rec.postcode === "string" ? { postcode: rec.postcode } : {}),
                  ...(typeof rec.phone === "string" ? { phone: rec.phone } : {}),
                });
              }
            }
          });
        }
        sendBody(req, res, 200, JSON.stringify(deduplicateAddresses(items)), "application/json", cors);
        return;
      }
      if (p === "/v1/darija/risk" && method === "GET") {
        const text = url.searchParams.get("text") ?? "";
        sendBody(req, res, 200, JSON.stringify(scoreCodOrderMessage(text)), "application/json", cors);
        return;
      }
      if (p === "/v1/darija/proverbs" && method === "GET") {
        const q = url.searchParams.get("q") ?? "";
        sendBody(req, res, 200, JSON.stringify(searchMoroccanProverbs(q)), "application/json", cors);
        return;
      }

      // === v0.8 Geo Simulation ===
      if (p === "/v1/sim/hubs" && method === "GET") {
        const k = Math.max(1, Math.min(8, Math.floor(finiteParam(url.searchParams.get("k"), 3))));
        sendBody(req, res, 200, JSON.stringify(optimizeWarehouseHubs(k)), "application/json", cors);
        return;
      }
      if (p === "/v1/sim/solar" && method === "GET") {
        const city = url.searchParams.get("city") ?? "Ouarzazate";
        const kwp = Math.max(0.1, finiteParam(url.searchParams.get("kwp"), 5));
        sendBody(
          req,
          res,
          200,
          JSON.stringify({
            summary: estimateSolarPvYield({ cityOrRegionCode: city, systemKwp: kwp }),
            monthly: computeMonthlySolarCurve({ cityOrRegionCode: city, systemKwp: kwp }),
          }),
          "application/json",
          cors
        );
        return;
      }
      if (p === "/v1/sim/wind" && method === "GET") {
        const site = url.searchParams.get("site") ?? "dakhla";
        const mw = Math.max(0.1, finiteParam(url.searchParams.get("mw"), 50));
        sendBody(req, res, 200, JSON.stringify(estimateWindFarmYield(site, mw)), "application/json", cors);
        return;
      }

      // === v0.8 Open Data & Knowledge Graph ===
      if (p === "/v1/open-data/education" && method === "GET") {
        sendBody(req, res, 200, JSON.stringify(findEducation(url.searchParams.get("q") ?? "")), "application/json", cors);
        return;
      }
      if (p === "/v1/open-data/nature" && method === "GET") {
        sendBody(req, res, 200, JSON.stringify(findNatureLandmarks(url.searchParams.get("q") ?? "")), "application/json", cors);
        return;
      }
      if (p === "/v1/open-data/crosswalk" && method === "GET") {
        const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
        const rows = q
          ? MOROCCO_REGION_CROSSWALK.filter((r) => r.regionCode === q || r.nameFr.toLowerCase().includes(q) || r.chefLieu.toLowerCase().includes(q))
          : MOROCCO_REGION_CROSSWALK;
        sendBody(req, res, 200, JSON.stringify(rows), "application/json", cors);
        return;
      }
      if (p === "/v1/open-data/provinces" && method === "GET") {
        sendBody(req, res, 200, JSON.stringify(findProvinceCrosswalk(url.searchParams.get("q") ?? "")), "application/json", cors);
        return;
      }
      if (p === "/v1/open-data/infrastructure" && method === "GET") {
        const q = url.searchParams.get("q") ?? "";
        const cat = url.searchParams.get("category") ?? undefined;
        sendBody(req, res, 200, JSON.stringify(findInfrastructure(q, cat as InfrastructureAsset["category"] | undefined)), "application/json", cors);
        return;
      }
      if (p === "/v1/open-data/graph-path" && method === "GET") {
        const from = url.searchParams.get("from") ?? "region:06";
        const to = url.searchParams.get("to") ?? "region:01";
        const graph = buildMoroccoKnowledgeGraph();
        sendBody(req, res, 200, JSON.stringify({ from, to, path: findGraphPath(graph, from, to) }), "application/json", cors);
        return;
      }

      // === v0.8 Geo Diff & MapLibre Styles ===
      if (p === "/v1/geo/diff" && method === "POST") {
        const body = await readJsonBody(req, maxBodyBytes);
        const baseline = (body.baseline ?? {}) as { features?: never[] };
        const candidate = (body.candidate ?? {}) as { features?: never[] };
        sendBody(req, res, 200, JSON.stringify(diffMoroccoGeoJson(baseline, candidate)), "application/json", cors);
        return;
      }
      const styleMatch = /^\/v1\/geo\/style\/(zellige|obsidian|atlas|sahara|light|print)\.json$/.exec(p);
      if (styleMatch && method === "GET") {
        sendBody(req, res, 200, JSON.stringify(exportMapLibreStyle(styleMatch[1] as MapStyleThemeId), null, 2), "application/json", cors);
        return;
      }

      sendBody(req, res, 404, JSON.stringify({ error: "Route not found" }), "application/json", cors);
    } catch (err) {
      sendBody(
        req,
        res,
        500,
        JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
        "application/json",
        cors
      );
    }
  });
}

export { buildOpenApiSpec };
