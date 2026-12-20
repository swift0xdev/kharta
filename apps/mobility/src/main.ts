import { getProjection, type LngLat } from "@kharta/core";
import { optimizeWarehouseHubs } from "@kharta/geo-sim";
import { buildMoroccoKnowledgeGraph, findGraphPath } from "@kharta/ma-open-data";
import {
  computeReachableHubs,
  estimateRoadTripCost,
  findMultiModalRoute,
  MOROCCO_TRANSPORT_NODES,
  MOROCCO_URBAN_LINES,
  routeToGeoJson,
  routeToGpx,
  type MultiModalRoute,
  type RouteObjective,
  type VehicleClass,
} from "@kharta/transport-ma";
import {
  buildSuiteNavHtml,
  downloadBlobSafe,
  escapeHtml,
  formatDurationMin,
  formatMad,
} from "@kharta/ui-kit";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
$("suite-nav").innerHTML = buildSuiteNavHtml("mobility");

interface GeoFeat {
  properties: { code: string; name: { fr: string } };
  geometry: { type: "Polygon" | "MultiPolygon"; coordinates: unknown };
}

let regionsData: GeoFeat[] = [];
const proj = getProjection("albers-morocco");
let bounds = { minX: 0, maxX: 1, minY: 0, maxY: 1 };
let activeTab = "route";
let lastRoute: MultiModalRoute | null = null;
const kg = buildMoroccoKnowledgeGraph();

function computeBounds(): void {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const visit = (raw: unknown) => {
    if (!Array.isArray(raw)) return;
    if (raw.length >= 2 && typeof raw[0] === "number" && typeof raw[1] === "number") {
      const p = proj.project([raw[0], raw[1]]);
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
      return;
    }
    for (const c of raw) visit(c);
  };
  for (const f of regionsData) visit(f.geometry.coordinates);
  bounds = { minX, maxX, minY, maxY };
}

const W = 640;
const H = 640;
function toSvg(coord: LngLat): [number, number] {
  const pad = 26;
  const scale = Math.min((W - pad * 2) / (bounds.maxX - bounds.minX || 1), (H - pad * 2) / (bounds.maxY - bounds.minY || 1));
  const dw = (bounds.maxX - bounds.minX) * scale;
  const dh = (bounds.maxY - bounds.minY) * scale;
  const ox = (W - dw) * 0.5;
  const oy = (H - dh) * 0.5;
  const p = proj.project(coord);
  return [ox + (p[0] - bounds.minX) * scale, oy + (p[1] - bounds.minY) * scale];
}

