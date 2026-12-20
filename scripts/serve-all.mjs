#!/usr/bin/env node
/**
 * Kharta v0.7 Unified Single-Port Suite Launcher.
 * Serves Studio, Intel Hub, Zellige Lab, RGPH Explorer, Docs, shared /data & /intel packs,
 * and proxies /v1/* to an embedded @kharta/server instance — all from http://127.0.0.1:4170
 */
import { createServer, request as httpRequest } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createKhartaServer } from "../packages/server/dist/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const DATA_DIR = resolve(ROOT, "packages", "data", "data");
const INTEL_DIR = resolve(ROOT, "packages", "data-intel", "data");
const PORT = Number(process.env.PORT ?? 4170);
const HOST = process.env.HOST ?? "127.0.0.1";

const APPS = {
  studio: resolve(ROOT, "apps", "studio"),
  "intel-hub": resolve(ROOT, "apps", "intel-hub"),
  "zellige-lab": resolve(ROOT, "apps", "zellige-lab"),
  explorer: resolve(ROOT, "apps", "explorer"),
  mobility: resolve(ROOT, "apps", "mobility"),
  "fiscal-lab": resolve(ROOT, "apps", "fiscal-lab"),
};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".khb": "application/octet-stream",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

export function safeResolve(baseDir, rawRel) {
  let decoded;
  try {
    decoded = decodeURIComponent(rawRel);
  } catch {
    return null;
  }
  const cleaned = decoded.replace(/^\/+/, "").replace(/\0/g, "");
  const full = resolve(baseDir, cleaned);
  if (full !== baseDir && !full.startsWith(baseDir + sep)) return null;
  return full;
}

function rewriteAppLinks(html) {
  return html
    .replaceAll("http://127.0.0.1:4173", "/studio/")
    .replaceAll("http://127.0.0.1:4177", "/intel-hub/")
    .replaceAll("http://127.0.0.1:4175", "/zellige-lab/")
    .replaceAll("http://127.0.0.1:4176", "/explorer/")
    .replaceAll("http://127.0.0.1:4178", "/fiscal-lab/")
    .replaceAll("http://127.0.0.1:4179", "/mobility/");
}

