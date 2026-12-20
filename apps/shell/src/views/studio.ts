import { copyText, escapeHtml, formatCoords, formatNum } from "@kharta/design-system";
import type { ShellStore } from "@kharta/shell-core";
import {
  getRegionsGeo,
  getRegionsIntel,
  makeMoroccoProjector,
  MOROCCO_HUB_COORDS,
  type GeoFeature,
  type RegionIntelRow,
} from "../data-cache.js";

type MetricKey = "population2024" | "growthPct" | "unemploymentRate" | "illiteracyRate10Plus" | "businesses" | "jobs" | "deficitRate";

const METRIC_LABELS: Record<MetricKey, { label: string; fmt: (v: number) => string }> = {
  population2024: { label: "Population (2024)", fmt: (v) => formatNum(v) },
  growthPct: { label: "Growth % (2014–24)", fmt: (v) => `${v.toFixed(1)}%` },
  unemploymentRate: { label: "Unemployment %", fmt: (v) => `${v.toFixed(1)}%` },
  illiteracyRate10Plus: { label: "Illiteracy 10+ %", fmt: (v) => `${v.toFixed(1)}%` },
  businesses: { label: "Businesses", fmt: (v) => formatNum(v) },
  jobs: { label: "Formal Jobs", fmt: (v) => formatNum(v) },
  deficitRate: { label: "Housing Deficit %", fmt: (v) => `${v.toFixed(1)}%` },
};

function metricVal(row: RegionIntelRow | undefined, key: MetricKey): number {
  if (!row) return 0;
  if (key === "businesses") return row.economy.businesses;
  if (key === "jobs") return row.economy.jobs;
  if (key === "deficitRate") return row.housing.deficitRate;
  return Number(row[key] ?? 0);
}

function rampColor(t: number): string {
  const c = Math.max(0, Math.min(1, t));
  // Refined deep slate -> emerald teal -> luminous mint
  const r = Math.round(18 + (52 - 18) * c);
  const g = Math.round(40 + (211 - 40) * c);
  const b = Math.round(54 + (153 - 54) * c);
  return `rgb(${r},${g},${b})`;
}

const ARCS: readonly [string, string][] = [
  ["casablanca", "tanger"],
  ["casablanca", "rabat"],
  ["casablanca", "marrakech"],
  ["casablanca", "agadir"],
  ["casablanca", "fes"],
  ["fes", "oujda"],
  ["marrakech", "ouarzazate"],
  ["agadir", "laayoune"],
  ["laayoune", "dakhla"],
];

