import { escapeHtml, formatDuration, formatMad } from "@kharta/design-system";
import { optimizeWarehouseHubs } from "@kharta/geo-sim";
import type { ShellStore } from "@kharta/shell-core";
import {
  compareMobilityOptions,
  findMultiModalRoute,
  MOROCCO_TRANSPORT_NODES,
  type RouteObjective,
} from "@kharta/transport-ma";
import { getRegionsGeo, makeMoroccoProjector, type GeoFeature } from "../data-cache.js";

export function mountMobilityView(root: HTMLElement, store: ShellStore): void {
  root.classList.add("flush");
  const nodeOpts = MOROCCO_TRANSPORT_NODES.map((n) => `<option value="${escapeHtml(n.id)}">${escapeHtml(n.name)}</option>`).join("");

  root.innerHTML = `<div class="k-split">
    <div class="k-split-main k-dot-canvas" style="align-items:center;justify-content:center;padding:18px" id="mb-map-host">
      <div class="k-skel" style="width:260px;height:360px"></div>
    </div>

    <aside class="k-split-side right wide k-pad k-col">
      <div class="k-seg" id="mb-tabs" style="align-self:stretch;display:grid;grid-template-columns:1fr 1fr">
        <button class="active" data-tab="route">Multi-Modal Route</button>
        <button data-tab="hubs">K-Hub Optimizer</button>
      </div>

      <div id="mb-route" class="k-col">
        <div class="k-grid-2" style="gap:8px">
          <div class="k-field"><label>From</label><select id="mb-from" class="k-select">${nodeOpts}</select></div>
          <div class="k-field"><label>To</label><select id="mb-to" class="k-select">${nodeOpts}</select></div>
        </div>
        <div id="mb-options" class="k-col" style="gap:8px"></div>
        <div class="k-divider"></div>
        <div class="k-section-title" style="margin:0">Route Legs</div>
        <div id="mb-legs"></div>
      </div>

      <div id="mb-hubs" class="k-col" hidden>
        <div class="k-field">
          <label>Warehouses (K) <strong class="mono" id="mb-k-val">3</strong></label>
          <input id="mb-k" class="k-range" type="range" min="1" max="8" value="3" />
        </div>
        <div id="mb-hub-kpis" class="k-grid-2" style="gap:8px"></div>
        <div id="mb-hub-list" class="k-table-wrap" style="max-height:360px"></div>
      </div>
    </aside>
  </div>`;

  const fromEl = root.querySelector("#mb-from") as HTMLSelectElement;
  const toEl = root.querySelector("#mb-to") as HTMLSelectElement;
  fromEl.value = "tanger";
  toEl.value = "dakhla";

  let tab: "route" | "hubs" = "route";
  let objective: RouteObjective = "fastest";
  let kVal = 3;
  let features: readonly GeoFeature[] = [];
  const mapHost = root.querySelector("#mb-map-host") as HTMLElement;

  const drawMap = (overlaySvg: string) => {
    if (!features.length) return;
    const isLight = store.getState().theme === "atelier";
    const W = 740, H = 680;
    const proj = makeMoroccoProjector(W, H, 32);
    const landFill = isLight ? "#dce3ec" : "rgba(22,30,44,0.9)";
    const landStroke = isLight ? "rgba(15,23,42,0.18)" : "rgba(255,255,255,0.12)";
    const base = features
      .map((f) => `<path d="${proj.pathForFeature(f)}" fill="${landFill}" stroke="${landStroke}" stroke-width="0.9"/>`)
      .join("");
    mapHost.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;max-height:calc(100vh - 104px)">${base}${overlaySvg}</svg>`;
  };

  const renderRoute = () => {
    const cmp = compareMobilityOptions(fromEl.value, toEl.value);
    const cheapest = findMultiModalRoute(fromEl.value, toEl.value, { objective: "cheapest" });
    const cards: Array<{ obj: RouteObjective; label: string; route: ReturnType<typeof findMultiModalRoute> }> = [
      { obj: "fastest", label: "Fastest", route: cmp.fastest },
      { obj: "cheapest", label: "Cheapest", route: cheapest },
      { obj: "lowest_co2", label: "Lowest CO₂", route: cmp.greenest },
    ];
    const active = findMultiModalRoute(fromEl.value, toEl.value, { objective });

    root.querySelector("#mb-options")!.innerHTML = cards
      .map(
        (c) => `<div class="mb-opt${c.obj === objective ? " active" : ""}" data-obj="${c.obj}">
          <div class="k-row-between"><strong>${c.label}</strong><span class="mono" style="color:var(--k-accent);font-weight:700">${c.route ? formatDuration(c.route.totalDurationMin) : "—"}</span></div>
          <div class="k-row-between k-dim mono"><span>${c.route ? `${Math.round(c.route.totalDistanceKm)} km` : "—"}</span><span>${c.route ? formatMad(c.route.totalCostMad) : "—"}</span><span>${c.route ? `${c.route.totalCo2Kg.toFixed(1)} kg CO₂` : ""}</span></div>
        </div>`
      )
      .join("");
    root.querySelectorAll<HTMLElement>(".mb-opt").forEach((el) =>
      el.addEventListener("click", () => {
        objective = el.dataset.obj as RouteObjective;
        renderRoute();
      })
    );

    if (!active || active.legs.length === 0) {
      root.querySelector("#mb-legs")!.innerHTML = `<div class="k-dim">Select two different cities to compute route legs.</div>`;
      drawMap("");
      return;
    }

    root.querySelector("#mb-legs")!.innerHTML = active.legs
      .map(
        (l) => `<div class="mb-leg">
          <div><span class="k-badge brass">${escapeHtml(l.mode)}</span><div style="margin-top:3px">${escapeHtml(l.from.name)} → ${escapeHtml(l.to.name)}</div></div>
          <div class="mono k-dim" style="text-align:right;white-space:nowrap">${Math.round(l.distanceKm)} km<br/>${formatDuration(l.durationMin)}</div>
        </div>`
      )
      .join("");

    const isLight = store.getState().theme === "atelier";
    const lblFill = isLight ? "#0f172a" : "#f2f4f8";
    const lblStroke = isLight ? "#ffffff" : "#08090c";
    const proj = makeMoroccoProjector(740, 680, 32);
    const seenPins = new Set<string>();
    const legLines = active.legs
      .map((l) => {
        const [x1, y1] = proj.project(l.from.lon, l.from.lat);
        const [x2, y2] = proj.project(l.to.lon, l.to.lat);
        const stroke = l.mode === "air" ? "#38bdf8" : l.mode === "lgv" ? "#c9a962" : "#10b981";
        const dash = l.mode === "air" || l.mode === "ferry" ? ' stroke-dasharray="6 4"' : "";
        let pins = "";
        if (!seenPins.has(l.from.id)) {
          seenPins.add(l.from.id);
          pins += `<circle cx="${x1}" cy="${y1}" r="5" fill="#c9a962"/><text x="${x1 + 8}" y="${y1 + 4}" fill="${lblFill}" font-size="11" font-weight="700" style="paint-order:stroke;stroke:${lblStroke};stroke-width:3px">${escapeHtml(l.from.name)}</text>`;
        }
        if (!seenPins.has(l.to.id)) {
          seenPins.add(l.to.id);
          pins += `<circle cx="${x2}" cy="${y2}" r="5" fill="#10b981"/><text x="${x2 + 8}" y="${y2 + 4}" fill="${lblFill}" font-size="11" font-weight="700" style="paint-order:stroke;stroke:${lblStroke};stroke-width:3px">${escapeHtml(l.to.name)}</text>`;
        }
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="3" stroke-linecap="round"${dash}/>${pins}`;
      })
      .join("");
    drawMap(legLines);
  };

  const renderHubs = () => {
    const res = optimizeWarehouseHubs(kVal);
    root.querySelector("#mb-hub-kpis")!.innerHTML = `
      <div class="k-kpi accent"><span class="k-kpi-label">Avg Distance</span><span class="k-kpi-value">${res.weightedAvgDistanceKm} km</span></div>
      <div class="k-kpi brass"><span class="k-kpi-label">300km Coverage</span><span class="k-kpi-value">${res.coverage300KmPct}%</span></div>`;
    root.querySelector("#mb-hub-list")!.innerHTML = `<table class="k-table"><thead><tr><th>Selected Hub</th><th class="num">Region</th></tr></thead><tbody>${res.selectedHubs
      .map((h) => `<tr><td><strong>${escapeHtml(h.name)}</strong></td><td class="num">${escapeHtml(h.regionCode)}</td></tr>`)
      .join("")}</tbody></table>`;

    const isLight = store.getState().theme === "atelier";
    const lblFill = isLight ? "#0f172a" : "#f2f4f8";
    const lblStroke = isLight ? "#ffffff" : "#08090c";
    const proj = makeMoroccoProjector(740, 680, 32);
    const pins = res.selectedHubs
      .map((h) => {
        const [x, y] = proj.project(h.lon, h.lat);
        return `<circle cx="${x}" cy="${y}" r="14" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="4.5" fill="#c9a962"/><text x="${x + 10}" y="${y + 4}" fill="${lblFill}" font-size="11.5" font-weight="700" style="paint-order:stroke;stroke:${lblStroke};stroke-width:3px">${escapeHtml(h.name)}</text>`;
      })
      .join("");
    drawMap(pins);
  };

  const refresh = () => (tab === "route" ? renderRoute() : renderHubs());

  root.querySelectorAll<HTMLButtonElement>("#mb-tabs button").forEach((b) =>
    b.addEventListener("click", () => {
      tab = b.dataset.tab as "route" | "hubs";
      root.querySelectorAll("#mb-tabs button").forEach((x) => x.classList.toggle("active", x === b));
      (root.querySelector("#mb-route") as HTMLElement).hidden = tab !== "route";
      (root.querySelector("#mb-hubs") as HTMLElement).hidden = tab !== "hubs";
      refresh();
    })
  );
  fromEl.addEventListener("change", renderRoute);
  toEl.addEventListener("change", renderRoute);
  root.querySelector("#mb-k")!.addEventListener("input", (e) => {
    kVal = Number((e.target as HTMLInputElement).value);
    (root.querySelector("#mb-k-val") as HTMLElement).textContent = String(kVal);
    renderHubs();
  });

  store.subscribe((s, p) => {
    if (s.theme !== p.theme && features.length) refresh();
    if (s.lastIntent !== p.lastIntent && s.lastIntent?.view === "mobility") {
      const pl = s.lastIntent.payload ?? {};
      if (pl.tab === "hubs") {
        if (pl.k) { kVal = Number(pl.k); (root.querySelector("#mb-k") as HTMLInputElement).value = String(kVal); (root.querySelector("#mb-k-val") as HTMLElement).textContent = String(kVal); }
        root.querySelector<HTMLButtonElement>('#mb-tabs button[data-tab="hubs"]')?.click();
      } else {
        if (pl.from && [...fromEl.options].some((o) => o.value === pl.from)) fromEl.value = String(pl.from);
        if (pl.to && [...toEl.options].some((o) => o.value === pl.to)) toEl.value = String(pl.to);
        root.querySelector<HTMLButtonElement>('#mb-tabs button[data-tab="route"]')?.click();
        renderRoute();
      }
    }
  });

  const loadGeo = () => {
    mapHost.innerHTML = `<div class="k-skel" style="width:260px;height:360px"></div>`;
    getRegionsGeo()
      .then((geo) => {
        features = geo.features;
        refresh();
      })
      .catch((err) => {
        mapHost.innerHTML = `<div class="k-empty"><strong>Failed to load map geometry</strong><span class="mono">${escapeHtml(err instanceof Error ? err.message : String(err))}</span><button id="mb-retry" class="k-btn k-btn-primary k-btn-sm" type="button">Retry</button></div>`;
        mapHost.querySelector("#mb-retry")?.addEventListener("click", loadGeo);
      });
  };
  loadGeo();
}
