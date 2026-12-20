import { get as httpGet } from "node:http";
import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { arabiziToArabic, parseMoroccanAddress } from "../packages/nlp-darija/src/index.js";
import { buildCinCard, scanTextIntelligence } from "../packages/intel-lookup/src/index.js";
import { findBankByCode } from "../packages/ma-directory/src/index.js";
import { buildIce, buildRib } from "../packages/ma-standards/src/index.js";
import { renderMoroccanInvoiceHtml } from "../packages/rtl-pdf/src/index.js";
import { createKhartaServer } from "../packages/server/src/index.js";
import { safeResolve, startUnifiedServer } from "../scripts/serve-all.mjs";

describe("Kharta v0.7 QA regression fixes", () => {
  test("N1: arabiziToArabic preserves standalone digits and expands Moroccan currency/address abbreviations", () => {
    const out = arabiziToArabic("2 hbat b 299 dh imm 45 bd Mohammed V");
    expect(out).toContain("2");
    expect(out).not.toContain("ء");
    expect(out).toContain("299");
    expect(out).toContain("درهم");
    expect(out).toContain("عمارة");
    expect(out).toContain("شارع");
    expect(out).toContain("الخامس");
  });

  test("N2: parseMoroccanAddress extracts building 45 without false-matching 'b' inside 'hbat'", () => {
    const sample =
      "salam khoya wakha konfirmi liya commande dyal 2 hbat b 299 dh, livraison ghda l3chiya l cha9a 12 imm 45 bd Mohammed V hay Maarif casa 0661234567";
    const addr = parseMoroccanAddress(sample);
    expect(addr.building).toBe("45");
    expect(addr.apartment).toBe("12");
    expect(addr.city).toBe("Casablanca");
    expect(addr.phone).toBe("0661234567");
  });

  test("IH3: scanTextIntelligence extracts postcode adjacent to order/city hints", () => {
    const scan = scanTextIntelligence("Salam 3afak confirmer commande Marrakech 40000.");
    expect(scan.cards.some((c) => c.kind === "postcode" && c.title.startsWith("40000"))).toBe(true);
    const arScan = scanTextIntelligence("طلب مراكش 40000");
    expect(arScan.cards.some((c) => c.kind === "postcode" && c.title.startsWith("40000"))).toBe(true);
  });

  test("S5: buildCinCard selects matching city tribunal before regional fallback", () => {
    const card = buildCinCard("BE123456");
    const courtField = card.fields.find((f) => f.label === "Regional Court Reference");
    expect(courtField).toBeDefined();
    expect(courtField!.value).toContain("Casablanca");
    expect(courtField!.value).not.toContain("El Jadida");
  });

  test("S11: renderMoroccanInvoiceHtml formats both Seller and Buyer ICE identically", () => {
    const sellerIce = buildIce("003976749", "0000");
    const buyerIce = buildIce("002458193", "0000");
    const html = renderMoroccanInvoiceHtml({
      kind: "facture",
      number: "FA-2026-001",
      issueDate: "2026-12-20",
      seller: {
        name: "Atlas Digital SARL",
        address: "Bd Anfa",
        city: "Casablanca",
        ice: sellerIce,
        rib: buildRib("007", "810", "0000123456789234"),
      },
      buyer: {
        name: "Casablanca Tech SA",
        address: "Av Mohammed V",
        city: "Rabat",
        ice: buyerIce,
      },
      lines: [{ description: "Kharta SDK", quantity: 1, unitPriceHtMad: 1000, tvaRate: 20 }],
    });
    expect(html).toContain(`${sellerIce.slice(0, 9)} ${sellerIce.slice(9, 13)} ${sellerIce.slice(13)}`);
    expect(html).toContain(`${buyerIce.slice(0, 9)} ${buyerIce.slice(9, 13)} ${buyerIce.slice(13)}`);
  });

  test("API1: /v1/health and /v1/openapi.json report synchronized version 1.0.1", async () => {
    const srv = createKhartaServer({ host: "127.0.0.1", port: 0, maxRequestsPerMinute: 100 });
    await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
    const addr = srv.address();
    if (!addr || typeof addr === "string") throw new Error("No port");
    const base = `http://127.0.0.1:${addr.port}`;
    try {
      const h = (await (await fetch(`${base}/v1/health`)).json()) as { version: string };
      const spec = (await (await fetch(`${base}/v1/openapi.json`)).json()) as { info: { version: string } };
      expect(h.version).toBe("1.0.1");
      expect(spec.info.version).toBe("1.0.1");
    } finally {
      await new Promise<void>((r) => srv.close(() => r()));
    }
  });

  test("PY1: Python directory bank HQs and NLP N1/N2 fixes match TypeScript source of truth", () => {
    const py = spawnSync(
      "uv",
      [
        "run",
        "python",
        "-c",
        "import json; from kharta.directory import MOROCCAN_BANKS; from kharta.nlp import arabizi_to_arabic, parse_address; s='salam khoya 2 hbat b 299 dh cha9a 12 imm 45 bd Mohammed V hay Maarif casa 0661234567'; print(json.dumps({'banks': {b['code']: {'nameFr': b['name_fr'], 'hq': b['hq']} for b in MOROCCAN_BANKS if b['code'] in ('022','050','350')}, 'translit': arabizi_to_arabic('2 hbat b 299 dh imm 45 bd Mohammed V'), 'addr': parse_address(s)}))",
      ],
      { cwd: "packages/python", encoding: "utf8" }
    );
    if (py.status !== 0) throw new Error(py.stderr || "python check failed");
    const data = JSON.parse(py.stdout.trim()) as {
      banks: Record<string, { nameFr: string; hq: string }>;
      translit: string;
      addr: { building: string | null };
    };
    for (const code of ["022", "050", "350"]) {
      const ts = findBankByCode(code);
      expect(ts).not.toBeNull();
      expect(data.banks[code]?.hq).toBe(ts!.headquarters);
      expect(data.banks[code]?.nameFr).toBe(ts!.nameFr);
    }
    expect(data.translit).toContain("2");
    expect(data.translit).toContain("درهم");
    expect(data.addr.building).toBe("45");
  });

  test("Unified launcher serves all 4 apps, proxies /v1/health, rewrites links, and blocks traversal", async () => {
    expect(safeResolve(process.cwd(), "../../etc/passwd")).toBeNull();
    const u = await startUnifiedServer({ host: "127.0.0.1", port: 0 });
    const base = `http://${u.host}:${u.port}`;
    try {
      const home = await fetch(`${base}/`);
      expect(home.status).toBe(200);
      expect(await home.text()).toContain("Kharta Studio");

      const redir = await fetch(`${base}/studio`, { redirect: "manual" });
      expect(redir.status).toBe(302);
      expect(redir.headers.get("location")).toBe("/studio/");

      const studio = await fetch(`${base}/studio/`);
      expect(studio.status).toBe(200);
      const studioHtml = await studio.text();
      expect(studioHtml).toContain("/intel-hub/");
      expect(studio.headers.get("x-content-type-options")).toBe("nosniff");

      const hub = await fetch(`${base}/intel-hub/`);
      expect(hub.status).toBe(200);
      expect(await hub.text()).toContain("Intel Hub v0.8");

      const exp = await fetch(`${base}/explorer/`);
      expect(exp.status).toBe(200);

      const zel = await fetch(`${base}/zellige-lab/`);
      expect(zel.status).toBe(200);

      const mob = await fetch(`${base}/mobility/`);
      expect(mob.status).toBe(200);

      const fis = await fetch(`${base}/fiscal-lab/`);
      expect(fis.status).toBe(200);

      const docs = await fetch(`${base}/v1/docs`);
      expect(docs.status).toBe(200);

      const api = await fetch(`${base}/v1/health`);
      expect(api.status).toBe(200);
      expect(((await api.json()) as { version: string }).version).toBe("1.0.1");

      const badStatus = await new Promise<number>((res, rej) => {
        httpGet({ hostname: u.host, port: u.port, path: "/studio/%2e%2e/%2e%2e/package.json" }, (r) => { r.resume(); res(r.statusCode ?? 0); }).on("error", rej);
      });
      expect(badStatus).toBe(403);
    } finally {
      await u.close();
    }
  });
});
