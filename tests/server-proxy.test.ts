import { describe, expect, test } from "bun:test";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { buildRib } from "@kharta/ma-standards";
import { createKhartaServer } from "@kharta/server";
import { createPrivacyProxy, HashChainedAuditLog, redactJsonPayload, StreamRehydrator } from "@kharta/proxy";

async function listen(server: ReturnType<typeof createServer>): Promise<string> {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address() as AddressInfo;
  return `http://127.0.0.1:${addr.port}`;
}

describe("@kharta/server — OpenAPI 3.1 REST, .khb tiles, ETag & Zellige API", () => {
  test("serves health, openapi, geocode, tiles with ETag 304, standards & zellige DXF", async () => {
    const server = createKhartaServer({ maxRequestsPerMinute: 600 });
    const base = await listen(server);
    try {
      const h = await fetch(`${base}/v1/health`);
      expect(h.status).toBe(200);
      expect(h.headers.get("x-content-type-options")).toBe("nosniff");
      expect((await h.json()).status).toBe("ok");

      const spec = await (await fetch(`${base}/v1/openapi.json`)).json();
      expect(spec.openapi).toBe("3.1.0");
      expect(spec.paths["/v1/zellige.dxf"]).toBeDefined();

      const tile1 = await fetch(`${base}/v1/layers/regions/1.khb`);
      expect(tile1.status).toBe(200);
      const etag = tile1.headers.get("etag")!;
      const tile2 = await fetch(`${base}/v1/layers/regions/1.khb`, { headers: { "If-None-Match": etag } });
      expect(tile2.status).toBe(304);

      const geo = await (await fetch(`${base}/v1/geocode?q=da5la&limit=1`)).json();
      expect(geo[0].entry.fr).toBe("Dakhla");

      const stats = await (await fetch(`${base}/v1/stats/growthPct`)).json();
      expect(stats.ranking[0].code).toBe("12");

      const dxf = await (await fetch(`${base}/v1/zellige.dxf?fold=12`)).text();
      expect(dxf).toContain("POLYLINE");

      const lk = await (await fetch(`${base}/v1/lookup?lon=-13.2033&lat=27.1536`)).json();
      expect(lk.region.code).toBe("11");
    } finally {
      server.close();
    }
  });
});

describe("@kharta/proxy — CNDP Loi 09-08 LLM proxy & SSE split-chunk rehydration", () => {
  test("StreamRehydrator handles tokens split across arbitrary chunk boundaries", () => {
    const rib = buildRib("007", "810", "0000123456789234");
    const rh = new StreamRehydrator({ "<MA_RIB_1>": rib, "<MA_CIN_1>": "BE123456" });
    const parts = ["Hello <MA_RI", "B_1> and <", "MA", "_CIN_1", "> done."];
    const out = parts.map((p) => rh.push(p)).join("") + rh.flush();
    expect(out).toBe(`Hello ${rib} and BE123456 done.`);
  });

  test("redacts outbound JSON, rehydrates inbound SSE stream, and keeps valid hash-chained audit log", async () => {
    const rib = buildRib("230", "780", "1234567890123456");
    let seenUpstreamBody = "";
    const upstream = createServer(async (req, res) => {
      const chunks: Buffer[] = [];
      for await (const c of req) chunks.push(c as Buffer);
      seenUpstreamBody = Buffer.concat(chunks).toString("utf8");
      const parsed = JSON.parse(seenUpstreamBody);
      const echo = parsed.messages[0].content as string;
      res.writeHead(200, { "Content-Type": "text/event-stream" });
      const mid = Math.floor(echo.length / 2);
      res.write(`data: ${echo.slice(0, mid)}`);
      await new Promise((r) => setTimeout(r, 5));
      res.write(`${echo.slice(mid)}\n\n`);
      res.end();
    });
    const upUrl = await listen(upstream);
    const auditLog = new HashChainedAuditLog();
    const { server: proxy } = createPrivacyProxy({ upstreamBaseUrl: upUrl, auditLog });
    const proxyUrl = await listen(proxy);

    try {
      const origMsg = `Pay RIB ${rib} for CIN BE654321 and call 0661234567`;
      const res = await fetch(`${proxyUrl}/v1/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "test", messages: [{ role: "user", content: origMsg }] }),
      });
      const streamText = await res.text();
      // Upstream NEVER saw raw PII
      expect(seenUpstreamBody).not.toContain(rib);
      expect(seenUpstreamBody).not.toContain("BE654321");
      expect(seenUpstreamBody).not.toContain("0661234567");
      // Client received exact rehydrated original PII
      expect(streamText).toContain(origMsg);
      // Audit chain valid and contains zero raw PII
      expect(auditLog.verify()).toBe(true);
      const auditJson = JSON.stringify(auditLog.entries());
      expect(auditJson).not.toContain(rib);
      expect(auditJson).not.toContain("BE654321");
    } finally {
      proxy.close();
      upstream.close();
    }
  });

  test("redactJsonPayload keeps consistent tokens across nested messages", () => {
    const res = redactJsonPayload({ a: "CIN BE112233", b: ["again BE112233"] });
    const san = res.sanitized as { a: string; b: string[] };
    expect(san.a).toBe("CIN <MA_CIN_1>");
    expect(san.b[0]).toBe("again <MA_CIN_1>");
  });
});
