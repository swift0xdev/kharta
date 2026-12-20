import { describe, expect, test } from "bun:test";
import { createKhartaServer } from "../packages/server/src/index.js";
import { computeMonthlyPayroll } from "../packages/morocco-finance/src/index.js";
import { executeSql, loadMoroccoSqlDatabase } from "../packages/sql-engine/src/index.js";
import { parseCsv } from "../packages/formats/src/index.js";
import { formatCompact } from "../packages/charts/src/index.js";
import { classifyCodIntent } from "../packages/nlp-darija/src/index.js";
import { validateMoroccanIban, validateRib, buildRib } from "../packages/ma-standards/src/index.js";

describe("v0.5 audit regression fixes", () => {
  test("server guards version 1.0.1, missing .khb 404, empty lon/lat 400, NaN limit, non-object JSON & weak ETag", async () => {
    const srv = createKhartaServer({ host: "127.0.0.1", port: 0, maxRequestsPerMinute: 200 });
    await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
    const addr = srv.address();
    if (!addr || typeof addr === "string") throw new Error("No port");
    const base = `http://127.0.0.1:${addr.port}`;

    try {
      const h = (await (await fetch(`${base}/v1/health`)).json()) as { version: string };
      expect(h.version).toBe("1.0.1");

      const miss = await fetch(`${base}/v1/layers/communes/0.khb`);
      expect(miss.status).toBe(404);

      const emptyCoord = await fetch(`${base}/v1/lookup?lon=&lat=`);
      expect(emptyCoord.status).toBe(400);

      const nanLim = await fetch(`${base}/v1/geocode?q=casa&limit=abc`);
      expect(nanLim.status).toBe(200);
      const hits = (await nanLim.json()) as unknown[];
      expect(hits.length).toBeGreaterThan(0);

      const arrBody = await fetch(`${base}/v1/sql`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "[1,2,3]",
      });
      expect(arrBody.status).toBe(500);

      const r1 = await fetch(`${base}/v1/health`);
      const etag = r1.headers.get("etag")!;
      expect(r1.headers.get("vary")).toBe("Accept-Encoding");
      const r304 = await fetch(`${base}/v1/health`, {
        headers: { "If-None-Match": `W/${etag}` },
      });
      expect(r304.status).toBe(304);

      const badTva = await fetch(`${base}/v1/finance/tva`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: [{ description: "x", unitPriceHtMad: 100, quantity: 1, tvaRate: 99 }] }),
      });
      expect(badTva.status).toBe(500);

      const codEmpty = await fetch(`${base}/v1/finance/cod`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawOrders: "", salePriceMad: 300, cogsMad: 80 }),
      });
      expect(codEmpty.status).toBe(200);
      const codData = (await codEmpty.json()) as { rawOrders: number };
      expect(codData.rawOrders).toBe(500);
    } finally {
      await new Promise<void>((r) => srv.close(() => r()));
    }
  });

  test("payroll guards empty tax brackets cleanly", () => {
    expect(() =>
      computeMonthlyPayroll(10000, {
        label: "empty",
        cnssEmployeeRatePct: 4.48,
        cnssSalaryCapMad: 6000,
        amoEmployeeRatePct: 2.26,
        professionalExpenseRatePct: 25,
        professionalExpenseAnnualCapMad: 35000,
        familyDeductionPerDependentAnnualMad: 360,
        maxDependents: 6,
        irAnnualBrackets: [],
      })
    ).toThrow(/at least one bracket/);
  });

  test("sql-engine rejects blank queries and guards ABS('') against 0 coercion", async () => {
    const db = await loadMoroccoSqlDatabase();
    expect(() => executeSql("   ", db)).toThrow(/empty/);
    const res = executeSql("SELECT ABS('') AS a FROM regions LIMIT 1", db);
    expect(res.rows[0]?.a).toBeNull();
  });

  test("parseCsv handles quoted commas, BOM, and formatCompact guards NaN", () => {
    const parsed = parseCsv('\uFEFFcity,orders\r\n"Casablanca, Maroc",1200\r\nRabat,450');
    expect(parsed.rows.length).toBe(2);
    expect(parsed.rows[0]?.city).toBe("Casablanca, Maroc");
    expect(formatCompact(NaN, "%")).toBe("0%");
    expect(formatCompact(Infinity)).toBe("0");
  });

  test("IBAN validation exposes string rib compatible with validateRib lookup", () => {
    const rib = buildRib("007", "810", "0000123456789234");
    const r = validateRib(rib);
    const ib = validateMoroccanIban(r.iban!);
    expect(ib.valid).toBe(true);
    expect(typeof ib.rib).toBe("string");
    expect(validateRib(ib.rib!).bankName).toBe("Attijariwafa Bank");
  });

  test("Arabic Agdal (أكدال) does not trigger confirm intent", () => {
    const out = classifyCodIntent("عافاك بدل العنوان لحي أكدال الرباط");
    expect(out.intent).toBe("address_change");
  });
});
