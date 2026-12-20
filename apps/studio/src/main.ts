import { decodeKhb, type KhbFeature, type KhbLayer, type LngLat, type ProjectionId } from "@kharta/core";
import { getTheme, renderSmallMultiplesSvg, renderSvg, type MapArc, type ThemeId } from "@kharta/renderer-svg";
import { isWebGL2Available, KhartaGL } from "@kharta/renderer-gl";
import { KhartaSearchIndex } from "@kharta/search/browser";
import { giniCoefficient, moransI } from "@kharta/spatial";
import { layerToKml, parseCsv } from "@kharta/formats";
import { buildRib, redactPII } from "@kharta/ma-standards";
import { omniLookup } from "@kharta/intel-lookup";
import type { GazetteerEntry } from "@kharta/data";
import { initStudioWorkbench } from "./panels.js";

const BACKBONE_ARCS: readonly MapArc[] = [
  { from: [-7.5898, 33.5731], to: [-5.8327, 35.7595], value: 900 },
  { from: [-7.5898, 33.5731], to: [-6.8498, 34.0209], value: 1200 },
  { from: [-7.5898, 33.5731], to: [-7.9811, 31.6295], value: 850 },
  { from: [-7.5898, 33.5731], to: [-9.5981, 30.4278], value: 650 },
  { from: [-7.5898, 33.5731], to: [-4.9998, 34.0331], value: 580 },
  { from: [-4.9998, 34.0331], to: [-1.9086, 34.6814], value: 390 },
  { from: [-9.5981, 30.4278], to: [-13.2033, 27.1536], value: 450 },
  { from: [-13.2033, 27.1536], to: [-15.9399, 23.7152], value: 380 },
  { from: [-7.9811, 31.6295], to: [-6.9063, 30.9189], value: 220 },
];

const DEMO_CSV = `city,orders
casa,14200
"dar lbida",3800
rabat,6950
tng,5400
kesh,7800
agadir,4900
fes,4300
meknes,2400
ojda,2100
l3ayoun,1850
da5la,1620
beni mellal,1900
errachidia,1150
guelmim,980
الدار البيضاء,2900
ⵎⵕⵕⴰⴽⵛ,1200`;

const MAJOR_CITY_CODES: ReadonlySet<string> = new Set([
  "06.141.01.0",  // Casablanca
  "04.421.01.0",  // Rabat
  "03.231.01.0",  // Fès
  "07.351.01.0",  // Marrakech
  "01.511.01.0",  // Tanger
  "09.001.01.01", // Agadir
  "03.061.01.01", // Meknès
  "02.411.01.23", // Oujda
  "01.571.01.11", // Tétouan
  "01.051.01.01", // Al Hoceima
  "02.381.01.05", // Nador
  "04.281.01.01", // Kénitra
  "05.091.01.01", // Béni Mellal
  "07.431.01.03", // Safi
  "08.201.01.05", // Errachidia
  "08.401.01.07", // Ouarzazate
  "10.261.01.03", // Guelmim
  "11.321.01.03", // Laâyoune
  "12.391.01.01", // Dakhla
]);

interface RegionIntelRow {
  code: string;
  name: { fr: string; ar: string };
  population2024: number;
  growthPct: number;
  unemploymentRate: number | null;
  illiteracyRate10Plus: number | null;
  localLanguages: Record<string, number>;
  amenities: Record<string, number>;
  economy: { businesses: number; jobs: number; founded2020Plus: number };
  housing: { dwellingsTotal: number; deficitRate: number };
}

type LabelLang = "both" | "fr" | "ar" | "zgh" | "off";

interface StudioState {
  layerName: "regions" | "provinces";
  theme: ThemeId;
  projection: ProjectionId;
  mode3D: boolean;
  showArcs: boolean;
  showBorders: boolean;
  showCities: boolean;
  autoOrbit: boolean;
  labelLang: LabelLang;
  metricKey: string;
  metricLabel: string;
  isCsvActive: boolean;
  values: Record<string, number>;
}

const state: StudioState = {
  layerName: "regions",
  theme: "zellige",
  projection: "albers-morocco",
  mode3D: false,
  showArcs: true,
  showBorders: true,
  showCities: true,
  autoOrbit: false,
  labelLang: "both",
  metricKey: "population2024",
  metricLabel: "Population 2024",
  isCsvActive: false,
  values: {},
};

const layers: Partial<Record<"regions" | "provinces", KhbLayer>> = {};
let regionIntel: RegionIntelRow[] = [];
let majorCities: GazetteerEntry[] = [];
let adjacency: { regions: Record<string, string[]>; provinces: Record<string, string[]> } = { regions: {}, provinces: {} };
let searchIndex: KhartaSearchIndex | null = null;
let gl: KhartaGL | null = null;
let toastTimer: number | null = null;
let cmdSelectedIndex = 0;

// Cached DOM label nodes so 60 FPS pan/zoom updates only style.left/top (zero GC churn)
const regionLabelNodes = new Map<string, { el: HTMLDivElement; feat: KhbFeature; coord: LngLat }>();
const cityLabelNodes = new Map<string, { el: HTMLDivElement; entry: GazetteerEntry; coord: LngLat }>();

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const CIVIL_PLATE_RE = /^(\d{1,6})\s*([|/\\-])\s*([أابدهوحطيABDHTWY])\s*([|/\\-])\s*(\d{1,2})$/;
function formatBidiText(s: string): string {
  const m = CIVIL_PLATE_RE.exec(s.trim());
  if (m) {
    const sep = m[2] === "|" ? " | " : escapeHtml(m[2]!);
    return `<bdi dir="ltr" style="display:inline-flex;align-items:center;gap:2px;unicode-bidi:isolate"><span>${escapeHtml(m[1]!)}</span><span>${sep}</span><bdi dir="rtl">${escapeHtml(m[3]!)}</bdi><span>${sep}</span><span>${escapeHtml(m[5]!)}</span></bdi>`;
  }
  return escapeHtml(s);
}