export function mountStudioView(root: HTMLElement, store: ShellStore): void {
  root.classList.add("flush");
  root.innerHTML = `<div class="k-split">
    <aside class="k-split-side k-pad k-col">
      <div>
        <div class="k-section-title">Layer &amp; Metric</div>
        <div class="k-field">
          <label for="st-metric">Choropleth Indicator</label>
          <select id="st-metric" class="k-select">
            ${Object.entries(METRIC_LABELS)
              .map(([k, v]) => `<option value="${k}">${escapeHtml(v.label)}</option>`)
              .join("")}
          </select>
        </div>
      </div>

      <div class="k-field">
        <label>Display Options</label>
        <div class="k-row-between"><span class="k-muted">Corridor Flow Arcs</span><button id="st-arcs-tgl" class="k-switch on" type="button" aria-label="Toggle corridor arcs"></button></div>
        <div class="k-row-between"><span class="k-muted">City Labels</span><button id="st-lbl-tgl" class="k-switch on" type="button" aria-label="Toggle city labels"></button></div>
      </div>

      <div class="k-divider"></div>

      <div>
        <div class="k-section-title">Top Regions</div>
        <div id="st-rank" class="k-col" style="gap:6px"></div>
      </div>

      <div class="k-divider"></div>
      <a class="k-btn k-btn-sm" href="/studio/" target="_blank" rel="noopener" style="text-decoration:none">Launch Standalone WebGL2 3D ↗</a>
    </aside>

    <div class="k-split-main">
      <div class="st-canvas" id="st-canvas">
        <div class="st-hud-top">
          <div class="st-hud-card k-row">
            <span class="k-badge brass">Verified 12/12</span>
            <span class="k-dim">Albers MA · 35.922°N → 20.770°N</span>
          </div>
          <div class="st-hud-card st-legend">
            <div class="k-row-between"><span class="k-dim" id="st-leg-name">Population</span><span class="mono k-dim" id="st-leg-max">—</span></div>
            <div class="st-legend-bar" style="background:linear-gradient(90deg, rgb(18,40,54), rgb(16,125,104), rgb(52,211,153))"></div>
            <div class="k-row-between"><span class="mono k-dim" id="st-leg-min">0</span><span class="mono k-dim">RGPH 2024</span></div>
          </div>
        </div>
        <div id="st-svg-host" style="width:100%;height:100%"></div>
        <div id="st-tooltip" class="st-tooltip" hidden></div>
        <div class="k-floating-bar">
          <button class="k-btn k-btn-sm k-btn-ghost" id="st-zoom-in" title="Zoom in">+</button>
          <button class="k-btn k-btn-sm k-btn-ghost" id="st-zoom-out" title="Zoom out">−</button>
          <div class="k-floating-sep"></div>
          <button class="k-btn k-btn-sm k-btn-ghost" id="st-reset" title="Fit Morocco">Fit Morocco</button>
          <div class="k-floating-sep"></div>
          <span class="mono k-dim" id="st-zoom-read">100%</span>
        </div>
      </div>
    </div>
  </div>`;

  let metric: MetricKey = "population2024";
  let showArcs = true;
  let showLabels = true;
  let selectedCode: string | null = null;
  let scale = 1, tx = 0, ty = 0;
  let features: readonly GeoFeature[] = [];
  let intelByCode = new Map<string, RegionIntelRow>();

  const svgHost = root.querySelector("#st-svg-host") as HTMLElement;
  const canvasEl = root.querySelector("#st-canvas") as HTMLElement;
  const tooltip = root.querySelector("#st-tooltip") as HTMLElement;
  const rankHost = root.querySelector("#st-rank") as HTMLElement;

  const applyTransform = () => {
    const svg = svgHost.querySelector("svg");
    if (svg) svg.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    const zr = root.querySelector("#st-zoom-read");
    if (zr) zr.textContent = `${Math.round(scale * 100)}%`;
  };

  const inspectRegion = (code: string) => {
    const row = intelByCode.get(code);
    if (!row) return;
    selectedCode = code;
    svgHost.querySelectorAll(".st-region").forEach((el) => {
      el.classList.toggle("selected", el.getAttribute("data-code") === code);
    });
    const hub = Object.entries(MOROCCO_HUB_COORDS).find(([, h]) => h.regionCode === code);
    store.setState({
      breadcrumb: `Map Studio / ${row.name.fr}`,
      selectedTerritory: {
        code,
        level: "region",
        nameFr: row.name.fr,
        nameAr: row.name.ar,
        regionCode: code,
        ...(hub ? { lon: hub[1].lon, lat: hub[1].lat } : {}),
      },
    });
    store.setInspector(
      {
        title: row.name.fr,
        subtitle: row.name.ar,
        badge: `Region ${code}`,
        badgeTone: "brass",
        html: `
          <div class="k-grid-2" style="gap:8px">
            <div class="k-kpi"><span class="k-kpi-label">Pop 2024</span><span class="k-kpi-value" style="font-size:15px">${formatNum(row.population2024)}</span></div>
            <div class="k-kpi accent"><span class="k-kpi-label">Growth</span><span class="k-kpi-value" style="font-size:15px">${row.growthPct >= 0 ? "+" : ""}${row.growthPct.toFixed(1)}%</span></div>
          </div>
          <div class="k-kv">
            <div class="k-kv-row"><span class="k-kv-key">Pop 2014</span><span class="k-kv-val tabular">${formatNum(row.population2014)}</span></div>
            <div class="k-kv-row"><span class="k-kv-key">Unemployment</span><span class="k-kv-val tabular">${row.unemploymentRate?.toFixed(1) ?? "—"}%</span></div>
            <div class="k-kv-row"><span class="k-kv-key">Illiteracy 10+</span><span class="k-kv-val tabular">${row.illiteracyRate10Plus?.toFixed(1) ?? "—"}%</span></div>
            <div class="k-kv-row"><span class="k-kv-key">Businesses</span><span class="k-kv-val tabular">${formatNum(row.economy.businesses)}</span></div>
            <div class="k-kv-row"><span class="k-kv-key">Formal Jobs</span><span class="k-kv-val tabular">${formatNum(row.economy.jobs)}</span></div>
            <div class="k-kv-row"><span class="k-kv-key">Dwellings</span><span class="k-kv-val tabular">${formatNum(row.housing.dwellingsTotal)}</span></div>
            <div class="k-kv-row"><span class="k-kv-key">Deficit Rate</span><span class="k-kv-val tabular">${row.housing.deficitRate.toFixed(1)}%</span></div>
          </div>`,
        actions: [
          {
            label: "Route from Casablanca",
            tone: "primary",
            onClick: () => store.navigate("mobility", { from: "casablanca", to: hub ? hub[0] : "marrakech", tab: "route" }),
          },
          {
            label: "Solar PV Yield",
            onClick: () => store.navigate("fiscal", { regionCode: code, tab: "solar" }),
          },
          {
            label: "Copy Region JSON",
            onClick: () => copyText(JSON.stringify(row, null, 2), `${row.name.fr} JSON copied`),
          },
        ],
      },
      true
    );
  };

  const renderMap = () => {
    if (!features.length) return;
    const W = 900, H = 760;
    const proj = makeMoroccoProjector(W, H, 42);
    const vals = features.map((f) => metricVal(intelByCode.get(String(f.properties.code ?? "")), metric));
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const span = Math.max(1e-6, maxV - minV);

    (root.querySelector("#st-leg-name") as HTMLElement).textContent = METRIC_LABELS[metric].label;
    (root.querySelector("#st-leg-min") as HTMLElement).textContent = METRIC_LABELS[metric].fmt(minV);
    (root.querySelector("#st-leg-max") as HTMLElement).textContent = METRIC_LABELS[metric].fmt(maxV);

    const polys = features
      .map((f) => {
        const code = String(f.properties.code ?? "");
        const row = intelByCode.get(code);
        const t = (metricVal(row, metric) - minV) / span;
        const fill = rampColor(t);
        const cls = `st-region${code === selectedCode ? " selected" : ""}`;
        return `<path class="${cls}" data-code="${escapeHtml(code)}" d="${proj.pathForFeature(f)}" fill="${fill}" fill-opacity="0.86" stroke="rgba(255,255,255,0.22)" stroke-width="0.9"/>`;
      })
      .join("");

    const arcsSvg = showArcs
      ? ARCS.map(([a, b]) => {
          const ha = MOROCCO_HUB_COORDS[a]!, hb = MOROCCO_HUB_COORDS[b]!;
          const [x1, y1] = proj.project(ha.lon, ha.lat);
          const [x2, y2] = proj.project(hb.lon, hb.lat);
          const cx = ((x1 + x2) / 2 - (y2 - y1) * 0.14).toFixed(1);
          const cy = ((y1 + y2) / 2 + (x2 - x1) * 0.08).toFixed(1);
          return `<path d="M${x1},${y1} Q${cx},${cy} ${x2},${y2}" fill="none" stroke="rgba(201,169,98,0.68)" stroke-width="1.35" stroke-dasharray="4 4"/>`;
        }).join("")
      : "";

    const isLight = store.getState().theme === "atelier";
    const lblFill = isLight ? "#0f172a" : "rgba(242,244,248,0.92)";
    const lblStroke = isLight ? "#ffffff" : "#08090c";
    const labelsSvg = showLabels
      ? Object.values(MOROCCO_HUB_COORDS)
          .map((h) => {
            const [x, y] = proj.project(h.lon, h.lat);
            return `<g pointer-events="none"><circle cx="${x}" cy="${y}" r="2.8" fill="#c9a962"/><text x="${x + 6}" y="${y + 3}" fill="${lblFill}" font-size="10.5" font-weight="600" style="paint-order:stroke;stroke:${lblStroke};stroke-width:3px">${escapeHtml(h.name)}</text></g>`;
          })
          .join("")
      : "";

    svgHost.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Verified Morocco 12 regions choropleth map">${polys}${arcsSvg}${labelsSvg}</svg>`;
    applyTransform();

    svgHost.querySelectorAll<SVGPathElement>(".st-region").forEach((el) => {
      const code = el.dataset.code!;
      el.addEventListener("click", () => inspectRegion(code));
      el.addEventListener("pointermove", (e) => {
        const row = intelByCode.get(code);
        if (!row) return;
        const rect = canvasEl.getBoundingClientRect();
        tooltip.hidden = false;
        tooltip.style.left = `${e.clientX - rect.left + 14}px`;
        tooltip.style.top = `${e.clientY - rect.top - 10}px`;
        tooltip.innerHTML = `<strong>${escapeHtml(row.name.fr)}</strong> <span style="color:var(--k-brass);margin-left:6px">${escapeHtml(row.name.ar)}</span><br/><span class="mono" style="color:var(--k-accent)">${METRIC_LABELS[metric].fmt(metricVal(row, metric))}</span>`;
        const hub = Object.values(MOROCCO_HUB_COORDS).find((h) => h.regionCode === code);
        if (hub) store.setState({ statusCoords: formatCoords(hub.lat, hub.lon) });
      });
      el.addEventListener("pointerleave", () => {
        tooltip.hidden = true;
      });
    });

    const ranked = [...intelByCode.values()]
      .sort((a, b) => metricVal(b, metric) - metricVal(a, metric))
      .slice(0, 6);
    rankHost.innerHTML = ranked
      .map((r) => {
        const pct = Math.max(4, Math.round(((metricVal(r, metric) - minV) / span) * 100));
        return `<button class="k-btn k-btn-ghost k-btn-sm" data-pick="${escapeHtml(r.code)}" style="justify-content:space-between;height:auto;padding:5px 6px;flex-direction:column;align-items:stretch;gap:3px">
          <span class="k-row-between"><span style="overflow:hidden;text-overflow:ellipsis">${escapeHtml(r.name.fr.split("-")[0]!)}</span><span class="mono k-dim">${METRIC_LABELS[metric].fmt(metricVal(r, metric))}</span></span>
          <span style="display:block;height:3px;border-radius:999px;background:var(--k-bg-control);overflow:hidden"><i style="display:block;width:${pct}%;height:100%;background:var(--k-accent)"></i></span>
        </button>`;
      })
      .join("");
    rankHost.querySelectorAll<HTMLButtonElement>("[data-pick]").forEach((b) =>
      b.addEventListener("click", () => inspectRegion(b.dataset.pick!))
    );
  };

  // Pan & Zoom
  let dragging = false, sx = 0, sy = 0, bx = 0, by = 0;
  canvasEl.addEventListener("pointerdown", (e) => {
    if ((e.target as HTMLElement).closest(".k-floating-bar, .st-hud-card")) return;
    dragging = true; sx = e.clientX; sy = e.clientY; bx = tx; by = ty;
    canvasEl.classList.add("dragging");
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    tx = bx + (e.clientX - sx); ty = by + (e.clientY - sy);
    applyTransform();
  });
  window.addEventListener("pointerup", () => {
    dragging = false;
    canvasEl.classList.remove("dragging");
  });
  window.addEventListener("pointercancel", () => {
    dragging = false;
    canvasEl.classList.remove("dragging");
  });
  canvasEl.addEventListener("wheel", (e) => {
    e.preventDefault();
    scale = Math.max(0.65, Math.min(5, scale * (e.deltaY < 0 ? 1.12 : 0.89)));
    applyTransform();
  }, { passive: false });

  root.querySelector("#st-zoom-in")!.addEventListener("click", () => { scale = Math.min(5, scale * 1.25); applyTransform(); });
  root.querySelector("#st-zoom-out")!.addEventListener("click", () => { scale = Math.max(0.65, scale / 1.25); applyTransform(); });
  root.querySelector("#st-reset")!.addEventListener("click", () => { scale = 1; tx = 0; ty = 0; applyTransform(); });
  root.querySelector("#st-metric")!.addEventListener("change", (e) => {
    metric = (e.target as HTMLSelectElement).value as MetricKey;
    renderMap();
  });
  root.querySelector("#st-arcs-tgl")!.addEventListener("click", (e) => {
    showArcs = !showArcs;
    (e.currentTarget as HTMLElement).classList.toggle("on", showArcs);
    renderMap();
  });
  root.querySelector("#st-lbl-tgl")!.addEventListener("click", (e) => {
    showLabels = !showLabels;
    (e.currentTarget as HTMLElement).classList.toggle("on", showLabels);
    renderMap();
  });

  // React to cross-view focus intents
  store.subscribe((s, p) => {
    if (s.theme !== p.theme && features.length) renderMap();
    if (s.lastIntent !== p.lastIntent && s.lastIntent?.view === "studio" && s.lastIntent.payload?.regionCode) {
      inspectRegion(String(s.lastIntent.payload.regionCode));
    }
  });

  const loadData = () => {
    const zr = root.querySelector("#st-zoom-read");
    if (zr) zr.textContent = "—";
    svgHost.innerHTML = `<div class="k-empty"><div class="k-skel" style="width:240px;height:300px;margin-top:52px"></div></div>`;
    Promise.all([getRegionsGeo(), getRegionsIntel()])
      .then(([geo, intel]) => {
        features = geo.features;
        intelByCode = new Map(intel.map((r) => [r.code, r]));
        renderMap();
      })
      .catch((err) => {
        svgHost.innerHTML = `<div class="k-empty" style="padding-top:96px"><strong>Failed to load Morocco map data</strong><span class="mono">${escapeHtml(err instanceof Error ? err.message : String(err))}</span><button id="st-retry" class="k-btn k-btn-primary k-btn-sm" type="button">Retry</button></div>`;
        svgHost.querySelector("#st-retry")?.addEventListener("click", loadData);
      });
  };
  loadData();
}
