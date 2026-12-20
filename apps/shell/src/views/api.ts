import { copyText, escapeHtml } from "@kharta/design-system";
import type { ShellStore } from "@kharta/shell-core";

interface ApiEndpoint {
  readonly method: "GET" | "POST";
  readonly path: string;
  readonly summary: string;
}

const DEFAULT_SAMPLES: Readonly<Record<string, string>> = {
  "/v1/geocode": "/v1/geocode?q=casa",
  "/v1/lookup": "/v1/lookup?lon=-7.5898&lat=33.5731",
  "/v1/route": "/v1/route?from=casa&to=marrakech",
  "/v1/calendar/business-days": "/v1/calendar/business-days?from=2026-01-01&to=2026-01-31",
  "/v1/tax/payroll": "/v1/tax/payroll?gross=12000&dependents=1&year=2026",
  "/v1/tax/compare": "/v1/tax/compare?revenue=300000&activity=services",
  "/v1/tax/calendar": "/v1/tax/calendar?year=2026",
  "/v1/transport/route": "/v1/transport/route?from=tanger&to=marrakech&objective=fastest",
  "/v1/transport/compare": "/v1/transport/compare?from=tanger&to=casa",
  "/v1/sim/hubs": "/v1/sim/hubs?k=3",
  "/v1/sim/solar": "/v1/sim/solar?city=Ouarzazate&kwp=5",
  "/v1/open-data/crosswalk": "/v1/open-data/crosswalk?q=06",
  "/v1/open-data/provinces": "/v1/open-data/provinces?q=06",
  "/v1/lookup/omni": "/v1/lookup/omni?q=0700123456",
};

const POST_SAMPLES: Readonly<Record<string, string>> = {
  "/v1/pii/redact": JSON.stringify({ text: "Salam, tel 0661234567, CIN BE123456, mail test@example.ma" }, null, 2),
  "/v1/darija/dedupe": JSON.stringify({ items: ["0661234567 casa", "0661-23-45-67 casablanca", "rabat 0700123456"] }, null, 2),
};