const CITY_PRIORITY: Readonly<Record<string, number>> = {
  Casablanca: 100,
  Rabat: 95,
  Marrakech: 92,
  Fès: 90,
  Tanger: 88,
  Agadir: 85,
  Oujda: 82,
  Laâyoune: 80,
  Dakhla: 78,
  Meknès: 75,
  Tétouan: 72,
  Nador: 70,
  Kénitra: 68,
  "Béni Mellal": 66,
  Safi: 64,
  "Al Hoceima": 62,
  Errachidia: 60,
  Ouarzazate: 58,
  Guelmim: 56,
};

const REGION_LABEL_NUDGE: Readonly<Record<string, [number, number]>> = {
  "01": [0, -14],
  "02": [14, -4],
  "03": [14, 2],
  "04": [-26, -8],
  "05": [16, 6],
  "06": [-30, 8],
  "07": [-18, 6],
  "08": [20, 10],
  "09": [-12, 8],
  "10": [-4, 4],
  "11": [0, -4],
  "12": [0, 0],
};

function normLabelKey(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function toast(msg: string): void {
  const el = $("toast");
  el.textContent = msg;
  el.hidden = false;
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { el.hidden = true; }, 2600);
}

function isPercentMetric(key: string): boolean {
  return !state.isCsvActive && /Pct|Rate|darija|tachelhit|tamazight|tarifit|hassania|runningWater/.test(key);
}

