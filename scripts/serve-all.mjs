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
  shell: resolve(ROOT, "apps", "shell"),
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
  <title>Kharta v0.9 — Unified Morocco Suite</title>
  <style>
    :root {
      color-scheme: dark;
      --bg:#060c15; --bg-2:#0a1524; --card:rgba(13,24,40,0.82); --card-hover:rgba(18,32,53,0.92);
      --border:rgba(212,175,55,0.22); --border-hi:rgba(212,175,55,0.58);
      --text:#f1f5f9; --muted:#94a3b8; --accent:#d4af37; --teal:#10b981; --crimson:#c1272d; --cyan:#22d3ee;
      --ease-out:cubic-bezier(0,0,0.2,1); --ease-spring:cubic-bezier(0.22,1,0.36,1);
    }
    * { box-sizing:border-box; margin:0; padding:0; }
    html, body {
      height:100%;
      scrollbar-width:thin;
      scrollbar-color:rgba(148,163,184,0.32) #060c15;
    }
    html::-webkit-scrollbar, body::-webkit-scrollbar { width:8px; height:8px; }
    html::-webkit-scrollbar-track, body::-webkit-scrollbar-track { background:#060c15; }
    html::-webkit-scrollbar-thumb, body::-webkit-scrollbar-thumb { background:rgba(148,163,184,0.32); border-radius:999px; }
    html::-webkit-scrollbar-thumb:hover, body::-webkit-scrollbar-thumb:hover { background:rgba(212,175,55,0.48); }
    body {
      font-family:Inter,system-ui,-apple-system,"Segoe UI","Noto Sans Arabic",Ebrima,sans-serif;
      background:
        radial-gradient(900px 520px at 82% -8%, rgba(16,185,129,0.16), transparent 60%),
        radial-gradient(760px 460px at 14% 12%, rgba(212,175,55,0.11), transparent 58%),
        radial-gradient(620px 380px at 50% 108%, rgba(193,39,45,0.09), transparent 62%),
        var(--bg);
      color:var(--text);
      min-height:100vh;
      overflow-x:hidden;
      scrollbar-width:thin;
      scrollbar-color:rgba(148,163,184,0.32) transparent;
    }
    body::-webkit-scrollbar { width:8px; }
    body::-webkit-scrollbar-track { background:transparent; }
    body::-webkit-scrollbar-thumb { background:rgba(148,163,184,0.32); border-radius:999px; }

    #zellige-bg {
      position:fixed; inset:0; width:100%; height:100%;
      pointer-events:none; z-index:0; opacity:0.5;
    }
    .page {
      position:relative; z-index:1;
      min-height:100vh; display:flex; align-items:center; justify-content:center;
      padding:30px 24px 36px;
    }
    .wrap { width:min(1080px,100%); }

    @keyframes riseIn {
      from { opacity:0; transform:translateY(16px) scale(0.985); }
      to { opacity:1; transform:translateY(0) scale(1); }
    }
    @keyframes pulseDot {
      0%, 100% { opacity:1; transform:scale(1); }
      50% { opacity:0.4; transform:scale(1.3); }
    }
    @keyframes spinSlow {
      from { transform:rotate(0deg); }
      to { transform:rotate(360deg); }
    }
    @keyframes sheen {
      from { transform:translateX(-120%) skewX(-18deg); }
      to { transform:translateX(260%) skewX(-18deg); }
    }

    .head {
      display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:16px;
      margin-bottom:20px;
      animation:riseIn 320ms var(--ease-spring) both;
    }
    .brand { display:flex; align-items:center; gap:15px; }
    .emblem {
      width:52px; height:52px; border-radius:15px; flex-shrink:0;
      display:grid; place-items:center;
      background:linear-gradient(145deg, rgba(0,98,51,0.9), rgba(7,14,24,0.95));
      border:1px solid rgba(212,175,55,0.48);
      box-shadow:0 10px 30px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.12);
    }
    .emblem svg { width:34px; height:34px; animation:spinSlow 42s linear infinite; }
    h1 { font-size:30px; font-weight:800; letter-spacing:0.04em; line-height:1.1; display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
    h1 .ar { color:var(--accent); font-weight:700; }
    h1 .tf { font-size:15px; color:rgba(16,185,129,0.85); font-weight:500; letter-spacing:0.06em; }
    .sub { color:var(--muted); font-size:13.5px; margin-top:5px; }

    .head-actions { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
    .cmd-trigger {
      display:inline-flex; align-items:center; gap:8px;
      padding:8px 13px; border-radius:11px; cursor:pointer;
      background:rgba(15,27,43,0.85); border:1px solid var(--border);
      color:var(--text); font-size:12.5px; font-weight:600;
      transition:transform 100ms var(--ease-out), border-color 180ms var(--ease-out), background-color 180ms var(--ease-out);
    }
    .cmd-trigger:hover { border-color:var(--border-hi); background:rgba(20,37,58,0.95); transform:translateY(-1px); }
    .cmd-trigger:active { transform:scale(0.97); }
    .kbd {
      font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-size:10.5px;
      padding:2px 6px; border-radius:5px; color:var(--accent);
      background:rgba(212,175,55,0.1); border:1px solid rgba(212,175,55,0.28);
    }
    .status-badge {
      display:inline-flex; align-items:center; gap:8px;
      font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-size:11px;
      color:var(--teal); border:1px solid rgba(16,185,129,0.42);
      background:rgba(16,185,129,0.08);
      padding:7px 12px; border-radius:999px;
    }
    .pulse-dot {
      width:8px; height:8px; border-radius:999px; background:var(--teal);
      box-shadow:0 0 10px rgba(16,185,129,0.85);
      animation:pulseDot 2.2s ease-in-out infinite;
    }

    .kpi-strip {
      display:grid; grid-template-columns:repeat(6, minmax(0, 1fr)); gap:10px;
      margin-bottom:18px;
      animation:riseIn 340ms var(--ease-spring) 40ms both;
    }
    .kpi {
      background:rgba(10,19,32,0.76); backdrop-filter:blur(10px);
      border:1px solid rgba(148,163,184,0.16); border-radius:12px;
      padding:10px 12px; display:flex; flex-direction:column; gap:2px;
    }
    .kpi strong {
      font-family:ui-monospace,SFMono-Regular,Consolas,monospace;
      font-size:18px; font-weight:800; color:var(--text); letter-spacing:-0.02em;
    }
    .kpi.gold strong { color:var(--accent); }
    .kpi.teal strong { color:var(--teal); }
    .kpi span { font-size:10px; text-transform:uppercase; letter-spacing:0.08em; color:var(--muted); }

    .grid {
      display:grid; grid-template-columns:repeat(3, minmax(230px, 1fr)); gap:14px;
    }
    a.card {
      position:relative; overflow:hidden;
      text-decoration:none; color:inherit;
      background:var(--card); backdrop-filter:blur(14px);
      border:1px solid var(--border); border-radius:16px;
      padding:19px 19px 18px;
      display:flex; flex-direction:column; gap:9px;
      box-shadow:0 12px 32px rgba(0,0,0,0.34), inset 0 1px 0 rgba(255,255,255,0.06);
      opacity:0;
      animation:riseIn 380ms var(--ease-spring) forwards;
      transition:transform 200ms var(--ease-spring), border-color 180ms var(--ease-out), background-color 180ms var(--ease-out), box-shadow 220ms var(--ease-out);
      will-change:transform, opacity;
    }
    a.card:nth-child(1) { animation-delay:60ms; }
    a.card:nth-child(2) { animation-delay:105ms; }
    a.card:nth-child(3) { animation-delay:150ms; }
    a.card:nth-child(4) { animation-delay:195ms; }
    a.card:nth-child(5) { animation-delay:240ms; }
    a.card:nth-child(6) { animation-delay:285ms; }

    a.card::before {
      content:""; position:absolute; inset:0; border-radius:inherit; pointer-events:none;
      background:radial-gradient(300px circle at var(--mx, 50%) var(--my, 50%), rgba(212,175,55,0.16), transparent 60%);
      opacity:0; transition:opacity 200ms var(--ease-out);
    }
    a.card::after {
      content:""; position:absolute; top:0; left:0; width:45%; height:100%; pointer-events:none;
      background:linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent);
      transform:translateX(-120%) skewX(-18deg); opacity:0;
    }
    a.card:hover {
      transform:translateY(-4px) scale(1.012);
      border-color:var(--border-hi);
      background:var(--card-hover);
      box-shadow:0 20px 44px rgba(0,0,0,0.48), 0 0 0 1px rgba(212,175,55,0.14);
    }
    a.card:hover::before { opacity:1; }
    a.card:hover::after { opacity:1; animation:sheen 650ms var(--ease-out) 1; }
    a.card:active { transform:translateY(-1px) scale(0.99); }

    .card-top { display:flex; align-items:center; justify-content:space-between; gap:10px; }
    .icon-box {
      width:36px; height:36px; border-radius:10px; display:grid; place-items:center;
      background:rgba(16,185,129,0.1); border:1px solid rgba(16,185,129,0.28); color:var(--teal);
      transition:transform 200ms var(--ease-spring), border-color 180ms var(--ease-out);
    }
    a.card.gold .icon-box { background:rgba(212,175,55,0.11); border-color:rgba(212,175,55,0.34); color:var(--accent); }
    a.card.cyan .icon-box { background:rgba(34,211,238,0.1); border-color:rgba(34,211,238,0.3); color:var(--cyan); }
    a.card:hover .icon-box { transform:scale(1.08) rotate(-3deg); }
    .icon-box svg { width:19px; height:19px; }

    .tag {
      font-family:ui-monospace,SFMono-Regular,Consolas,monospace;
      font-size:10px; text-transform:uppercase; letter-spacing:0.08em; color:var(--accent);
    }
    .card h2 { font-size:17.5px; font-weight:750; letter-spacing:0.01em; }
    .card p { color:var(--muted); font-size:12.5px; line-height:1.48; flex:1; }
    .card-foot {
      display:flex; align-items:center; justify-content:space-between;
      margin-top:4px; padding-top:10px; border-top:1px solid rgba(148,163,184,0.12);
      font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-size:11px; color:var(--muted);
    }
    .card-arrow { color:var(--teal); font-weight:700; transition:transform 180ms var(--ease-out); }
    a.card:hover .card-arrow { transform:translateX(4px); }

    .api-row {
      margin-top:18px; display:flex; flex-wrap:wrap; gap:8px;
      font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-size:11.5px;
      animation:riseIn 360ms var(--ease-spring) 310ms both;
    }
    .api-row a {
      color:var(--teal); text-decoration:none; padding:7px 11px; border-radius:9px;
      border:1px solid rgba(16,185,129,0.3); background:rgba(16,185,129,0.07);
      transition:transform 120ms var(--ease-out), border-color 160ms var(--ease-out), background-color 160ms var(--ease-out);
    }
    .api-row a:hover { border-color:var(--teal); background:rgba(16,185,129,0.16); transform:translateY(-1px); }

    .foot {
      margin-top:18px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;
      font-size:11.5px; color:var(--muted);
      animation:riseIn 360ms var(--ease-spring) 340ms both;
    }
    .tri { display:inline-block; width:18px; height:4px; border-radius:999px; background:linear-gradient(90deg, var(--crimson) 0%, var(--crimson) 45%, var(--teal) 55%, var(--teal) 100%); margin-right:6px; vertical-align:middle; }

    /* Universal Command Palette */
    .cmd-backdrop {
      position:fixed; inset:0; z-index:90;
      background:rgba(3,7,14,0.72); backdrop-filter:blur(8px);
      display:flex; align-items:flex-start; justify-content:center;
      padding:12vh 18px 18px;
      opacity:0; pointer-events:none;
      transition:opacity 180ms var(--ease-out);
    }
    .cmd-backdrop.open { opacity:1; pointer-events:auto; }
    .cmd-box {
      width:min(580px, 100%); background:#0b1524;
      border:1px solid rgba(212,175,55,0.42); border-radius:16px;
      overflow:hidden; box-shadow:0 28px 80px rgba(0,0,0,0.68);
      transform:translateY(-10px) scale(0.97);
      transition:transform 200ms var(--ease-spring);
    }
    .cmd-backdrop.open .cmd-box { transform:translateY(0) scale(1); }
    .cmd-input {
      width:100%; border:none; border-bottom:1px solid rgba(148,163,184,0.18);
      background:transparent; color:var(--text); font-size:15px; padding:15px 18px; outline:none;
    }
    .cmd-list { max-height:320px; overflow:auto; padding:6px; }
    .cmd-item {
      display:flex; align-items:center; justify-content:space-between; gap:10px;
      padding:10px 12px; border-radius:10px; text-decoration:none; color:var(--text); cursor:pointer;
      font-size:13px; transition:background-color 120ms var(--ease-out);
    }
    .cmd-item:hover, .cmd-item.active { background:rgba(16,185,129,0.15); }
    .cmd-item small { color:var(--muted); font-family:ui-monospace,monospace; font-size:11px; }

    @media (max-width:900px) {
      .kpi-strip { grid-template-columns:repeat(3, minmax(0, 1fr)); }
      .grid { grid-template-columns:repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width:600px) {
      .kpi-strip { grid-template-columns:repeat(2, minmax(0, 1fr)); }
      .grid { grid-template-columns:1fr; }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration:0.01ms !important; animation-iteration-count:1 !important; transition-duration:0.01ms !important; }
      a.card { opacity:1 !important; transform:none !important; }
    }
  </style>
</head>
<body>
  <canvas id="zellige-bg" aria-hidden="true"></canvas>
  <main class="page">
    <div class="wrap">
      <header class="head">
        <div class="brand">
          <div class="emblem" aria-hidden="true">
            <svg viewBox="0 0 64 64" fill="none">
              <polygon points="32,4 39,20 56,14 44,28 60,32 44,36 56,50 39,44 32,60 25,44 8,50 20,36 4,32 20,28 8,14 25,20" stroke="#d4af37" stroke-width="2.2" fill="rgba(212,175,55,0.14)"/>
              <circle cx="32" cy="32" r="9" stroke="#10b981" stroke-width="2.2" fill="rgba(16,185,129,0.22)"/>
              <circle cx="32" cy="32" r="3" fill="#d4af37"/>
            </svg>
          </div>
          <div>
            <h1>KHARTA <span class="ar" dir="rtl">خريطة</span> <span class="tf">ⵅⴰⵔⵉⵟⴰ</span></h1>
            <p class="sub">Unified Offline Morocco Geospatial, Identifier Intelligence &amp; Geometry Suite</p>
          </div>
        </div>
        <div class="head-actions">
          <button id="cmd-open" class="cmd-trigger" type="button" aria-label="Open quick jump command palette">
            <span>Quick Jump</span>
            <span class="kbd">Ctrl+K</span>
          </button>
          <span class="status-badge"><span class="pulse-dot"></span><span id="status-text">v0.9 · 127.0.0.1:${port} · 6 APPS</span></span>
        </div>
      </header>

      <section class="kpi-strip" aria-label="Verified Morocco dataset totals">
        <div class="kpi gold"><strong data-count="12">12</strong><span>Regions</span></div>
        <div class="kpi"><strong data-count="75">75</strong><span>Provinces</span></div>
        <div class="kpi"><strong data-count="1502">1,502</strong><span>Communes</span></div>
        <div class="kpi teal"><strong data-count="10471">10,471</strong><span>Quarters</span></div>
        <div class="kpi"><strong data-count="77">77</strong><span>API Routes</span></div>
        <div class="kpi teal"><strong data-count="0">0</strong><span>Cloud Calls</span></div>
      </section>

      <section class="grid" id="app-grid">
        <a class="card" href="/studio/">
          <div class="card-top">
            <span class="icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3-6-3z"/><path d="M9 3v15M15 6v15"/></svg>
            </span>
            <span class="tag">2D / 3D WebGL2</span>
          </div>
          <h2>Kharta Studio</h2>
          <p>12 regions, 75 provinces, Zellige/Light themes, flow arcs, local CSV mapper, ID Checker &amp; Workbench.</p>
          <div class="card-foot"><span>/studio/</span><span class="card-arrow">Launch →</span></div>
        </a>

        <a class="card cyan" href="/intel-hub/">
          <div class="card-top">
            <span class="icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg>
            </span>
            <span class="tag">Omni-Lookup</span>
          </div>
          <h2>Intel Hub v0.8</h2>
          <p>IAM/Orange/Inwi telecom, plates (1–89), CNIE, banks/SWIFT, Text Scanner, Batch CSV &amp; shipping SLA.</p>
          <div class="card-foot"><span>/intel-hub/</span><span class="card-arrow">Launch →</span></div>
        </a>

        <a class="card" href="/mobility/">
          <div class="card-top">
            <span class="icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7.5 18H12a4 4 0 0 0 4-4V10a4 4 0 0 1 .5-1.9"/></svg>
            </span>
            <span class="tag">Multi-Modal</span>
          </div>
          <h2>Mobility Lab</h2>
          <p>Al Boraq LGV, ONCF, ADM tolls, ferry/air routing, isochrone reach rings, K-hub optimizer &amp; knowledge graph.</p>
          <div class="card-foot"><span>/mobility/</span><span class="card-arrow">Launch →</span></div>
        </a>

        <a class="card gold" href="/fiscal-lab/">
          <div class="card-top">
            <span class="icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h4M16 15h.01"/></svg>
            </span>
            <span class="tag">CGI 2024–2026</span>
          </div>
          <h2>Fiscal Lab</h2>
          <p>Payroll Gross↔Net solver, Bulletin de Paie, AE/IS corporate tax, ANCFCC/notary/TPI &amp; regional solar PV.</p>
          <div class="card-foot"><span>/fiscal-lab/</span><span class="card-arrow">Launch →</span></div>
        </a>

        <a class="card cyan" href="/explorer/">
          <div class="card-top">
            <span class="icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></svg>
            </span>
            <span class="tag">RGPH 2024 Atlas</span>
          </div>
          <h2>RGPH Explorer</h2>
          <p>12 regions, 83 provinces, paginated 1,503 communes, Gini Lorenz curve, radar &amp; CSV/JSON export.</p>
          <div class="card-foot"><span>/explorer/</span><span class="card-arrow">Launch →</span></div>
        </a>

        <a class="card gold" href="/zellige-lab/">
          <div class="card-top">
            <span class="icon-box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="12 2 15 9 22 9 16.5 13.5 18.5 21 12 16.5 5.5 21 7.5 13.5 2 9 9 9 12 2"/></svg>
            </span>
            <span class="tag">Parametric CAD</span>
          </div>
          <h2>Zellige Lab</h2>
          <p>6/8/10/12/16-fold Moroccan Hankin star-rosette designer with SVG, CSS URI, DXF, OBJ &amp; GLSL exports.</p>
          <div class="card-foot"><span>/zellige-lab/</span><span class="card-arrow">Launch →</span></div>
        </a>
      </section>

      <nav class="api-row" aria-label="REST API shortcuts">
        <a href="/v1/docs">GET /v1/docs (Explorer)</a>
        <a href="/v1/health">GET /v1/health</a>
        <a href="/v1/openapi.json">GET /v1/openapi.json</a>
        <a href="/v1/tax/payroll?gross=12000">GET /v1/tax/payroll</a>
        <a href="/v1/transport/route?from=tanger&amp;to=marrakech">GET /v1/transport/route</a>
        <a href="/v1/open-data/crosswalk?q=06">GET /v1/open-data/crosswalk</a>
      </nav>

      <footer class="foot">
        <span><span class="tri"></span>100% local execution · Zero external API calls · CNDP Loi 09-08 safe</span>
        <span>Press <strong>Ctrl+K</strong> to jump anywhere · Built in Morocco</span>
      </footer>
    </div>
  </main>

  <div id="cmd-backdrop" class="cmd-backdrop" role="dialog" aria-modal="true" aria-label="Command palette">
    <div class="cmd-box">
      <input id="cmd-input" class="cmd-input" type="text" placeholder="Jump to app, API endpoint, or tool..." autocomplete="off" />
      <div id="cmd-list" class="cmd-list"></div>
    </div>
  </div>

  <script>
    (() => {
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // 1. Magnetic spotlight glow on bento cards
      document.querySelectorAll("a.card").forEach((card) => {
        card.addEventListener("pointermove", (e) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--mx", (e.clientX - r.left) + "px");
          card.style.setProperty("--my", (e.clientY - r.top) + "px");
        });
      });

      // 2. Smooth KPI count-up
      document.querySelectorAll("[data-count]").forEach((el) => {
        const target = Number(el.getAttribute("data-count"));
        if (reduced || !Number.isFinite(target) || target === 0) {
          el.textContent = target.toLocaleString("en-US");
          return;
        }
        const t0 = performance.now();
        const dur = 580;
        const step = (now) => {
          const p = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toLocaleString("en-US");
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });

      // 3. Ambient Moroccan geometric rosette canvas (GPU light, respects reduced motion)
      const canvas = document.getElementById("zellige-bg");
      if (canvas && canvas.getContext && !reduced) {
        const ctx = canvas.getContext("2d");
        let w = 0, h = 0, t = 0;
        const stars = Array.from({ length: 28 }, (_, i) => ({
          x: (i * 0.371) % 1, y: (i * 0.618) % 1, r: 1 + (i % 3) * 0.6, sp: 0.00018 + (i % 5) * 0.00005,
        }));
        const resize = () => {
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          w = window.innerWidth; h = window.innerHeight;
          canvas.width = w * dpr; canvas.height = h * dpr;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        window.addEventListener("resize", resize, { passive: true });
        const drawStar = (cx, cy, r, pts, rot, stroke) => {
          ctx.beginPath();
          for (let i = 0; i < pts * 2; i++) {
            const rad = i % 2 === 0 ? r : r * 0.44;
            const a = rot + (i * Math.PI) / pts;
            const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath(); ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke();
        };
        const loop = () => {
          t += 0.0018;
          ctx.clearRect(0, 0, w, h);
          const stepX = 160, stepY = 160;
          for (let y = 0; y < h + stepY; y += stepY) {
            for (let x = 0; x < w + stepX; x += stepX) {
              drawStar(x + ((y / stepY) % 2 ? stepX / 2 : 0), y, 36, 8, t * 0.3, "rgba(212,175,55,0.06)");
            }
          }
          for (const s of stars) {
            const sy = ((s.y - t * s.sp * 60) % 1 + 1) % 1;
            ctx.beginPath();
            ctx.arc(s.x * w, sy * h, s.r, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(16,185,129,0.22)";
            ctx.fill();
          }
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }

      // 4. Universal Ctrl+K / Cmd+K Quick Jump Palette
      const ITEMS = [
        { title: "Kharta Studio", hint: "/studio/ · 2D/3D Map", href: "/studio/" },
        { title: "Intel Hub v0.8", hint: "/intel-hub/ · Omni-Search", href: "/intel-hub/" },
        { title: "Mobility Lab", hint: "/mobility/ · Routing & Hubs", href: "/mobility/" },
        { title: "Fiscal Lab", hint: "/fiscal-lab/ · Tax & Solar", href: "/fiscal-lab/" },
        { title: "RGPH Explorer", hint: "/explorer/ · Census 2024", href: "/explorer/" },
        { title: "Zellige Lab", hint: "/zellige-lab/ · CAD & GLSL", href: "/zellige-lab/" },
        { title: "API Explorer (OpenAPI 3.1)", hint: "/v1/docs · 77 routes", href: "/v1/docs" },
        { title: "Health Check", hint: "/v1/health", href: "/v1/health" },
        { title: "OpenAPI Schema JSON", hint: "/v1/openapi.json", href: "/v1/openapi.json" },
        { title: "Payroll Sample (12k MAD)", hint: "/v1/tax/payroll", href: "/v1/tax/payroll?gross=12000" },
        { title: "Route Sample (Tanger → Marrakech)", hint: "/v1/transport/route", href: "/v1/transport/route?from=tanger&to=marrakech" },
        { title: "Warehouse K-Hub Optimizer", hint: "/v1/sim/hubs?k=3", href: "/v1/sim/hubs?k=3" },
        { title: "Regional Crosswalk (Casa)", hint: "/v1/open-data/crosswalk", href: "/v1/open-data/crosswalk?q=06" },
      ];
      const bd = document.getElementById("cmd-backdrop");
      const inp = document.getElementById("cmd-input");
      const list = document.getElementById("cmd-list");
      let activeIdx = 0;
      let filtered = ITEMS;

      const renderList = () => {
        list.innerHTML = "";
        filtered.forEach((it, i) => {
          const a = document.createElement("a");
          a.className = "cmd-item" + (i === activeIdx ? " active" : "");
          a.href = it.href;
          a.innerHTML = "<span></span><small></small>";
          a.children[0].textContent = it.title;
          a.children[1].textContent = it.hint;
          a.addEventListener("mouseenter", () => { activeIdx = i; renderList(); });
          list.appendChild(a);
        });
      };
      const openCmd = () => {
        bd.classList.add("open"); inp.value = ""; filtered = ITEMS; activeIdx = 0; renderList();
        requestAnimationFrame(() => inp.focus());
      };
      const closeCmd = () => bd.classList.remove("open");

      document.getElementById("cmd-open").addEventListener("click", openCmd);
      bd.addEventListener("click", (e) => { if (e.target === bd) closeCmd(); });
      inp.addEventListener("input", () => {
        const q = inp.value.trim().toLowerCase();
        filtered = q ? ITEMS.filter((x) => (x.title + " " + x.hint).toLowerCase().includes(q)) : ITEMS;
        activeIdx = 0; renderList();
      });
      document.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          if (bd.classList.contains("open")) closeCmd(); else openCmd();
        } else if (e.key === "Escape" && bd.classList.contains("open")) {
          closeCmd();
        } else if (bd.classList.contains("open") && e.key === "ArrowDown") {
          e.preventDefault(); activeIdx = Math.min(filtered.length - 1, activeIdx + 1); renderList();
        } else if (bd.classList.contains("open") && e.key === "ArrowUp") {
          e.preventDefault(); activeIdx = Math.max(0, activeIdx - 1); renderList();
        } else if (bd.classList.contains("open") && e.key === "Enter" && filtered[activeIdx]) {
          e.preventDefault(); window.location.href = filtered[activeIdx].href;
        }
      });

      // 5. Live health heartbeat check
      fetch("/v1/health").then((r) => r.json()).then((j) => {
        const el = document.getElementById("status-text");
        if (el && j && j.status === "ok") el.textContent = "LIVE v" + j.version + " · 127.0.0.1:${port} · 6 APPS";
      }).catch(() => {});
    })();
  </script>
</body>
</html>`;
}

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#070e18"/><polygon points="16,4 19,12 28,12 21,17 23,26 16,21 9,26 11,17 4,12 13,12" fill="none" stroke="#d4af37" stroke-width="2"/><polygon points="16,9 18,14 23,14 19,17 20,22 16,19 12,22 13,17 9,14 14,14" fill="#10b981"/></svg>`;
const HTML_CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'";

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
      try {
        const shellHtml = await readFile(join(APPS.shell, "index.html"), "utf8");
        const html = shellHtml.replaceAll("./dist/", "/shell/dist/");
        res.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-cache",
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": HTML_CSP,
        });
        res.end(html);
      } catch {
        const html = launcherHtml(server.address()?.port ?? port);
        res.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-cache",
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": HTML_CSP,
        });
        res.end(html);
      }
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
      const m = /^\/(shell|studio|intel-hub|zellige-lab|explorer|mobility|fiscal-lab)\/(.*)$/.exec(urlPath);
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