export function mountApiView(root: HTMLElement, store: ShellStore): void {
  root.classList.add("flush");
  root.innerHTML = `<div class="k-split">
    <aside class="k-split-side wide">
      <div class="k-pad" style="border-bottom:1px solid var(--k-border)">
        <input id="api-filter" class="k-input" placeholder="Filter 77 OpenAPI 3.1 endpoints..." />
      </div>
      <div id="api-list" style="flex:1;overflow:auto"></div>
    </aside>

    <div class="k-split-main k-view-scroll" style="max-width:none;padding:20px 24px">
      <div class="k-col" id="api-main">
        <div class="k-row-between">
          <div class="k-row">
            <span class="api-method GET" id="api-m-badge">GET</span>
            <h2 style="margin:0;font-size:17px;font-family:var(--k-font-mono)" id="api-path-title">/v1/health</h2>
          </div>
          <span class="k-badge ok" id="api-status">Ready</span>
        </div>
        <div class="k-muted" id="api-summary">Service health &amp; readiness probe</div>
        <div class="k-row">
          <input id="api-url" class="k-input mono" value="/v1/health" />
          <button id="api-send" class="k-btn k-btn-primary">Send</button>
          <button id="api-curl" class="k-btn">Copy cURL</button>
        </div>
        <div id="api-body-wrap" class="k-field" hidden>
          <label>JSON Request Body</label>
          <textarea id="api-body" class="k-textarea" rows="4">{}</textarea>
        </div>
        <div class="k-row-between">
          <span class="k-section-title" style="margin:0">Response</span>
          <span class="mono k-dim" id="api-latency">—</span>
        </div>
        <pre id="api-resp" class="k-code" style="min-height:280px;max-height:calc(100vh - 300px)">Click Send to execute against the embedded local server.</pre>
      </div>
    </div>
  </div>`;

  let endpoints: ApiEndpoint[] = [];
  let active: ApiEndpoint = { method: "GET", path: "/v1/health", summary: "Service health & readiness probe" };

  const selectEndpoint = (ep: ApiEndpoint) => {
    active = ep;
    (root.querySelector("#api-m-badge") as HTMLElement).textContent = ep.method;
    (root.querySelector("#api-m-badge") as HTMLElement).className = `api-method ${ep.method}`;
    (root.querySelector("#api-path-title") as HTMLElement).textContent = ep.path;
    (root.querySelector("#api-summary") as HTMLElement).textContent = ep.summary;
    (root.querySelector("#api-url") as HTMLInputElement).value = DEFAULT_SAMPLES[ep.path] ?? ep.path;
    (root.querySelector("#api-body-wrap") as HTMLElement).hidden = ep.method !== "POST";
    if (ep.method === "POST") {
      (root.querySelector("#api-body") as HTMLTextAreaElement).value = POST_SAMPLES[ep.path] ?? "{}";
    }
    renderList();
  };

  const renderList = () => {
    const q = (root.querySelector("#api-filter") as HTMLInputElement).value.trim().toLowerCase();
    const list = q ? endpoints.filter((e) => e.path.toLowerCase().includes(q) || e.summary.toLowerCase().includes(q)) : endpoints;
    const host = root.querySelector("#api-list")!;
    host.innerHTML = list
      .map(
        (ep, i) => `<div class="api-row${ep.path === active.path && ep.method === active.method ? " active" : ""}" data-i="${i}">
          <span class="api-method ${ep.method}">${ep.method}</span>
          <code>${escapeHtml(ep.path)}</code>
        </div>`
      )
      .join("");
    host.querySelectorAll<HTMLElement>(".api-row").forEach((el) =>
      el.addEventListener("click", () => selectEndpoint(list[Number(el.dataset.i)]!))
    );
  };

  const send = async () => {
    const url = (root.querySelector("#api-url") as HTMLInputElement).value.trim();
    const statusEl = root.querySelector("#api-status") as HTMLElement;
    const latEl = root.querySelector("#api-latency") as HTMLElement;
    const respEl = root.querySelector("#api-resp") as HTMLElement;
    const t0 = performance.now();
    try {
      const resp = await fetch(url, {
        method: active.method,
        ...(active.method === "POST"
          ? { headers: { "Content-Type": "application/json" }, body: (root.querySelector("#api-body") as HTMLTextAreaElement).value }
          : {}),
      });
      const dt = (performance.now() - t0).toFixed(1);
      const raw = await resp.text();
      latEl.textContent = `${dt} ms · ${raw.length.toLocaleString()} bytes`;
      store.setState({ statusLatencyMs: Number(dt) });
      statusEl.textContent = `HTTP ${resp.status}`;
      statusEl.className = `k-badge ${resp.status < 400 ? "ok" : "bad"}`;
      try {
        respEl.textContent = JSON.stringify(JSON.parse(raw), null, 2).slice(0, 12000);
      } catch {
        respEl.textContent = raw.slice(0, 12000);
      }
    } catch (err) {
      statusEl.textContent = "Error";
      statusEl.className = "k-badge bad";
      respEl.textContent = String(err);
    }
  };

  root.querySelector("#api-filter")!.addEventListener("input", renderList);
  root.querySelector("#api-send")!.addEventListener("click", send);
  root.querySelector("#api-curl")!.addEventListener("click", () => {
    const url = `${location.origin}${(root.querySelector("#api-url") as HTMLInputElement).value.trim()}`;
    const cmd = active.method === "POST"
      ? `curl -X POST "${url}" -H "Content-Type: application/json" -d '${(root.querySelector("#api-body") as HTMLTextAreaElement).value.replace(/\n/g, " ")}'`
      : `curl "${url}"`;
    copyText(cmd, "cURL command copied");
  });

  const loadSpec = () => {
    fetch("/v1/openapi.json")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((spec: { paths: Record<string, Record<string, { summary?: string }>> }) => {
        endpoints = [];
        for (const [p, methods] of Object.entries(spec.paths)) {
          for (const [m, info] of Object.entries(methods)) {
            endpoints.push({ method: m.toUpperCase() as "GET" | "POST", path: p, summary: info.summary ?? "" });
          }
        }
        (root.querySelector("#api-filter") as HTMLInputElement).placeholder = `Filter ${endpoints.length} OpenAPI 3.1 endpoints...`;
        renderList();
        send();
      })
      .catch((err) => {
        root.querySelector("#api-list")!.innerHTML = `<div class="k-empty"><strong>Failed to load OpenAPI spec</strong><span class="mono">${escapeHtml(err instanceof Error ? err.message : String(err))}</span><button id="api-retry" class="k-btn k-btn-primary k-btn-sm" type="button">Retry</button></div>`;
        root.querySelector("#api-retry")?.addEventListener("click", loadSpec);
      });
  };
  loadSpec();
}