function baseMapSvg(overlaySvg: string): string {
  const polyPath = (f: GeoFeat): string => {
    const multi = (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) as LngLat[][][];
    let d = "";
    for (const poly of multi) {
      for (const ring of poly) {
        if (ring.length < 3) continue;
        for (let i = 0; i < ring.length; i++) {
          const [x, y] = toSvg(ring[i]!);
          d += `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
        }
        d += "Z";
      }
    }
    return d;
  };
  const fills = regionsData
    .map((f) => `<path d="${polyPath(f)}" fill="#0e2a3b" stroke="#d4af37" stroke-opacity="0.38" stroke-width="1"/>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#040912"/>${fills}${overlaySvg}</svg>`;
}

const MODE_COLORS: Readonly<Record<string, string>> = {
  lgv: "#22d3ee",
  rail: "#10b981",
  highway: "#d4af37",
  road: "#94a3b8",
  coach: "#a855f7",
  air: "#f97316",
  ferry: "#38bdf8",
};

function renderRoute(): void {
  const from = $<HTMLSelectElement>("rt-from").value;
  const to = $<HTMLSelectElement>("rt-to").value;
  const obj = $<HTMLSelectElement>("rt-obj").value as RouteObjective;
  const cls = Number($<HTMLSelectElement>("rt-cls").value) as VehicleClass;
  const route = findMultiModalRoute(from, to, { objective: obj, vehicleClass: cls });
  lastRoute = route;

  if (!route) {
    $("rt-summary").innerHTML = "";
    $("rt-legs").innerHTML = `<div class="callout">No route found for this pair.</div>`;
    if (regionsData.length > 0) $("map-stage").innerHTML = baseMapSvg("");
    return;
  }

  $("rt-summary").innerHTML = [
    ["DISTANCE", `${route.totalDistanceKm} km`, ""],
    ["DURATION", formatDurationMin(route.totalDurationMin), "accent"],
    ["EST. COST", formatMad(route.totalCostMad), "gold"],
    ["CO2", `${route.totalCo2Kg} kg`, ""],
  ]
    .map(([k, v, c]) => `<div class="kpi ${c}"><span>${k}</span><strong>${v}</strong></div>`)
    .join("");

  const drive = estimateRoadTripCost(from, to, { vehicleClass: cls });
  $("rt-drive").innerHTML = drive
    ? `<strong>Road Drive Benchmark (Class ${cls}):</strong> ${drive.distanceKm} km · ADM toll <strong>${formatMad(drive.tollMad)}</strong> + fuel <strong>${formatMad(drive.fuelCostMad)}</strong> (${drive.fuelLiters} L) = <strong>${formatMad(drive.totalMad)}</strong>`
    : `No direct road corridor connected.`;

  $("rt-legs").innerHTML = `<div class="tbl-wrap"><table><tr><th>Mode</th><th>Leg</th><th>Corridor</th><th style="text-align:right">Time</th><th style="text-align:right">MAD</th></tr>` +
    route.legs
      .map(
        (l) => `<tr><td><span class="mode-badge" style="color:${MODE_COLORS[l.mode] ?? "#d4af37"}">${l.mode}</span></td><td>${escapeHtml(l.from.name)} → ${escapeHtml(l.to.name)}</td><td>${escapeHtml(l.corridor)}</td><td class="num">${formatDurationMin(l.durationMin)}</td><td class="num">${l.costMad}</td></tr>`
      )
      .join("") +
    `</table></div>`;

  if (regionsData.length > 0 && activeTab === "route") {
    const lines = route.legs
      .map((l) => {
        const [x1, y1] = toSvg([l.from.lon, l.from.lat]);
        const [x2, y2] = toSvg([l.to.lon, l.to.lat]);
        const col = MODE_COLORS[l.mode] ?? "#d4af37";
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="3.2" stroke-linecap="round"/>`;
      })
      .join("");
    const [ox, oy] = toSvg([route.origin.lon, route.origin.lat]);
    const [dx, dy] = toSvg([route.destination.lon, route.destination.lat]);
    const pins =
      `<circle cx="${ox}" cy="${oy}" r="6" fill="#10b981" stroke="#fff" stroke-width="1.5"/>` +
      `<text x="${ox + 10}" y="${oy + 4}" fill="#f8fafc" font-size="11" font-weight="700">${escapeHtml(route.origin.name)}</text>` +
      `<circle cx="${dx}" cy="${dy}" r="6" fill="#d4af37" stroke="#fff" stroke-width="1.5"/>` +
      `<text x="${dx + 10}" y="${dy + 4}" fill="#fef08a" font-size="11" font-weight="700">${escapeHtml(route.destination.name)}</text>`;
    $("map-caption").textContent = `${route.origin.name} → ${route.destination.name} (${route.objective.toUpperCase()})`;
    $("map-stage").innerHTML = baseMapSvg(lines + pins);
  }
}

function renderIso(): void {
  const from = $<HTMLSelectElement>("iso-from").value;
  const maxMin = Number($<HTMLInputElement>("iso-min").value);
  $("iso-min-lbl").textContent = `${maxMin} min`;
  const hits = computeReachableHubs(from, maxMin);
  $("iso-summary").innerHTML = [
    ["REACHABLE HUBS", `${hits.length} / ${MOROCCO_TRANSPORT_NODES.length}`, "accent"],
    ["FURTHEST TIME", hits.length ? formatDurationMin(hits[hits.length - 1]!.minutes) : "—", "gold"],
  ]
    .map(([k, v, c]) => `<div class="kpi ${c}"><span>${k}</span><strong>${v}</strong></div>`)
    .join("");

  $("iso-list").innerHTML = `<table><tr><th>Hub</th><th>Arabic</th><th style="text-align:right">Time</th><th style="text-align:right">Dist</th></tr>` +
    hits.map((h) => `<tr><td>${escapeHtml(h.node.name)}</td><td dir="rtl" style="text-align:right">${escapeHtml(h.node.nameAr)}</td><td class="num">${formatDurationMin(h.minutes)}</td><td class="num">${h.distanceKm} km</td></tr>`).join("") +
    `</table>`;

  if (regionsData.length > 0 && activeTab === "iso") {
    const dots = hits
      .map((h, i) => {
        const [x, y] = toSvg([h.node.lon, h.node.lat]);
        const col = i === 0 ? "#d4af37" : "#10b981";
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === 0 ? 7 : 4.5}" fill="${col}" fill-opacity="0.9" stroke="#fff" stroke-width="1"/>` +
          (i < 10 ? `<text x="${(x + 7).toFixed(1)}" y="${(y + 3).toFixed(1)}" fill="#e2e8f0" font-size="9.5">${escapeHtml(h.node.name)}</text>` : "");
      })
      .join("");
    $("map-caption").textContent = `Reachable from ${hits[0]?.node.name ?? from} within ${formatDurationMin(maxMin)}`;
    $("map-stage").innerHTML = baseMapSvg(dots);
  }
}

function renderHubs(): void {
  const k = Number($<HTMLInputElement>("hub-k").value);
  $("hub-k-lbl").textContent = `${k} hub${k === 1 ? "" : "s"}`;
  const res = optimizeWarehouseHubs(k);

  $("hub-summary").innerHTML = [
    ["AVG DISTANCE", `${res.weightedAvgDistanceKm} km`, "accent"],
    ["MAX DISTANCE", `${res.maxDistanceKm} km`, ""],
    ["≤ 150 KM POP", `${res.coverage150KmPct}%`, "gold"],
    ["≤ 300 KM POP", `${res.coverage300KmPct}%`, "accent"],
  ]
    .map(([label, v, c]) => `<div class="kpi ${c}"><span>${label}</span><strong>${v}</strong></div>`)
    .join("");

  $("hub-list").innerHTML = `<table><tr><th>Region Demand</th><th>Assigned Hub</th><th style="text-align:right">km</th></tr>` +
    res.assignments
      .map((a) => `<tr><td>${escapeHtml(a.demand.name)}</td><td><strong>${escapeHtml(a.assignedHub.name)}</strong></td><td class="num">${a.distanceKm}</td></tr>`)
      .join("") +
    `</table>`;

  if (regionsData.length > 0 && activeTab === "hubs") {
    const lines = res.assignments
      .map((a) => {
        const [x1, y1] = toSvg([a.demand.lon, a.demand.lat]);
        const [x2, y2] = toSvg([a.assignedHub.lon, a.assignedHub.lat]);
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#22d3ee" stroke-opacity="0.55" stroke-width="1.6"/>`;
      })
      .join("");
    const hubsSvg = res.selectedHubs
      .map((h) => {
        const [x, y] = toSvg([h.lon, h.lat]);
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="#d4af37" fill-opacity="0.3"/>` +
          `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.8" fill="#fef08a" stroke="#050a12" stroke-width="1.5"/>` +
          `<text x="${x + 9}" y="${y + 4}" fill="#fef08a" font-size="10.5" font-weight="800">${escapeHtml(h.name)}</text>`;
      })
      .join("");
    $("map-caption").textContent = `Optimal ${k}-Hub Warehouse Network (RGPH 2024 Pop-Weighted)`;
    $("map-stage").innerHTML = baseMapSvg(lines + hubsSvg);
  }
}

function renderGraph(): void {
  const a = $<HTMLSelectElement>("kg-from").value;
  const b = $<HTMLSelectElement>("kg-to").value;
  const path = findGraphPath(kg, a, b);
  $("kg-out").innerHTML = path
    ? `<strong>Shortest Relation Path (${path.length - 1} hops):</strong><br/>` +
      path
        .map((step, i) => `${i > 0 ? ` —<em>${escapeHtml(step.via ?? "")}</em>→ ` : ""}<strong>${escapeHtml(step.node.label)}</strong>`)
        .join("")
    : `No path connecting ${escapeHtml(a)} and ${escapeHtml(b)}.`;
}

async function boot(): Promise<void> {
  const maNodes = MOROCCO_TRANSPORT_NODES.filter((n) => !n.country);
  const optsHtml = maNodes.map((n) => `<option value="${n.id}">${escapeHtml(n.name)} (${escapeHtml(n.nameAr)})</option>`).join("");
  const allOptsHtml = MOROCCO_TRANSPORT_NODES.map((n) => `<option value="${n.id}">${escapeHtml(n.name)}</option>`).join("");
  $<HTMLSelectElement>("rt-from").innerHTML = allOptsHtml;
  $<HTMLSelectElement>("rt-to").innerHTML = allOptsHtml;
  $<HTMLSelectElement>("iso-from").innerHTML = optsHtml;
  $<HTMLSelectElement>("rt-from").value = "tanger";
  $<HTMLSelectElement>("rt-to").value = "dakhla";
  $<HTMLSelectElement>("iso-from").value = "casa";

  const kgOpts = [...kg.nodes.values()]
    .sort((a, b) => a.label.localeCompare(b.label))
    .map((n) => `<option value="${escapeHtml(n.id)}">[${n.kind}] ${escapeHtml(n.label)}</option>`)
    .join("");
  $<HTMLSelectElement>("kg-from").innerHTML = kgOpts;
  $<HTMLSelectElement>("kg-to").innerHTML = kgOpts;
  $<HTMLSelectElement>("kg-from").value = "edu:ensias";
  $<HTMLSelectElement>("kg-to").value = "nature:toubkal";

  $("urban-list").innerHTML = `<table><tr><th>City</th><th>Line</th><th>Termini</th><th style="text-align:right">km</th><th style="text-align:right">MAD</th></tr>` +
    MOROCCO_URBAN_LINES.map((l) => `<tr><td>${escapeHtml(l.city)}</td><td><span class="mode-badge" style="color:${l.colorHex}">${escapeHtml(l.line)}</span></td><td>${escapeHtml(l.termini[0])} ↔ ${escapeHtml(l.termini[1])}</td><td class="num">${l.lengthKm}</td><td class="num">${l.singleFareMad}</td></tr>`).join("") +
    `</table>`;

  const res = await fetch("/data/regions.geojson");
  const geo = (await res.json()) as { features: GeoFeat[] };
  regionsData = geo.features;
  computeBounds();

  document.querySelectorAll<HTMLButtonElement>(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab!;
      document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll<HTMLElement>(".pane").forEach((p) => (p.hidden = p.id !== `tab-${activeTab}`));
      if (activeTab === "route") renderRoute();
      else if (activeTab === "iso") renderIso();
      else if (activeTab === "hubs") renderHubs();
      else renderGraph();
    });
  });

  ["rt-from", "rt-to", "rt-obj", "rt-cls"].forEach((id) => $(id).addEventListener("change", renderRoute));
  ["iso-from", "iso-min"].forEach((id) => $(id).addEventListener("input", renderIso));
  $("hub-k").addEventListener("input", renderHubs);
  ["kg-from", "kg-to"].forEach((id) => $(id).addEventListener("change", renderGraph));

  $("rt-gpx").addEventListener("click", () => {
    if (lastRoute) downloadBlobSafe(`kharta-route-${lastRoute.origin.id}-${lastRoute.destination.id}.gpx`, routeToGpx(lastRoute), "application/gpx+xml");
  });
  $("rt-geo").addEventListener("click", () => {
    if (lastRoute) downloadBlobSafe(`kharta-route-${lastRoute.origin.id}-${lastRoute.destination.id}.geojson`, JSON.stringify(routeToGeoJson(lastRoute), null, 2), "application/geo+json");
  });

  renderRoute();
  renderIso();
  renderHubs();
  renderGraph();
}

boot().catch((err) => {
  console.error("[kharta:mobility]", err);
  $("map-stage").textContent = "Failed to load /data/regions.geojson. Start via npm run serve:all.";
});
