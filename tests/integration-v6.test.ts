import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { createKhartaServer } from "../packages/server/src/index.js";

let server: Server;
let baseUrl = "";

beforeAll(async () => {
  server = createKhartaServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  const addr = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

describe("Kharta v0.6 REST API", () => {
  test("OpenAPI reports 0.8.0 and includes v0.6 paths", async () => {
    const res = await fetch(`${baseUrl}/v1/openapi.json`);
    expect(res.status).toBe(200);
    const spec = (await res.json()) as { info: { version: string }; paths: Record<string, unknown> };
    expect(spec.info.version).toBe("0.8.0");
    expect(spec.paths["/v1/lookup/omni"]).toBeDefined();
    expect(spec.paths["/v1/directory/telecom"]).toBeDefined();
    expect(spec.paths["/v1/logistics/quote"]).toBeDefined();
    expect(spec.paths["/v1/calendar/holidays"]).toBeDefined();
  });

  test("omni lookup, text scan, and directory endpoints return live data", async () => {
    const omni = await (await fetch(`${baseUrl}/v1/lookup/omni?q=0661234567`)).json() as { detectedKind: string; cards: Array<{ badge: string }> };
    expect(omni.detectedKind).toBe("phone");
    expect(omni.cards[0]?.badge).toBe("IAM");

    const scanRes = await fetch(`${baseUrl}/v1/lookup/scan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "Tel 0700123456, Plate 12345-أ-26, CIN BE123456" }),
    });
    expect(scanRes.status).toBe(200);
    const scan = (await scanRes.json()) as { maskedCount: number; cards: Array<{ kind: string }> };
    expect(scan.maskedCount).toBeGreaterThanOrEqual(2);
    expect(scan.cards.some((c) => c.kind === "plate")).toBe(true);

    const banks = (await (await fetch(`${baseUrl}/v1/directory/banks`)).json()) as unknown[];
    expect(banks.length).toBeGreaterThanOrEqual(25);

    const tel = (await (await fetch(`${baseUrl}/v1/directory/telecom?number=0663123456`)).json()) as { operator: { id: string } };
    expect(tel.operator.id).toBe("orange");

    const plate = (await (await fetch(`${baseUrl}/v1/directory/plates?plate=12345-%D8%A3-26`)).json()) as { prefectureCode: number };
    expect(plate.prefectureCode).toBe(26);

    const dir = (await (await fetch(`${baseUrl}/v1/directory/search?q=Midparc`)).json()) as { zones: unknown[] };
    expect(dir.zones.length).toBeGreaterThanOrEqual(1);
  });

  test("logistics and calendar endpoints handle valid & invalid requests cleanly", async () => {
    const qRes = await fetch(`${baseUrl}/v1/logistics/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ origin: "Casablanca", destination: "Agadir", weightKg: 2, codAmountMad: 350 }),
    });
    expect(qRes.status).toBe(200);
    const quotes = (await qRes.json()) as Array<{ totalMad: number }>;
    expect(quotes.length).toBeGreaterThanOrEqual(3);

    const badQuote = await fetch(`${baseUrl}/v1/logistics/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ origin: "" }),
    });
    expect(badQuote.status).toBe(400);

    const hols = (await (await fetch(`${baseUrl}/v1/calendar/holidays?year=2026`)).json()) as Array<{ id: string }>;
    expect(hols.some((h) => h.id === "yennayer")).toBe(true);

    const hijri = (await (await fetch(`${baseUrl}/v1/calendar/hijri?date=2026-12-20`)).json()) as { hijri: { year: number } };
    expect(hijri.hijri.year).toBeGreaterThan(1440);

    const bd = (await (await fetch(`${baseUrl}/v1/calendar/business-days?from=2026-01-12&to=2026-01-16`)).json()) as { businessDays: number };
    expect(bd.businessDays).toBe(3);

    const badHijri = await fetch(`${baseUrl}/v1/calendar/hijri?date=not-a-date`);
    expect(badHijri.status).toBe(400);
  });
});

describe("Kharta v0.6 MCP & CLI", () => {
  test("MCP exposes 36 tools and answers kharta_omni_lookup", () => {
    const payload = [
      JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
      JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
      JSON.stringify({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "kharta_omni_lookup", arguments: { query: "0700123456" } } }),
    ].join("\n") + "\n";

    const run = spawnSync("node", ["packages/mcp/dist/server.js"], { input: payload, encoding: "utf8" });
    expect(run.status).toBe(0);
    const lines = run.stdout.trim().split("\n").map((l) => JSON.parse(l) as { id: number; result: { tools?: unknown[]; serverInfo?: { version: string }; content?: Array<{ text: string }> } });
    expect(lines.find((l) => l.id === 1)?.result.serverInfo?.version).toBe("0.8.0");
    expect(lines.find((l) => l.id === 2)?.result.tools?.length).toBe(36);
    expect(lines.find((l) => l.id === 3)?.result.content?.[0]?.text).toContain("INWI");
  });

  test("CLI v0.6 commands execute cleanly", () => {
    const look = spawnSync("node", ["packages/cli/dist/cli.js", "lookup", "0661234567"], { encoding: "utf8" });
    expect(look.status).toBe(0);
    expect(look.stdout).toContain("IAM");

    const plate = spawnSync("node", ["packages/cli/dist/cli.js", "plate", "12345-أ-26"], { encoding: "utf8" });
    expect(plate.status).toBe(0);
    expect(plate.stdout).toContain("Marrakech");

    const bank = spawnSync("node", ["packages/cli/dist/cli.js", "bank", "007"], { encoding: "utf8" });
    expect(bank.status).toBe(0);
    expect(bank.stdout).toContain("BCMAMAMC");

    const hol = spawnSync("node", ["packages/cli/dist/cli.js", "holiday", "2026"], { encoding: "utf8" });
    expect(hol.status).toBe(0);
    expect(hol.stdout).toContain("yennayer");
  });
});
