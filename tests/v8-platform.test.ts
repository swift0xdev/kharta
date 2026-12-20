import { get as httpGet } from "node:http";
import { describe, expect, test } from "bun:test";
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { runChunkedBatch, runWithConcurrency } from "../packages/worker-pool/src/index.js";
import {
  buildProvinceInsertSql,
  createPureTsKernel,
  decodeCompactChunk,
  dequantizeDeltaRing,
  diffMoroccoGeoJson,
  diffReportToSarif,
  encodeCompactChunk,
  exportMapLibreStyle,
  formatDiffSummaryTable,
  generatePostGisSchemaSql,
  generateSqliteSchemaSql,
  quantizeDeltaRing,
} from "../packages/wasm-bridge/src/index.js";
import { MOROCCO_PROVINCES_75 } from "../packages/ma-open-data/src/index.js";
import { buildSuiteNavHtml, escapeHtml, formatDurationMin, formatMad, formatPlateBidiHtml } from "../packages/ui-kit/src/index.js";
import { createKhartaServer } from "../packages/server/src/index.js";
import { startUnifiedServer } from "../scripts/serve-all.mjs";

describe("Kharta v0.8 Platform Integration", () => {
  test("@kharta/worker-pool processes chunked & concurrent batches identically", async () => {
    const nums = Array.from({ length: 120 }, (_, i) => i + 1);
    const out = await runChunkedBatch(nums, (n) => n * 2, { chunkSize: 25, yieldToEventLoop: false });
    expect(out.results.length).toBe(120);
    expect(out.results[119]).toBe(240);
    expect(out.stats.chunks).toBe(5);

    const conc = await runWithConcurrency([1, 2, 3, 4], 2, async (x) => x + 10);
    expect(conc).toEqual([11, 12, 13, 14]);
  });

  test("@kharta/wasm-bridge codecs, styles, SQL DDL & southern-border diff guard", async () => {
    const k = createPureTsKernel();
    expect(k.backend).toBe("pure-ts");
    expect(k.haversineKm(-7.59, 33.57, -6.85, 34.02)).toBeGreaterThan(75);
    expect(k.crc32(new TextEncoder().encode("kharta"))).toBeGreaterThan(0);

    const style = exportMapLibreStyle("zellige");
    expect(style.version).toBe(8);
    expect(generatePostGisSchemaSql()).toContain("CREATE TABLE IF NOT EXISTS kharta.regions");
    expect(generateSqliteSchemaSql()).toContain("CREATE TABLE IF NOT EXISTS provinces");
    expect(buildProvinceInsertSql(MOROCCO_PROVINCES_75.slice(0, 2))).toContain("INSERT INTO provinces");

    const ring = [[-7.59, 33.57], [-6.85, 34.02], [-5.83, 35.76]] as const;
    const deltas = quantizeDeltaRing(ring);
    const restored = dequantizeDeltaRing(deltas);
    expect(restored[0]![0]).toBeCloseTo(-7.59, 4);

    const bin = encodeCompactChunk([{ id: "06", props: { name: "Casa" }, deltaCoords: deltas }]);
    const dec = decodeCompactChunk(bin);
    expect(dec.featureCount).toBe(1);
    expect(dec.features[0]!.id).toBe("06");

    const regionsGeo = JSON.parse(
      await readFile(resolve(process.cwd(), "packages/data/data/regions.geojson"), "utf8")
    ) as { features: Array<{ properties?: { code?: string } }> };
    const cropped = { features: regionsGeo.features.filter((f) => f.properties?.code !== "12") };
    const diff = diffMoroccoGeoJson(regionsGeo, cropped);
    expect(diff.southernCoverageLost).toBe(true);
    expect(diff.removedIds).toContain("12");
    expect(diffReportToSarif(diff).runs[0]!.results.length).toBeGreaterThan(0);
    expect(formatDiffSummaryTable(diff)).toContain("REGRESSION DETECTED");
  });

  test("@kharta/ui-kit XSS safety & formatters", () => {
    expect(escapeHtml("<img src=x onerror=1>")).toBe("&lt;img src=x onerror=1&gt;");
    expect(formatPlateBidiHtml("12345-أ-26")).toContain('dir="ltr"');
    expect(formatMad(1234.5)).toContain("MAD");
    expect(formatDurationMin(135)).toBe("2h 15m");
    expect(buildSuiteNavHtml("mobility")).toContain("/fiscal-lab/");
  });

  test("@kharta/server v0.8 exposes /v1/docs + new endpoints", async () => {
    const srv = createKhartaServer({ host: "127.0.0.1", port: 0, maxRequestsPerMinute: 600 });
    await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
    const addr = srv.address();
    const port = typeof addr === "object" && addr ? addr.port : 0;
    try {
      const health = await (await fetch(`http://127.0.0.1:${port}/v1/health`)).json() as { version: string };
      expect(health.version).toBe("1.0.1");
      const docsHtml = await (await fetch(`http://127.0.0.1:${port}/v1/docs`)).text();
      expect(docsHtml).toContain("Kharta Offline API Explorer");

      const pay = await (await fetch(`http://127.0.0.1:${port}/v1/tax/payroll?gross=12000`)).json() as { netMonthlyMad: number };
      expect(pay.netMonthlyMad).toBeGreaterThan(8000);

      const rt = await (await fetch(`http://127.0.0.1:${port}/v1/transport/route?from=tanger&to=casa`)).json() as { totalDistanceKm: number };
      expect(rt.totalDistanceKm).toBeGreaterThan(250);

      const hubs = await (await fetch(`http://127.0.0.1:${port}/v1/sim/hubs?k=3`)).json() as { selectedHubs: unknown[] };
      expect(hubs.selectedHubs.length).toBe(3);

      const provs = await (await fetch(`http://127.0.0.1:${port}/v1/open-data/provinces`)).json() as unknown[];
      expect(provs.length).toBe(75);

      const docsResp = await fetch(`http://127.0.0.1:${port}/v1/docs`);
      expect(docsResp.headers.get("content-security-policy")).toContain("default-src 'self'");

      const badHubs = await fetch(`http://127.0.0.1:${port}/v1/sim/hubs?k=abc`);
      expect(badHubs.status).toBe(200);
      const badHubsJson = await badHubs.json() as { selectedHubs: unknown[] };
      expect(badHubsJson.selectedHubs.length).toBe(3);

      const badCal = await fetch(`http://127.0.0.1:${port}/v1/tax/calendar?year=abc`);
      expect(badCal.status).toBe(200);

      const badDedupe = await fetch(`http://127.0.0.1:${port}/v1/darija/dedupe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addresses: [null, 123, { id: "a1", rawAddress: "Maarif Casablanca" }] }),
      });
      expect(badDedupe.status).toBe(200);
    } finally {
      await new Promise<void>((r) => srv.close(() => r()));
    }
  });

  test("Unified launcher serves SVG favicon, 404 unknown paths, CSP on /, and 403 on traversal", async () => {
    const u = await startUnifiedServer({ host: "127.0.0.1", port: 0 });
    const base = `http://${u.host}:${u.port}`;
    try {
      const home = await fetch(`${base}/`);
      expect(home.headers.get("content-security-policy")).toContain("default-src 'self'");

      const fav = await fetch(`${base}/favicon.ico`);
      expect(fav.status).toBe(200);
      expect(fav.headers.get("content-type")).toContain("image/svg+xml");

      const miss = await fetch(`${base}/nonexistent-page`);
      expect(miss.status).toBe(404);

      const travStatus = await new Promise<number>((res, rej) => {
        httpGet({ hostname: u.host, port: u.port, path: "/studio/%2e%2e/%2e%2e/package.json" }, (r) => { r.resume(); res(r.statusCode ?? 0); }).on("error", rej);
      });
      expect(travStatus).toBe(403);
    } finally {
      await u.close();
    }
  });

  test("@kharta/mcp v0.8 exposes 36 tools via JSON-RPC stdio", async () => {
    const proc = spawn(process.execPath, [resolve(process.cwd(), "packages/mcp/dist/server.js")], {
      stdio: ["pipe", "pipe", "inherit"],
    });
    const out = await new Promise<string>((res, rej) => {
      let buf = "";
      const timer = setTimeout(() => rej(new Error("MCP timeout")), 8000);
      proc.stdout.on("data", (d) => {
        buf += d.toString("utf8");
        if (buf.split("\n").filter(Boolean).length >= 2) {
          clearTimeout(timer);
          proc.kill();
          res(buf);
        }
      });
      proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }) + "\n");
      proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }) + "\n");
    });
    const lines = out.trim().split("\n").map((l) => JSON.parse(l) as { result: { serverInfo?: { version: string }; tools?: unknown[] } });
    expect(lines[0]!.result.serverInfo?.version).toBe("0.8.0");
    expect(lines[1]!.result.tools?.length).toBe(36);
  });
});