function formatMetricVal(val: number): string {
  if (!Number.isFinite(val)) return "—";
  const pct = isPercentMetric(state.metricKey);
  if (pct) return `${val.toFixed(1)}%`;
  if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(2)}M`;
  if (Math.abs(val) >= 10_000) return `${(val / 1_000).toFixed(1)}k`;
  return Number.isInteger(val) ? val.toLocaleString() : val.toFixed(1);
}

function shortRegionFr(fr: string): string {
  const map: Record<string, string> = {
    "Tanger-Tétouan-Al Hoceima": "Tanger-Tétouan",
    "L'Oriental": "Oriental",
    "Oriental": "Oriental",
    "Fès-Meknès": "Fès-Meknès",
    "Rabat-Salé-Kénitra": "Rabat-Salé",
    "Béni Mellal-Khénifra": "Béni Mellal",
    "Casablanca-Settat": "Casablanca",
    "Marrakech-Safi": "Marrakech",
    "Drâa-Tafilalet": "Drâa-Tafilalet",
    "Souss-Massa": "Souss-Massa",
    "Guelmim-Oued Noun": "Guelmim",
    "Laâyoune-Sakia El Hamra": "Laâyoune",
    "Dakhla-Oued Ed-Dahab": "Dakhla",
  };
  return map[fr] ?? fr.split("-")[0]!;
}

/** Sync EVERY UI surface variable (glass, text, bars, legend, borders, labels) with selected map theme. */
function applyThemeCss(themeId: ThemeId): void {
  const t = getTheme(themeId);
  const root = document.documentElement.style;
  const isLight = themeId === "light" || themeId === "print";
  document.body.classList.toggle("theme-light", isLight);

  root.setProperty("--bg", t.background);
  root.setProperty("--glass", isLight ? "rgba(255, 255, 255, 0.84)" : `${t.background}cc`);
  root.setProperty("--surface-solid", isLight ? "rgba(255, 255, 255, 0.98)" : t.backgroundAccent);
  root.setProperty("--surface-card", isLight ? "rgba(241, 245, 249, 0.9)" : `${t.landFill}cc`);
  root.setProperty("--border-soft", isLight ? "rgba(15, 23, 42, 0.16)" : `${t.stroke}99`);
  root.setProperty("--text", t.labelColor);
  root.setProperty("--muted", t.mutedText);
  root.setProperty("--accent", t.landHover);
  root.setProperty("--accent-bg", isLight ? "rgba(15, 118, 110, 0.12)" : `${t.landHover}2b`);
  root.setProperty("--accent-ink", isLight ? "#0f766e" : t.labelColor);
  root.setProperty("--bar-grad", `linear-gradient(90deg, ${t.ramp[1]}, ${t.ramp[3]}, ${t.ramp[5]})`);
  root.setProperty("--label-bg", isLight ? "rgba(255, 255, 255, 0.86)" : `${t.background}cc`);
  root.setProperty("--label-text", t.labelColor);
  root.setProperty("--label-sub", t.arcColor);
  root.setProperty("--pin-color", t.markerColor);
  root.setProperty("--track", isLight ? "rgba(15, 23, 42, 0.12)" : "rgba(148, 163, 184, 0.2)");

  const rampEl = $("legend-ramp");
  rampEl.style.background = `linear-gradient(90deg, ${t.ramp.join(", ")})`;
  $("legend-theme-tag").textContent = t.name;
}

function updateLegend(): void {
  const nums = Object.values(state.values).filter((v) => Number.isFinite(v));
  const min = nums.length ? Math.min(...nums) : 0;
  const max = nums.length ? Math.max(...nums) : 0;
  const mid = (min + max) / 2;
  $("legend-title").textContent = state.metricLabel;
  $("legend-min").textContent = nums.length ? formatMetricVal(min) : "—";
  $("legend-mid").textContent = nums.length ? formatMetricVal(mid) : "—";
  $("legend-max").textContent = nums.length ? formatMetricVal(max) : "—";
}

function rebuildLabelNodes(): void {
  const host = $("label-layer");
  host.innerHTML = "";
  regionLabelNodes.clear();
  cityLabelNodes.clear();

  const layer = layers[state.layerName];
  if (!layer) return;

  for (const feat of layer.features) {
    if (!feat.meta.centroid) continue;
    const el = document.createElement("div");
    el.className = "map-lbl";
    el.addEventListener("click", (ev) => {
      ev.stopPropagation();
      updateInspector(feat);
      if (feat.meta.centroid && gl) gl.focusCoord(feat.meta.centroid, state.layerName === "regions" ? 1.85 : 1.15);
    });
    host.appendChild(el);
    regionLabelNodes.set(feat.meta.code, { el, feat, coord: feat.meta.centroid });
  }

  for (const entry of majorCities) {
    if (!entry.centroid) continue;
    const el = document.createElement("div");
    el.className = "map-city";
    el.innerHTML = `<span class="dot"></span><span class="cname"></span>`;
    el.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (entry.centroid && gl) gl.focusCoord(entry.centroid, 1.35);
      toast(`${entry.fr} · ${entry.ar}`);
    });
    host.appendChild(el);
    cityLabelNodes.set(entry.code, { el, entry, coord: entry.centroid });
  }

  syncLabelText();
  positionLabels();
}

function syncLabelText(): void {
  for (const { el, feat } of regionLabelNodes.values()) {
    const fr = shortRegionFr(feat.meta.name.fr);
    const ar = feat.meta.name.ar;
    const zgh = feat.meta.name.zgh ?? fr;
    if (state.labelLang === "off") {
      el.hidden = true;
    } else if (state.labelLang === "fr") {
      el.hidden = false;
      el.textContent = fr;
    } else if (state.labelLang === "ar") {
      el.hidden = false;
      el.setAttribute("dir", "rtl");
      el.textContent = ar;
    } else if (state.labelLang === "zgh") {
      el.hidden = false;
      el.setAttribute("dir", "ltr");
      el.textContent = zgh;
    } else {
      el.hidden = false;
      el.setAttribute("dir", "ltr");
      el.innerHTML = `${escapeHtml(fr)}<span class="sub" dir="rtl">${escapeHtml(ar)}</span>`;
    }
  }

  for (const { el, entry } of cityLabelNodes.values()) {
    const nameEl = el.querySelector(".cname");
    if (!nameEl) continue;
    if (state.labelLang === "ar") {
      nameEl.setAttribute("dir", "rtl");
      nameEl.textContent = entry.ar;
    } else if (state.labelLang === "zgh") {
      nameEl.setAttribute("dir", "ltr");
      nameEl.textContent = entry.zgh ?? entry.fr;
    } else if (state.labelLang === "both") {
      nameEl.setAttribute("dir", "ltr");
      nameEl.innerHTML = `${escapeHtml(entry.fr)} <bdi dir="rtl" style="opacity:.82">${escapeHtml(entry.ar)}</bdi>`;
    } else {
      nameEl.setAttribute("dir", "ltr");
      nameEl.textContent = entry.fr;
    }
  }
}

function positionLabels(): void {
  if (!gl) return;
  const occupied: Array<{ x0: number; y0: number; x1: number; y1: number }> = [];
  const dist = gl.getDistance();
  const isProv = state.layerName === "provinces";
  const showRegionLayer = state.labelLang !== "off" && (!isProv || dist < 2.2);
  const placedRegionNames = new Set<string>();

  const tryPlace = (
    cx: number,
    cy: number,
    bw: number,
    bh: number,
    offsets: ReadonlyArray<[number, number]>
  ): { x: number; y: number } | null => {
    for (const [ox, oy] of offsets) {
      const px = cx + ox;
      const py = cy + oy;
      const box = { x0: px - bw / 2, y0: py - bh / 2, x1: px + bw / 2, y1: py + bh / 2 };
      const hit = occupied.some((o) => box.x0 < o.x1 && box.x1 > o.x0 && box.y0 < o.y1 && box.y1 > o.y0);
      if (!hit) {
        occupied.push(box);
        return { x: px, y: py };
      }
    }
    return null;
  };

  // In provinces + zoomed out / 3D mode, prioritize major Moroccan hub cities FIRST so Casa/Rabat/Fès/Tanger/Oujda stay visible
  const placeCities = () => {
    const sortedCities = [...cityLabelNodes.values()].sort(
      (a, b) => (CITY_PRIORITY[b.entry.fr] ?? 10) - (CITY_PRIORITY[a.entry.fr] ?? 10)
    );
    for (const c of sortedCities) {
      if (!state.showCities || state.labelLang === "off") {
        c.el.style.display = "none";
        continue;
      }
      if (!isProv && placedRegionNames.has(normLabelKey(c.entry.fr))) {
        c.el.style.display = "none";
        continue;
      }
      const p = gl!.projectToScreen(c.coord, isProv ? 0.35 : 0.2);
      if (!p || !p.visible) {
        c.el.style.display = "none";
        continue;
      }
      const bw = state.labelLang === "both" ? 96 : 62;
      const pos = tryPlace(
        p.x + bw * 0.45,
        p.y,
        bw,
        14,
        [
          [0, 0],
          [0, -13],
          [0, 13],
          [12, -8],
        ]
      );
      if (!pos && dist > 2.0 && (CITY_PRIORITY[c.entry.fr] ?? 0) < 75) {
        c.el.style.display = "none";
        continue;
      }
      const finalX = pos ? pos.x - bw * 0.45 : p.x;
      const finalY = pos ? pos.y : p.y;
      c.el.style.display = "inline-flex";
      c.el.style.left = `${finalX.toFixed(1)}px`;
      c.el.style.top = `${finalY.toFixed(1)}px`;
    }
  };

  const placeRegions = () => {
    const items = [...regionLabelNodes.values()].sort(
      (a, b) => (b.feat.meta.population2024 ?? 0) - (a.feat.meta.population2024 ?? 0)
    );
    for (const item of items) {
      if (!showRegionLayer) {
        item.el.style.display = "none";
        continue;
      }
      const zNorm = gl!.getFeatureHeightNorm(item.feat.meta.code);
      const p = gl!.projectToScreen(item.coord, zNorm);
      if (!p || !p.visible) {
        item.el.style.display = "none";
        continue;
      }
      const nudge = !isProv ? REGION_LABEL_NUDGE[item.feat.meta.code] ?? [0, 0] : [0, 0];
      const bw = isProv ? 60 : state.labelLang === "both" ? 66 : 56;
      const bh = state.labelLang === "both" ? 21 : 13;
      const offsets: ReadonlyArray<[number, number]> = isProv
        ? [[0, 0]]
        : [
            [nudge[0], nudge[1]],
            [0, 0],
            [0, -18],
            [0, 18],
            [30, -8],
            [-30, -8],
            [32, 12],
            [-32, 12],
            [0, -32],
            [0, 32],
          ];
      const pos = tryPlace(p.x, p.y, bw, bh, offsets);
      if (!pos && isProv) {
        item.el.style.display = "none";
        continue;
      }
      const fx = pos ? pos.x : p.x + nudge[0];
      const fy = pos ? pos.y : p.y + nudge[1];
      item.el.style.display = "block";
      item.el.style.left = `${fx.toFixed(1)}px`;
      item.el.style.top = `${fy.toFixed(1)}px`;
      const shortFr = shortRegionFr(item.feat.meta.name.fr);
      placedRegionNames.add(normLabelKey(shortFr));
      for (const part of shortFr.split("-")) {
        if (part.trim()) placedRegionNames.add(normLabelKey(part));
      }
    }
  };

  if (isProv) {
    placeCities();
    placeRegions();
  } else {
    placeRegions();
    placeCities();
  }
}

function metricValueForRegion(r: RegionIntelRow, key: string): number {
  switch (key) {
    case "population2024": return r.population2024;
    case "growthPct": return r.growthPct;
    case "businesses": return r.economy.businesses;
    case "jobs": return r.economy.jobs;
    case "founded2020Plus": return r.economy.founded2020Plus;
    case "unemploymentRate": return r.unemploymentRate ?? 0;
    case "illiteracyRate10Plus": return r.illiteracyRate10Plus ?? 0;
    case "deficitRate": return r.housing.deficitRate;
    case "darija": return r.localLanguages.darija ?? 0;
    case "tachelhit": return r.localLanguages.tachelhit ?? 0;
    case "tamazight": return r.localLanguages.tamazight ?? 0;
    case "tarifit": return r.localLanguages.tarifit ?? 0;
    case "hassania": return r.localLanguages.hassania ?? 0;
    case "runningWater": return r.amenities.runningWater ?? 0;
    default: return r.population2024;
  }
}

function defaultValuesForLayer(layer: KhbLayer): Record<string, number> {
  const out: Record<string, number> = {};
  if (layer.level === "region" && regionIntel.length > 0) {
    for (const r of regionIntel) out[r.code] = metricValueForRegion(r, state.metricKey);
    return out;
  }
  for (const f of layer.features) {
    if (f.meta.population2024 !== undefined) out[f.meta.code] = f.meta.population2024;
  }
  return out;
}

function updateAnalytics(): void {
  const layer = layers[state.layerName];
  if (!layer) return;
  const vals = layer.features.map((f) => state.values[f.meta.code] ?? 0).filter((v) => v >= 0);
  const gini = giniCoefficient(vals);
  const adj = state.layerName === "regions" ? adjacency.regions : adjacency.provinces;
  const moran = moransI(state.values, adj);

  $("kpi-gini").textContent = gini.toFixed(3);
  $("kpi-moran").textContent = moran.moranI.toFixed(3);
  $("kpi-pattern").textContent = moran.interpretation.toUpperCase();

  const sorted = [...layer.features]
    .map((f) => ({ name: shortRegionFr(f.meta.name.fr), val: state.values[f.meta.code] ?? 0 }))
    .sort((a, b) => b.val - a.val)
    .slice(0, 5);
  const maxV = Math.max(1e-6, ...sorted.map((s) => Math.abs(s.val)));
  const bars = $("an-bars");
  bars.innerHTML = "";
  for (const s of sorted) {
    const pct = Math.min(100, Math.max(4, (Math.abs(s.val) / maxV) * 100));
    const row = document.createElement("div");
    row.className = "an-bar-row";
    row.innerHTML =
      `<div class="an-bar-top"><span>${escapeHtml(s.name)}</span><strong>${escapeHtml(formatMetricVal(s.val))}</strong></div>` +
      `<div class="an-bar-track"><div class="an-bar-fill" style="width:${pct.toFixed(1)}%"></div></div>`;
    bars.appendChild(row);
  }
  updateLegend();
}

function updateInspector(f: KhbFeature | null): void {
  if (!f) {
    $("ins-code").textContent = "CLICK OR HOVER A REGION";
    $("ins-fr").textContent = "Royaume du Maroc";
    $("ins-ar").textContent = "المملكة المغربية";
    $("ins-zgh").textContent = "ⵜⴰⴳⵍⴷⵉⵜ ⵏ ⵍⵎⵖⵔⵉⴱ";
    $("ins-pop").textContent = "36,828,330";
    $("ins-area").textContent = "683,750 km²";
    $("ins-density").textContent = "53.9 /km²";
    $("ins-metric").textContent = state.metricLabel;
    return;
  }
  $("ins-code").textContent = `HCP ${f.meta.code} · ${state.layerName.toUpperCase()}`;
  $("ins-fr").textContent = f.meta.name.fr;
  $("ins-ar").textContent = f.meta.name.ar;
  $("ins-zgh").textContent = f.meta.name.zgh ?? "";
  $("ins-pop").textContent = (f.meta.population2024 ?? 0).toLocaleString();
  $("ins-area").textContent = `${(f.meta.areaKm2 ?? 0).toLocaleString()} km²`;
  $("ins-density").textContent = `${(f.meta.density ?? 0).toLocaleString()} /km²`;
  const val = state.values[f.meta.code];
  $("ins-metric").textContent = val !== undefined ? formatMetricVal(val) : "—";
}

function syncRenderer(): void {
  applyThemeCss(state.theme);
  const layer = layers[state.layerName];
  if (!layer) return;

  if (gl) {
    gl.setTheme(state.theme);
    gl.setProjection(state.projection);
    gl.setValues(state.values, "jenks");
    gl.setArcs(state.showArcs ? BACKBONE_ARCS : []);
    gl.setShowBorders(state.showBorders);
    gl.setAutoOrbit(state.autoOrbit);
    positionLabels();
  } else {
    const svgBox = $("svg-fallback");
    svgBox.hidden = false;
    $("label-layer").hidden = true;
    svgBox.innerHTML = renderSvg(layer, {
      width: window.innerWidth,
      height: window.innerHeight,
      theme: state.theme,
      projection: state.projection,
      values: state.values,
      showLabels: state.labelLang !== "off" && state.layerName === "regions",
      labelLang: state.labelLang === "ar" ? "ar" : state.labelLang === "zgh" ? "zgh" : "fr",
      arcs: state.showArcs ? BACKBONE_ARCS : [],
      title: "Kharta Studio",
      subtitle: `${state.layerName} · ${state.metricLabel}`,
    });
  }
  updateAnalytics();
  updateInspector(null);
}

function syncModeButtons(is3D: boolean): void {
  state.mode3D = is3D;
  document.querySelectorAll<HTMLButtonElement>("#mode-group .seg").forEach((b) => {
    b.classList.toggle("active", (b.dataset.mode === "3d") === is3D);
  });
  const slider = $<HTMLInputElement>("tilt-slider");
  slider.value = is3D ? "41" : "0";
}

async function fetchLayer(name: "regions" | "provinces"): Promise<KhbLayer> {
  const cached = layers[name];
  if (cached) return cached;
  const res = await fetch(`/data/${name}.lod1.khb`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const layer = decodeKhb(new Uint8Array(await res.arrayBuffer()));
  layers[name] = layer;
  return layer;
}

function applyCsvText(csvText: string): void {
  if (!searchIndex) return;
  const parsed = parseCsv(csvText);
  if (parsed.headers.length === 0 || parsed.rows.length === 0) {
    toast("CSV needs a header and at least 1 data row.");
    return;
  }
  const lower = parsed.headers.map((h) => h.trim().toLowerCase());
  const cityIdx = Math.max(0, lower.findIndex((h) => /city|ville|region|province|place|commune|المدينة/.test(h)));
  const valIdx = Math.max(parsed.headers.length > 1 ? 1 : 0, lower.findIndex((h) => /val|order|count|sales|total|pop|metric|amount/.test(h)));
  const cityCol = parsed.headers[cityIdx]!;
  const valCol = parsed.headers[valIdx]!;

  const agg: Record<string, number> = {};
  let matched = 0;
  let total = 0;
  for (const row of parsed.rows) {
    const place = (row[cityCol] ?? "").trim();
    const num = Number((row[valCol] ?? "").replace(/[^\d.-]/g, ""));
    if (!place || !Number.isFinite(num)) continue;
    total++;
    const hit = searchIndex.search(place, { limit: 1, minScore: 0.48 })[0];
    if (!hit) continue;
    matched++;
    const key =
      state.layerName === "regions"
        ? (hit.entry.parentRegion ?? hit.entry.code.slice(0, 2))
        : (hit.entry.parentProvince ?? hit.entry.code);
    agg[key] = (agg[key] ?? 0) + num;
  }

  state.values = agg;
  state.isCsvActive = true;
  state.metricLabel = "Uploaded CSV";
  $("ins-csv-note").textContent = `Mapped ${matched}/${total} rows locally (0 bytes uploaded).`;
  $("btn-clear-csv").hidden = false;
  syncRenderer();
  toast(`Mapped ${matched}/${total} CSV rows locally`);
}

function downloadBlob(name: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

let currentHits: ReturnType<KhartaSearchIndex["search"]> = [];
function renderSearchResults(q: string): void {
  const box = $("cmd-results");
  if (!searchIndex) return;
  currentHits = searchIndex.search(q.trim() || "casa", { limit: 10 });
  cmdSelectedIndex = 0;
  box.innerHTML = "";
  if (currentHits.length === 0) {
    box.innerHTML = `<div class="ma-empty" style="margin:12px">No Moroccan match found. Try another spelling, Arabic, Tifinagh, or postcode.</div>`;
    return;
  }
  currentHits.forEach((h, i) => {
    const row = document.createElement("div");
    row.className = `cmd-item${i === 0 ? " selected" : ""}`;
    row.innerHTML =
      `<div class="cmd-item-main">` +
      `<strong>${escapeHtml(h.entry.fr)}</strong> <span style="color:var(--muted)">${escapeHtml(h.entry.ar)}</span>` +
      `<div class="cmd-item-sub">${escapeHtml(h.entry.level)} · HCP ${escapeHtml(h.entry.code)}${h.entry.zgh ? ` · ${escapeHtml(h.entry.zgh)}` : ""}</div>` +
      `</div>` +
      `<span class="cmd-badge">${escapeHtml(h.matchKind)} ${(h.score * 100).toFixed(0)}%</span>`;
    row.addEventListener("click", () => focusHit(h));
    box.appendChild(row);
  });
}

function focusHit(h: ReturnType<KhartaSearchIndex["search"]>[number]): void {
  if (h.entry.centroid && gl) gl.focusCoord(h.entry.centroid, 1.35);
  $("cmd-modal").hidden = true;
  toast(`Focused ${h.entry.fr} (${h.entry.ar})`);
}

async function boot(): Promise<void> {
  applyThemeCss(state.theme);
  const [regLayer, gazRes, adjRes, intelRes] = await Promise.all([
    fetchLayer("regions"),
    fetch("/data/gazetteer.json"),
    fetch("/data/adjacency.json"),
    fetch("/intel/regions-intel.json"),
  ]);
  const gaz = (await gazRes.json()) as GazetteerEntry[];
  adjacency = await adjRes.json();
  regionIntel = await intelRes.json();
  majorCities = gaz.filter((g) => g.level === "commune" && MAJOR_CITY_CODES.has(g.code));
  searchIndex = new KhartaSearchIndex(gaz);
  state.values = defaultValuesForLayer(regLayer);

  const canvas = $("gl-canvas");
  if (isWebGL2Available()) {
    gl = new KhartaGL({
      canvas,
      layer: regLayer,
      theme: state.theme,
      projection: state.projection,
      values: state.values,
      scaleMode: "jenks",
      arcs: BACKBONE_ARCS,
      extrusion: 0,
      onHover: updateInspector,
      onClick: (feat) => {
        updateInspector(feat);
        if (feat?.meta.centroid) gl?.focusCoord(feat.meta.centroid, state.layerName === "regions" ? 1.85 : 1.2);
      },
      onViewChange: positionLabels,
    });
  } else {
    canvas.hidden = true;
  }

  rebuildLabelNodes();
  syncRenderer();

  // 2D / 3D + Tilt Slider
  document.querySelectorAll<HTMLButtonElement>("#mode-group .seg").forEach((btn) => {
    btn.addEventListener("click", () => {
      const is3D = btn.dataset.mode === "3d";
      syncModeButtons(is3D);
      if (!is3D) {
        state.autoOrbit = false;
        $("btn-orbit").classList.remove("active");
      }
      gl?.setMode3D(is3D);
      syncRenderer();
    });
  });

  $("tilt-slider").addEventListener("input", (e) => {
    const deg = Number((e.target as HTMLInputElement).value);
    const rad = (deg * Math.PI) / 180;
    gl?.setPitch(rad);
    const is3D = deg >= 6;
    state.mode3D = is3D;
    document.querySelectorAll<HTMLButtonElement>("#mode-group .seg").forEach((b) => {
      b.classList.toggle("active", (b.dataset.mode === "3d") === is3D);
    });
  });

  // Regions / Provinces switcher (auto-syncs metric dropdown so it never misleads)
  document.querySelectorAll<HTMLButtonElement>("#layer-group .seg").forEach((btn) => {
    btn.addEventListener("click", async () => {
      document.querySelectorAll("#layer-group .seg").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.layerName = btn.dataset.layer as "regions" | "provinces";
      const sel = $<HTMLSelectElement>("metric-select");
      const isProv = state.layerName === "provinces";
      Array.from(sel.options).forEach((opt) => {
        if (opt.value !== "population2024") opt.disabled = isProv;
      });
      if (isProv) {
        sel.value = "population2024";
        state.metricKey = "population2024";
        state.metricLabel = "Population 2024";
        state.isCsvActive = false;
        $("btn-clear-csv").hidden = true;
      }
      const layer = await fetchLayer(state.layerName);
      state.values = defaultValuesForLayer(layer);
      gl?.setLayer(layer, state.values);
      rebuildLabelNodes();
      syncRenderer();
    });
  });

  // Theme swatches (updates map, borders, arcs, legend, sidebar bars, and glass UI)
  document.querySelectorAll<HTMLButtonElement>("#theme-group .swatch").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#theme-group .swatch").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.theme = btn.dataset.theme as ThemeId;
      syncRenderer();
      workbench.syncTheme();
    });
  });

  // Label language selector & City pins toggle
  $("lang-select").addEventListener("change", (e) => {
    state.labelLang = (e.target as HTMLSelectElement).value as LabelLang;
    syncLabelText();
    positionLabels();
    if (!gl) syncRenderer();
  });
  $("btn-cities").addEventListener("click", (e) => {
    state.showCities = !state.showCities;
    (e.target as HTMLElement).classList.toggle("active", state.showCities);
    positionLabels();
  });

  $("metric-select").addEventListener("change", (e) => {
    const sel = e.target as HTMLSelectElement;
    state.metricKey = sel.value;
    state.metricLabel = sel.options[sel.selectedIndex]?.text ?? sel.value;
    state.isCsvActive = false;
    $("btn-clear-csv").hidden = true;
    const layer = layers[state.layerName];
    if (layer && state.layerName === "regions") {
      state.values = defaultValuesForLayer(layer);
      syncRenderer();
    }
  });

  $("proj-select").addEventListener("change", (e) => {
    state.projection = (e.target as HTMLSelectElement).value as ProjectionId;
    syncRenderer();
  });

  $("btn-orbit").addEventListener("click", (e) => {
    state.autoOrbit = !state.autoOrbit;
    if (state.autoOrbit) {
      syncModeButtons(true);
      gl?.setMode3D(true);
    }
    (e.target as HTMLElement).classList.toggle("active", state.autoOrbit);
    syncRenderer();
  });

  $("btn-borders").addEventListener("click", (e) => {
    state.showBorders = !state.showBorders;
    (e.target as HTMLElement).classList.toggle("active", state.showBorders);
    syncRenderer();
  });

  $("btn-arcs").addEventListener("click", (e) => {
    state.showArcs = !state.showArcs;
    (e.target as HTMLElement).classList.toggle("active", state.showArcs);
    syncRenderer();
  });

  // Floating Easy Camera Controls
  $("ctrl-zoom-in").addEventListener("click", () => gl?.zoomBy(0.76));
  $("ctrl-zoom-out").addEventListener("click", () => gl?.zoomBy(1.32));
  $("ctrl-fit").addEventListener("click", () => {
    state.autoOrbit = false;
    $("btn-orbit").classList.remove("active");
    gl?.resetCamera();
  });
  $("ctrl-up").addEventListener("click", () => gl?.panByNormalized(0, 1));
  $("ctrl-down").addEventListener("click", () => gl?.panByNormalized(0, -1));
  $("ctrl-left").addEventListener("click", () => gl?.panByNormalized(-1, 0));
  $("ctrl-right").addEventListener("click", () => gl?.panByNormalized(1, 0));

  $("btn-sample-csv").addEventListener("click", () => applyCsvText(DEMO_CSV));
  $("btn-clear-csv").addEventListener("click", () => {
    state.isCsvActive = false;
    $("btn-clear-csv").hidden = true;
    const sel = $<HTMLSelectElement>("metric-select");
    state.metricKey = sel.value;
    state.metricLabel = sel.selectedOptions[0]?.text ?? "Population 2024";
    const layer = layers[state.layerName];
    if (layer) state.values = defaultValuesForLayer(layer);
    $("ins-csv-note").textContent = "Tip: drop a CSV (city, value) anywhere to map it locally.";
    syncRenderer();
    toast("Restored RGPH 2024 data");
  });

  // Export dropdown menu
  const expMenu = $("export-menu");
  $("btn-export-menu").addEventListener("click", (e) => {
    e.stopPropagation();
    expMenu.hidden = !expMenu.hidden;
  });
  window.addEventListener("click", () => { expMenu.hidden = true; });
  expMenu.addEventListener("click", () => { expMenu.hidden = true; });

  $("btn-export-png").addEventListener("click", () => {
    if (!gl) { toast("PNG requires WebGL2; use SVG export."); return; }
    const a = document.createElement("a");
    a.href = gl.toDataURL();
    a.download = `kharta-${state.layerName}-${state.theme}.png`;
    a.click();
    toast("Exported PNG frame");
  });

  $("btn-export-svg").addEventListener("click", () => {
    const layer = layers[state.layerName];
    if (!layer) return;
    const svg = renderSvg(layer, {
      theme: state.theme,
      projection: state.projection,
      values: state.values,
      showLabels: state.labelLang !== "off" && state.layerName === "regions",
      labelLang: state.labelLang === "ar" ? "ar" : state.labelLang === "zgh" ? "zgh" : "fr",
      arcs: state.showArcs ? BACKBONE_ARCS : [],
      title: `Morocco — ${state.metricLabel}`,
      subtitle: `RGPH 2024 · Kharta`,
    });
    downloadBlob(`kharta-${state.layerName}-${state.theme}.svg`, new Blob([svg], { type: "image/svg+xml" }));
    toast("Exported vector SVG");
  });

  $("btn-export-kml").addEventListener("click", () => {
    const layer = layers[state.layerName];
    if (!layer) return;
    const kml = layerToKml(layer, { name: `Kharta Morocco — ${state.metricLabel}` });
    downloadBlob(`kharta-${state.layerName}.kml`, new Blob([kml], { type: "application/vnd.google-earth.kml+xml" }));
    toast("Exported Google Earth KML");
  });

  $("btn-poster").addEventListener("click", () => {
    const reg = layers.regions;
    if (!reg || regionIntel.length === 0) return;
    const mapOf = (k: string) => Object.fromEntries(regionIntel.map((r) => [r.code, metricValueForRegion(r, k)]));
    const svg = renderSmallMultiplesSvg(
      reg,
      [
        { title: "Growth 2014→2024 (%)", values: mapOf("growthPct"), theme: "obsidian" },
        { title: "Businesses (2024)", values: mapOf("businesses"), theme: "zellige" },
        { title: "Darija Speakers (%)", values: mapOf("darija"), theme: "atlas" },
        { title: "Tachelhit (%)", values: mapOf("tachelhit"), theme: "sahara" },
        { title: "Tarifit (%)", values: mapOf("tarifit"), theme: "obsidian" },
        { title: "Hassaniya (%)", values: mapOf("hassania"), theme: "zellige" },
      ],
      { cols: 3 }
    );
    downloadBlob("kharta-morocco-rgph2024-poster.svg", new Blob([svg], { type: "image/svg+xml" }));
    toast("Exported 6-panel RGPH 2024 Poster SVG");
  });

  $("btn-copy-react").addEventListener("click", async () => {
    const snippet = `import { createKhartaMapComponent } from "@kharta/react";