function launcherHtml(port) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Kharta v0.8 — Unified Morocco Suite</title>
  <style>
    :root { --bg:#070e18; --card:#0f1b2b; --border:rgba(212,175,55,.28); --text:#f1f5f9; --muted:#94a3b8; --accent:#d4af37; --teal:#10b981; }
    * { box-sizing:border-box; margin:0; padding:0; }
    body { font-family:Inter,system-ui,-apple-system,"Segoe UI","Noto Sans Arabic",Ebrima,sans-serif; background:radial-gradient(circle at top right, rgba(16,185,129,.12), transparent 42%), var(--bg); color:var(--text); min-height:100vh; display:grid; place-items:center; padding:28px; }
    .wrap { width:min(960px,100%); }
    .head { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; margin-bottom:22px; }
    h1 { font-size:28px; font-weight:800; letter-spacing:.03em; }
    h1 .ar { color:var(--accent); margin-left:8px; }
    .sub { color:var(--muted); font-size:13.5px; margin-top:4px; }
    .badge { font-family:ui-monospace,monospace; font-size:11px; color:var(--teal); border:1px solid rgba(16,185,129,.45); padding:5px 10px; border-radius:999px; }
    .grid { display:grid; grid-template-columns:repeat(3,minmax(220px,1fr)); gap:14px; }
    @media (max-width:780px) { .grid { grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); } }
    a.card { text-decoration:none; color:inherit; background:var(--card); border:1px solid var(--border); border-radius:14px; padding:18px; display:flex; flex-direction:column; gap:8px; transition:transform .12s, border-color .15s; }
    a.card:hover { transform:translateY(-2px); border-color:var(--accent); }
    .tag { font-family:ui-monospace,monospace; font-size:10px; text-transform:uppercase; letter-spacing:.08em; color:var(--accent); }
    .card h2 { font-size:17px; }
    .card p { color:var(--muted); font-size:12.5px; line-height:1.45; }
    .api-row { margin-top:18px; display:flex; flex-wrap:wrap; gap:10px; font-family:ui-monospace,monospace; font-size:12px; }
    .api-row a { color:var(--teal); text-decoration:none; padding:6px 11px; border-radius:8px; border:1px solid rgba(16,185,129,.35); background:rgba(16,185,129,.08); }
    .foot { margin-top:18px; font-size:11.5px; color:var(--muted); }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="head">
      <div>
        <h1>KHARTA <span class="ar" dir="rtl">خريطة</span></h1>
        <p class="sub">Unified Offline Morocco Geospatial, Identifier Intelligence &amp; Geometry Suite</p>
      </div>
      <span class="badge">v0.8 · 127.0.0.1:${port} · 6 APPS · 0 API KEYS</span>
    </div>
    <div class="grid">
      <a class="card" href="/studio/">
        <span class="tag">2D / 3D WebGL2 Map</span>
        <h2>Kharta Studio</h2>
        <p>12 regions, 75 provinces, Zellige/Light themes, flow arcs, local CSV mapper, ID Checker &amp; Workbench.</p>
      </a>
      <a class="card" href="/intel-hub/">
        <span class="tag">Omni-Lookup &amp; Registries</span>
        <h2>Intel Hub v0.8</h2>
        <p>IAM/Orange/Inwi telecom, plates (1–89), CNIE, banks/SWIFT, Text Scanner, Batch CSV &amp; shipping SLA.</p>
      </a>
      <a class="card" href="/mobility/">
        <span class="tag">Multi-Modal &amp; Logistics</span>
        <h2>Mobility Lab</h2>
        <p>Al Boraq LGV, ONCF, ADM tolls, ferry/air routing, isochrone reach rings, K-hub optimizer &amp; knowledge graph.</p>
      </a>
      <a class="card" href="/fiscal-lab/">
        <span class="tag">CGI 2024–2026 &amp; Solar</span>
        <h2>Fiscal Lab</h2>
        <p>Payroll Gross↔Net solver, Bulletin de Paie, AE/IS corporate tax, ANCFCC/notary/TPI &amp; regional solar PV.</p>
      </a>
      <a class="card" href="/explorer/">
        <span class="tag">HCP RGPH 2024 Atlas</span>
        <h2>RGPH Explorer</h2>
        <p>12 regions, 83 provinces, paginated 1,503 communes, Gini Lorenz curve, radar &amp; CSV/JSON export.</p>
      </a>
      <a class="card" href="/zellige-lab/">
        <span class="tag">Parametric CAD</span>
        <h2>Zellige Lab</h2>
        <p>6/8/10/12/16-fold Moroccan Hankin star-rosette designer with SVG, CSS URI, DXF, OBJ &amp; GLSL exports.</p>
      </a>
    </div>
    <div class="api-row">
      <a href="/v1/docs">GET /v1/docs (Explorer)</a>
      <a href="/v1/health">GET /v1/health</a>
      <a href="/v1/openapi.json">GET /v1/openapi.json</a>
      <a href="/v1/tax/payroll?gross=12000">GET /v1/tax/payroll</a>
      <a href="/v1/transport/route?from=tanger&amp;to=marrakech">GET /v1/transport/route</a>
      <a href="/v1/open-data/crosswalk?q=06">GET /v1/open-data/crosswalk</a>
    </div>
    <p class="foot">100% local execution · Zero external API calls · CNDP Loi 09-08 safe</p>
  </div>
</body>
</html>`;
}

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#070e18"/><polygon points="16,4 19,12 28,12 21,17 23,26 16,21 9,26 11,17 4,12 13,12" fill="none" stroke="#d4af37" stroke-width="2"/><polygon points="16,9 18,14 23,14 19,17 20,22 16,19 12,22 13,17 9,14 14,14" fill="#10b981"/></svg>`;
const HTML_CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:";

