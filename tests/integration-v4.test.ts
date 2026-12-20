import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { executeSql, loadMoroccoSqlDatabase } from "../packages/sql-engine/src/index.js";
import { classifyCodIntent, parseMoroccanAddress } from "../packages/nlp-darija/src/index.js";
import { renderWaterfallChart } from "../packages/charts/src/index.js";
import { simulateCodEconomics } from "../packages/morocco-finance/src/index.js";
import { generateSyntheticCodOrders } from "../packages/testing-kit/src/index.js";
import { createKhartaServer } from "../packages/server/src/index.js";

const ROOT = resolve(import.meta.dir, "..");

describe("Kharta v0.4 End-to-End Integration", () => {
  test("processes synthetic multi-script COD orders -> NLP -> SQL -> Chart", async () => {
    const orders = generateSyntheticCodOrders(30, 2026);
    const db = await loadMoroccoSqlDatabase();
    let cityMatched = 0;
    let intentRecognized = 0;

    for (const o of orders) {
      const addr = parseMoroccanAddress(o.rawAddress);
      if (addr.communeCode) cityMatched++;
      const intent = classifyCodIntent(o.customerMessage);
      if (intent.intent !== "unknown") intentRecognized++;
    }

    expect(cityMatched).toBeGreaterThanOrEqual(25);
    expect(intentRecognized).toBeGreaterThanOrEqual(25);

    const topCommunes = executeSql(
      "SELECT code, fr, businesses FROM communes ORDER BY businesses DESC LIMIT 5",
      db
    );
    expect(topCommunes.rowCount).toBe(5);

    const sim = simulateCodEconomics({
      rawOrders: 500,
      salePriceMad: 299,
      cogsMad: 75,
      packagingMad: 8,
      cplMad: 28,
      confirmationRatePct: 72,
      deliveryRatePct: 68,
      deliveryFeeMad: 35,
      returnFeeMad: 15,
    });
    const wf = renderWaterfallChart([
      { label: "Revenue", value: sim.revenueMad, kind: "total" },
      { label: "Costs", value: -sim.totalCostsMad },
      { label: "Net", value: sim.netProfitMad, kind: "total" },
    ]);
    expect(wf).toContain("Revenue");
    expect(wf).toContain("</svg>");
  });

  test("HTTP Server v0.4 serves /v1/sql, /v1/nlp/*, and /v1/finance/*", async () => {
    const srv = createKhartaServer({ host: "127.0.0.1", port: 0, maxRequestsPerMinute: 200 });
    await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
    const addr = srv.address();
    if (!addr || typeof addr === "string") throw new Error("No server port");
    const base = `http://127.0.0.1:${addr.port}`;

    try {
      const sqlRes = await fetch(`${base}/v1/sql`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: "SELECT code, fr FROM regions ORDER BY growthPct DESC LIMIT 1" }),
      });
      expect(sqlRes.status).toBe(200);
      const sqlJson = (await sqlRes.json()) as { rows: Array<{ code: string }> };
      expect(sqlJson.rows[0]?.code).toBe("12");

      const addrRes = await fetch(`${base}/v1/nlp/address`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: "cha9a 4 imm 12 bd Anfa Maarif casa 0661234567" }),
      });
      expect(addrRes.status).toBe(200);
      const addrJson = (await addrRes.json()) as { city: string; apartment: string };
      expect(addrJson.city).toBe("Casablanca");
      expect(addrJson.apartment).toBe("4");

      const codRes = await fetch(`${base}/v1/finance/cod`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawOrders: 100, salePriceMad: 300, cogsMad: 80 }),
      });
      expect(codRes.status).toBe(200);
      const codJson = (await codRes.json()) as { revenueMad: number };
      expect(codJson.revenueMad).toBeGreaterThan(0);

      const oa = (await (await fetch(`${base}/v1/openapi.json`)).json()) as { paths: Record<string, unknown> };
      expect(oa.paths["/v1/sql"]).toBeDefined();
      expect(oa.paths["/v1/nlp/intent"]).toBeDefined();
    } finally {
      await new Promise<void>((r) => srv.close(() => r()));
    }
  });

  test("MCP v0.4 stdio exposes 16 tools and runs kharta_sql + kharta_parse_address", () => {
    const script = [
      JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
      JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
      JSON.stringify({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "kharta_sql", arguments: { query: "SELECT COUNT(*) AS n FROM regions" } } }),
      JSON.stringify({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "kharta_parse_address", arguments: { text: "appt 7 imm 2 hay Agdal Rabat 10000" } } }),
      "",
    ].join("\n");

    const proc = spawnSync("node", [resolve(ROOT, "packages/mcp/dist/server.js")], {
      input: script,
      encoding: "utf8",
      timeout: 15000,
    });
    expect(proc.status).toBe(0);
    const lines = proc.stdout.trim().split("\n").map((l) => JSON.parse(l) as { id: number; result: Record<string, unknown> });
    const listResp = lines.find((l) => l.id === 2)!;
    expect((listResp.result.tools as unknown[]).length).toBeGreaterThanOrEqual(16);

    const sqlResp = lines.find((l) => l.id === 3)!;
    const sqlText = ((sqlResp.result.content as Array<{ text: string }>)[0]!).text;
    expect(JSON.parse(sqlText).rows[0].n).toBe(12);

    const addrResp = lines.find((l) => l.id === 4)!;
    const addrText = ((addrResp.result.content as Array<{ text: string }>)[0]!).text;
    expect(JSON.parse(addrText).city).toBe("Rabat");
  });
});
