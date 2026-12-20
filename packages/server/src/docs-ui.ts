/**
 * Zero-dependency offline interactive OpenAPI Explorer rendered at GET /v1/docs.
 */
import { buildOpenApiSpec } from "./openapi.js";

export function renderApiDocsHtml(baseUrl = "http://127.0.0.1:4170"): string {
  const spec = buildOpenApiSpec(baseUrl);
  const pathsJson = JSON.stringify(
    Object.entries(spec.paths).map(([path, methods]) => ({
      path,
      methods: Object.entries(methods as Record<string, { summary?: string }>).map(([m, info]) => ({
        method: m.toUpperCase(),
        summary: info.summary ?? "",
      })),
    }))
  ).replaceAll("<", "\\u003c");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Kharta API Explorer v${spec.info.version}</title>
  <style>
    :root { --bg:#060c16; --card:#0e1726; --border:rgba(212,175,55,.25); --text:#f1f5f9; --muted:#94a3b8; --get:#10b981; --post:#f59e0b; --accent:#d4af37; }
    * { box-sizing:border-box; margin:0; padding:0; }
    body { font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif; background:var(--bg); color:var(--text); padding:24px; max-width:1120px; margin:auto; }
    header { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:20px; padding-bottom:14px; border-bottom:1px solid var(--border); }
    h1 { font-size:24px; letter-spacing:.02em; }
    .badge { font-family:ui-monospace,monospace; font-size:11px; color:var(--get); border:1px solid rgba(16,185,129,.45); padding:5px 10px; border-radius:999px; }
    .controls { display:flex; gap:10px; flex-wrap:wrap; margin-bottom:16px; }
    input[type=search] { flex:1; min-width:240px; padding:10px 12px; border-radius:10px; border:1px solid var(--border); background:var(--card); color:var(--text); font-size:13.5px; }
    .pill { padding:8px 12px; border-radius:9px; border:1px solid var(--border); background:var(--card); color:var(--text); cursor:pointer; font-size:12px; text-decoration:none; }
    .pill:hover { border-color:var(--accent); }
    .list { display:grid; gap:9px; }
    .row { background:var(--card); border:1px solid rgba(148,163,184,.18); border-radius:11px; padding:11px 14px; display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
    .m { font-family:ui-monospace,monospace; font-size:11px; font-weight:700; min-width:52px; text-align:center; padding:4px 8px; border-radius:6px; }
    .GET { background:rgba(16,185,129,.16); color:var(--get); }
    .POST { background:rgba(245,158,11,.16); color:var(--post); }
    code.path { font-family:ui-monospace,monospace; font-size:13px; color:#e2e8f0; }
    .sum { color:var(--muted); font-size:12.5px; flex:1; min-width:180px; }
    .try-btn { padding:5px 10px; border-radius:7px; border:1px solid rgba(16,185,129,.4); background:rgba(16,185,129,.1); color:var(--get); cursor:pointer; font-size:11.5px; font-family:ui-monospace,monospace; }
    #preview { position:fixed; right:20px; bottom:20px; width:min(540px,calc(100vw - 40px)); max-height:46vh; background:#020617; border:1px solid var(--accent); border-radius:12px; display:none; flex-direction:column; overflow:hidden; box-shadow:0 20px 50px rgba(0,0,0,.6); }
    #preview header { padding:8px 12px; margin:0; border-bottom:1px solid rgba(148,163,184,.2); font-size:12px; }
    #preview pre { padding:12px; overflow:auto; font-size:11.5px; color:#93c5fd; white-space:pre-wrap; word-break:break-word; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>Kharta Offline API Explorer</h1>
      <p style="color:var(--muted);font-size:13px;margin-top:3px">OpenAPI ${spec.openapi} · Version ${spec.info.version} · Zero Cloud Calls · MIT / ODbL</p>
    </div>
    <div style="display:flex;gap:8px;align-items:center">
      <a class="pill" href="/">Suite Home</a>
      <a class="pill" href="/v1/openapi.json">openapi.json</a>
      <span class="badge" id="count-badge">0 endpoints</span>
    </div>
  </header>
  <div class="controls">
    <input id="filter" type="search" placeholder="Filter routes (e.g. tax, transport, darija, sim, open-data, geo, lookup)..." />
  </div>
  <div class="list" id="routes"></div>
  <div id="preview">
    <header>
      <span id="prev-title">Response</span>
      <button class="pill" id="prev-close" style="padding:3px 8px">Close</button>
    </header>
    <pre id="prev-body"></pre>
  </div>
  <script>
    const DATA = ${pathsJson};
    const SAMPLES = {
      "/v1/geocode": "/v1/geocode?q=casa",
      "/v1/lookup": "/v1/lookup?lon=-7.5898&lat=33.5731",
      "/v1/route": "/v1/route?from=casa&to=marrakech",
      "/v1/calendar/business-days": "/v1/calendar/business-days?from=2026-01-01&to=2026-01-31",
      "/v1/tax/payroll": "/v1/tax/payroll?gross=12000&dependents=1&year=2026",
      "/v1/tax/gross-from-net": "/v1/tax/gross-from-net?net=10000&year=2026",
      "/v1/tax/is": "/v1/tax/is?revenue=1200000&profit=320000&year=2026",
      "/v1/tax/ae": "/v1/tax/ae?activity=services&q1=35000&q2=42000&q3=40000&q4=38000",
      "/v1/tax/real-estate": "/v1/tax/real-estate?price=950000&kind=built_residential",
      "/v1/tax/tpi": "/v1/tax/tpi?purchase=700000&sale=1050000&years=4",
      "/v1/tax/compare": "/v1/tax/compare?revenue=300000&activity=services",
      "/v1/tax/rental": "/v1/tax/rental?rent=6500&cost=1100000",
      "/v1/tax/calendar": "/v1/tax/calendar?year=2026",
      "/v1/transport/route": "/v1/transport/route?from=tanger&to=marrakech&objective=fastest",
      "/v1/transport/compare": "/v1/transport/compare?from=tanger&to=casa",
      "/v1/transport/trip-cost": "/v1/transport/trip-cost?from=casa&to=marrakech&passengers=2",
      "/v1/transport/reachable": "/v1/transport/reachable?from=rabat&maxMin=120",
      "/v1/transport/urban": "/v1/transport/urban?city=casa",
      "/v1/transport/timetables": "/v1/transport/timetables?corridor=lgv",
      "/v1/transport/tolls": "/v1/transport/tolls?highway=A3&class=1",
      "/v1/darija/lexicon": "/v1/darija/lexicon?q=livraison",
      "/v1/darija/etymology": "/v1/darija/etymology?place=Marrakech",
      "/v1/darija/risk": "/v1/darija/risk?text=bghit%20nannuli%20commande",
      "/v1/darija/proverbs": "/v1/darija/proverbs?q=patience",
      "/v1/sim/hubs": "/v1/sim/hubs?k=3",
      "/v1/sim/solar": "/v1/sim/solar?city=Ouarzazate&kwp=5",
      "/v1/sim/wind": "/v1/sim/wind?site=dakhla&mw=50",
      "/v1/open-data/education": "/v1/open-data/education?q=ENSIAS",
      "/v1/open-data/nature": "/v1/open-data/nature?q=Toubkal",
      "/v1/open-data/crosswalk": "/v1/open-data/crosswalk?q=06",
      "/v1/open-data/provinces": "/v1/open-data/provinces?q=06",
      "/v1/open-data/infrastructure": "/v1/open-data/infrastructure?category=stadium",
      "/v1/open-data/graph-path": "/v1/open-data/graph-path?from=region:06&to=region:01",
      "/v1/geo/style/zellige.json": "/v1/geo/style/zellige.json",
      "/v1/lookup/omni": "/v1/lookup/omni?q=0700123456"
    };
    const root = document.getElementById("routes");
    const badge = document.getElementById("count-badge");
    const preview = document.getElementById("preview");
    const prevTitle = document.getElementById("prev-title");
    const prevBody = document.getElementById("prev-body");
    document.getElementById("prev-close").onclick = () => { preview.style.display = "none"; };

    function render(q) {
      const needle = (q || "").trim().toLowerCase();
      const rows = [];
      for (const item of DATA) {
        for (const m of item.methods) {
          if (!needle || item.path.toLowerCase().includes(needle) || m.summary.toLowerCase().includes(needle)) {
            rows.push({ path: item.path, method: m.method, summary: m.summary });
          }
        }
      }
      badge.textContent = rows.length + " endpoints";
      root.innerHTML = "";
      for (const r of rows) {
        const el = document.createElement("div");
        el.className = "row";
        const badgeEl = document.createElement("span");
        badgeEl.className = "m " + r.method;
        badgeEl.textContent = r.method;
        const code = document.createElement("code");
        code.className = "path";
        code.textContent = r.path;
        const sum = document.createElement("span");
        sum.className = "sum";
        sum.textContent = r.summary;
        el.append(badgeEl, code, sum);
        if (r.method === "GET" && !r.path.includes("{")) {
          const btn = document.createElement("button");
          btn.className = "try-btn";
          btn.textContent = "Try GET";
          btn.onclick = async () => {
            const target = SAMPLES[r.path] || r.path;
            prevTitle.textContent = "GET " + target;
            prevBody.textContent = "Loading...";
            preview.style.display = "flex";
            try {
              const resp = await fetch(target);
              const txt = await resp.text();
              prevBody.textContent = txt.slice(0, 4000);
            } catch (e) {
              prevBody.textContent = String(e);
            }
          };
          el.appendChild(btn);
        }
        root.appendChild(el);
      }
    }
    document.getElementById("filter").addEventListener("input", (e) => render(e.target.value));
    render("");
  </script>
</body>
</html>`;
}