export async function startUnifiedServer({ host = HOST, port = PORT } = {}) {
  const apiServer = createKhartaServer({ host: "127.0.0.1", port: 0, maxRequestsPerMinute: 600 });
  await new Promise((r) => apiServer.listen(0, "127.0.0.1", r));
  const apiAddr = apiServer.address();
  const apiPort = typeof apiAddr === "object" && apiAddr ? apiAddr.port : 4321;

  const proxyApi = (req, res) => {
    const proxyReq = httpRequest(
      {
        hostname: "127.0.0.1",
        port: apiPort,
        path: req.url,
        method: req.method,
        headers: req.headers,
      },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );
    proxyReq.on("error", () => {
      res.writeHead(502, { "Content-Type": "application/json", "X-Content-Type-Options": "nosniff" });
      res.end(JSON.stringify({ error: "API upstream unavailable" }));
    });
    req.pipe(proxyReq);
  };

  const server = createServer(async (req, res) => {
    const urlPath = (req.url ?? "/").split("?")[0] ?? "/";

    if (urlPath.startsWith("/v1/")) {
      proxyApi(req, res);
      return;
    }

    if (urlPath === "/favicon.ico") {
      res.writeHead(200, {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(FAVICON_SVG);
      return;
    }

    if (urlPath === "/") {
      const html = launcherHtml(server.address()?.port ?? port);
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": HTML_CSP,
      });
      res.end(html);
      return;
    }

    // Redirect bare app paths without trailing slash so relative ./src & ./dist URLs resolve accurately
    for (const appName of Object.keys(APPS)) {
      if (urlPath === `/${appName}`) {
        res.writeHead(302, { Location: `/${appName}/` });
        res.end();
        return;
      }
    }

    let filePath = null;
    let isAppHtml = false;
    let matchedPrefix = false;

    if (urlPath.startsWith("/data/")) {
      matchedPrefix = true;
      filePath = safeResolve(DATA_DIR, urlPath.slice("/data/".length));
    } else if (urlPath.startsWith("/intel/")) {
      matchedPrefix = true;
      filePath = safeResolve(INTEL_DIR, urlPath.slice("/intel/".length));
    } else {
      const m = /^\/(studio|intel-hub|zellige-lab|explorer|mobility|fiscal-lab)\/(.*)$/.exec(urlPath);
      if (m) {
        matchedPrefix = true;
        const appDir = APPS[m[1]];
        const rel = m[2] || "index.html";
        filePath = safeResolve(appDir, rel);
        isAppHtml = rel.endsWith(".html");
      }
    }

    if (!filePath) {
      const status = matchedPrefix ? 403 : 404;
      const body = matchedPrefix ? "Forbidden" : "Not found";
      res.writeHead(status, { "Content-Type": "text/plain", "X-Content-Type-Options": "nosniff" });
      res.end(body);
      return;
    }

    try {
      const raw = await readFile(filePath);
      const mime = MIME[extname(filePath)] ?? "application/octet-stream";
      const body = isAppHtml ? Buffer.from(rewriteAppLinks(raw.toString("utf8")), "utf8") : raw;
      res.writeHead(200, {
        "Content-Type": mime,
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(body);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain", "X-Content-Type-Options": "nosniff" });
      res.end("Not found");
    }
  });

  await new Promise((r) => server.listen(port, host, r));
  const actualPort = server.address()?.port ?? port;
  return {
    host,
    port: actualPort,
    close: async () => {
      await Promise.all([
        new Promise((r) => server.close(() => r())),
        new Promise((r) => apiServer.close(() => r())),
      ]);
    },
  };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  startUnifiedServer().then(({ host, port }) => {
    console.log(`[kharta:unified] v0.8 live at http://${host}:${port}`);
    console.log(`  Studio:      http://${host}:${port}/studio/`);
    console.log(`  Intel Hub:   http://${host}:${port}/intel-hub/`);
    console.log(`  Mobility:    http://${host}:${port}/mobility/`);
    console.log(`  Fiscal Lab:  http://${host}:${port}/fiscal-lab/`);
    console.log(`  Explorer:    http://${host}:${port}/explorer/`);
    console.log(`  Zellige Lab: http://${host}:${port}/zellige-lab/`);
    console.log(`  API Docs:    http://${host}:${port}/v1/docs`);
  });
}