import { loadRegions } from "@kharta/data";

const KhartaMap = createKhartaMapComponent(React);
const regions = await loadRegions(1);

export default () => (
  <KhartaMap
    layer={regions}
    theme="${state.theme}"
    projection="${state.projection}"
    mode="${state.mode3D ? "webgl3d" : "webgl2d"}"
    showLabels
  />
);`;
    try {
      await navigator.clipboard.writeText(snippet);
      toast("Copied <KhartaMap /> React snippet");
    } catch {
      toast("Clipboard blocked — allow clipboard permissions");
    }
  });

  // Command palette (Ctrl+K) with ↑/↓/Enter navigation
  const openCmd = () => {
    $("cmd-modal").hidden = false;
    const input = $<HTMLInputElement>("cmd-input");
    input.value = "";
    renderSearchResults("");
    window.setTimeout(() => input.focus(), 10);
  };
  $("cmd-trigger").addEventListener("click", openCmd);
  $("cmd-input").addEventListener("input", (e) => renderSearchResults((e.target as HTMLInputElement).value));
  $("cmd-input").addEventListener("keydown", (e) => {
    const items = Array.from(document.querySelectorAll<HTMLElement>("#cmd-results .cmd-item"));
    if (items.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      cmdSelectedIndex = (cmdSelectedIndex + 1) % items.length;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      cmdSelectedIndex = (cmdSelectedIndex - 1 + items.length) % items.length;
    } else if (e.key === "Enter" && currentHits[cmdSelectedIndex]) {
      e.preventDefault();
      focusHit(currentHits[cmdSelectedIndex]!);
      return;
    } else {
      return;
    }
    items.forEach((el, i) => el.classList.toggle("selected", i === cmdSelectedIndex));
    items[cmdSelectedIndex]?.scrollIntoView({ block: "nearest" });
  });
  $("cmd-modal").addEventListener("click", (e) => {
    if (e.target === $("cmd-modal")) $("cmd-modal").hidden = true;
  });

  // Moroccan Omni-Lookup & Privacy Checker modal powered by @kharta/intel-lookup (zero raw JSON)
  const renderMaResults = (raw: string) => {
    const out = $("ma-results");
    const text = raw.trim();
    if (!text) {
      out.innerHTML = `<div class="ma-empty">Try any phone (0661… IAM / 0663… Orange / 0700… Inwi), plate (12345-أ-26), CNIE, RIB, IBAN, ICE, bank, airport (CMN), or university (UM5).</div>`;
      return;
    }

    const res = omniLookup(text);
    const pii = redactPII(text);
    const cards: string[] = [];

    if (res.cards.length > 0) {
      cards.push(
        `<div class="ma-summary"><span>${res.cards.length} result${res.cards.length === 1 ? "" : "s"} · ${escapeHtml(res.detectedKind.replace(/_/g, " ").toUpperCase())}</span><span>${pii.matches.length} CNDP masked · ${res.elapsedMs}ms</span></div>`
      );
    }

    for (const card of res.cards) {
      const okClass = card.status === "ok" ? "ok" : card.status === "bad" ? "bad" : "";
      const badgeClass = card.status === "ok" ? "ok" : card.status === "bad" ? "bad" : "info";
      const accentStyle = card.accentColor ? ` style="border-left:3px solid ${escapeHtml(card.accentColor)}"` : "";
      const rowsHtml = card.fields
        .map((f) => `<div class="id-row"><span>${escapeHtml(f.label)}</span><strong${f.dir ? ` dir="${f.dir}"` : ""}>${formatBidiText(f.value)}</strong></div>`)
        .join("");
      const notesHtml = card.notes.length > 0
        ? `<div class="ma-sub" style="margin-top:6px">${card.notes.map((n) => escapeHtml(n)).join(" · ")}</div>`
        : "";
      const linksHtml = card.links.length > 0
        ? `<div class="ma-actions" style="margin:6px 0 0">${card.links
            .filter((l) => /^https?:|^tel:/i.test(l.url))
            .map((l) => `<a class="pill" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)} ↗</a>`)
            .join("")}</div>`
        : "";

      cards.push(
        `<div class="id-card ${okClass}"${accentStyle}>` +
        `<div class="id-card-top"><span class="id-card-kind">${escapeHtml(card.title)}</span><span class="id-badge ${badgeClass}">${escapeHtml(card.badge)}</span></div>` +
        (card.subtitle ? `<div class="ma-sub" style="margin-bottom:5px">${formatBidiText(card.subtitle)}</div>` : "") +
        `<div class="id-rows">${rowsHtml}</div>` +
        notesHtml +
        linksHtml +
        `</div>`
      );
    }

    if (pii.matches.length > 0) {
      cards.push(
        `<div class="id-card">` +
        `<div class="id-card-top"><span class="id-card-kind">Privacy-Safe Copy (CNDP Loi 09-08)</span><span class="id-badge info">${pii.matches.length} masked</span></div>` +
        `<div class="safe-box">${escapeHtml(pii.redacted)}</div>` +
        `<div class="ma-actions" style="margin-bottom:0">` +
        `<button id="btn-copy-safe" class="pill pill-accent" type="button">Copy Safe Text</button>` +
        `<span class="ma-sub" style="align-self:center">Processed 100% in your browser.</span>` +
        `</div>` +
        `</div>`
      );
    }

    out.innerHTML = cards.join("");
    $("btn-copy-safe")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(pii.redacted);
        toast("Copied privacy-safe text");
      } catch {
        toast("Clipboard blocked");
      }
    });
  };

  const workbench = initStudioWorkbench(toast, () => state.theme);
  $("btn-ma-tools").addEventListener("click", () => { $("ma-modal").hidden = false; });
  $("ma-close").addEventListener("click", () => { $("ma-modal").hidden = true; });
  $("ma-modal").addEventListener("click", (e) => {
    if (e.target === $("ma-modal")) $("ma-modal").hidden = true;
  });
  $("ma-sample-cin").addEventListener("click", () => {
    const s = "BE123456";
    $<HTMLTextAreaElement>("ma-input").value = s;
    renderMaResults(s);
  });
  $("ma-sample").addEventListener("click", () => {
    const sampleRib = buildRib("007", "810", "0000123456789234");
    const sampleText = `CIN: BE123456 · Phone: 0661234567 · Inwi: 0700987654 · Plate: 12345-أ-26 · RIB: ${sampleRib} · ICE: 003976749000084`;
    $<HTMLTextAreaElement>("ma-input").value = sampleText;
    renderMaResults(sampleText);
  });
  $("ma-clear").addEventListener("click", () => {
    $<HTMLTextAreaElement>("ma-input").value = "";
    renderMaResults("");
  });
  $("ma-run").addEventListener("click", () => renderMaResults($<HTMLTextAreaElement>("ma-input").value));
  $("ma-input").addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      renderMaResults($<HTMLTextAreaElement>("ma-input").value);
    }
  });

  // Global keyboard shortcuts (ignored when typing inside inputs/textareas)
  window.addEventListener("keydown", (e) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openCmd();
      return;
    }
    if (e.key === "Escape") {
      $("cmd-modal").hidden = true;
      $("ma-modal").hidden = true;
      $("wb-drawer").hidden = true;
      expMenu.hidden = true;
      return;
    }
    if (typing || !gl) return;
    if (e.key === "+" || e.key === "=") gl.zoomBy(0.78);
    else if (e.key === "-" || e.key === "_") gl.zoomBy(1.28);
    else if (e.key.toLowerCase() === "r") gl.resetCamera();
    else if (e.key.toLowerCase() === "t") {
      const next = !state.mode3D;
      syncModeButtons(next);
      gl.setMode3D(next);
    } else if (e.key === "ArrowUp") gl.panByNormalized(0, 1);
    else if (e.key === "ArrowDown") gl.panByNormalized(0, -1);
    else if (e.key === "ArrowLeft") gl.panByNormalized(-1, 0);
    else if (e.key === "ArrowRight") gl.panByNormalized(1, 0);
  });

  // Local CSV drag-and-drop
  let dragDepth = 0;
  window.addEventListener("dragenter", (e) => { e.preventDefault(); dragDepth++; $("drop-overlay").hidden = false; });
  window.addEventListener("dragover", (e) => e.preventDefault());
  window.addEventListener("dragleave", () => { dragDepth = Math.max(0, dragDepth - 1); if (dragDepth === 0) $("drop-overlay").hidden = true; });
  window.addEventListener("drop", async (e) => {
    e.preventDefault();
    dragDepth = 0;
    $("drop-overlay").hidden = true;
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    applyCsvText(await file.text());
  });
}

boot().catch((err) => {
  console.error("[kharta:studio]", err);
  toast(`Failed to load Studio: ${err instanceof Error ? err.message : String(err)}`);
});
