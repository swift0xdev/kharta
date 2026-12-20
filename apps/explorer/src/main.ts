import {
  renderBarChart,
  renderDonutChart,
  renderLorenzCurve,
  renderRadarChart,
} from "@kharta/charts";

interface RegionRow {
  code: string;
  name: { fr: string; ar: string };
  population2024: number;
  population2014: number;
  growthPct: number;
  unemploymentRate: number | null;
  illiteracyRate10Plus: number | null;
  localLanguages: Record<string, number>;
  economy: {
    businesses: number;
    jobs: number;
    founded2020Plus: number;
    sector: Record<string, number>;
  };
  housing: { dwellingsTotal: number; deficitRate: number };
}

interface ProvinceRow {
  code: string;
  name: { fr: string; ar: string };
  population2024: number;
  illiteracyRate10Plus: number | null;
  unemploymentRate: number | null;
  higherEdPct: number | null;
  localLanguages: Record<string, number>;
}

interface CommuneRow {
  code: string;
  name: { fr: string; ar: string };
  businesses: number;
  jobs: number;
  founded2020Plus: number;
  industry: number;
  commerce: number;
  services: number;
  dwellings: number;
  deficitRate: number | null;
}

type Level = "regions" | "provinces" | "communes";

let regions: RegionRow[] = [];
let provinces: ProvinceRow[] = [];
let communes: CommuneRow[] = [];
let activeLevel: Level = "regions";
let activeMetric = "population2024";
let query = "";
let cmpA = "06";
let cmpB = "12";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
let sortCol: string | null = null;
let sortDir: "asc" | "desc" = "desc";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function csvSafeCell(v: string | number | null): string {
  const s = v === null || v === undefined ? "" : String(v);
  const safe = typeof v === "string" && /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function getMetricValue(r: RegionRow, key: string): number {
  switch (key) {
    case "population2024": return r.population2024;
    case "growthPct": return r.growthPct;
    case "businesses": return r.economy.businesses;
    case "jobs": return r.economy.jobs;
    case "unemploymentRate": return r.unemploymentRate ?? 0;
    case "illiteracyRate10Plus": return r.illiteracyRate10Plus ?? 0;
    case "deficitRate": return r.housing.deficitRate;
    case "darija": return r.localLanguages.darija ?? 0;
    case "tachelhit": return r.localLanguages.tachelhit ?? 0;
    case "tamazight": return r.localLanguages.tamazight ?? 0;
    case "tarifit": return r.localLanguages.tarifit ?? 0;
    case "hassania": return r.localLanguages.hassania ?? 0;
    default: return r.population2024;
  }
}

function renderKpis(): void {
  const totalPop = regions.reduce((s, r) => s + r.population2024, 0);
  const totalBiz = regions.reduce((s, r) => s + r.economy.businesses, 0);
  const totalJobs = regions.reduce((s, r) => s + r.economy.jobs, 0);
  const totalDw = regions.reduce((s, r) => s + r.housing.dwellingsTotal, 0);
  const cards = [
    { label: "Total Population 2024", val: totalPop.toLocaleString(), note: "HCP RGPH 2024" },
    { label: "Active Businesses", val: totalBiz.toLocaleString(), note: "Verified establishments" },
    { label: "Formal Jobs", val: totalJobs.toLocaleString(), note: "Across 12 regions" },
    { label: "Total Dwellings", val: totalDw.toLocaleString(), note: `${communes.length} communes loaded` },
  ];
  $("kpis").innerHTML = cards
    .map((c) => `<div class="kpi"><span>${c.label}</span><strong>${c.val}</strong><small>${c.note}</small></div>`)
    .join("");
}

const METRIC_LABELS: Readonly<Record<string, string>> = {
  population2024: "Population 2024",
  growthPct: "Growth 2014→2024 (%)",
  businesses: "Active Businesses",
  jobs: "Formal Jobs",
  unemploymentRate: "Unemployment Rate (%)",
  illiteracyRate10Plus: "Illiteracy 10+ (%)",
  deficitRate: "Housing Deficit (%)",
  darija: "Darija Speakers (%)",
  tachelhit: "Tachelhit Speakers (%)",
  tamazight: "Tamazight Speakers (%)",
  tarifit: "Tarifit Speakers (%)",
  hassania: "Hassaniya Speakers (%)",
};

let communeLimit = 200;
let totalMatchedRows = 0;

function formatMetricLabel(key: string): string {
  return METRIC_LABELS[key] ?? key;
}

function renderCharts(): void {
  if (regions.length === 0) return;
  const metricLabel = formatMetricLabel(activeMetric);
  const barData = regions.map((r) => ({
    label: r.name.fr.split("-")[0]!,
    value: getMetricValue(r, activeMetric),
  }));
  const suffix = /Pct|Rate|darija|tachelhit|tamazight|tarifit|hassania/.test(activeMetric) ? "%" : "";
  $("chart-bar").innerHTML = renderBarChart(barData, {
    title: `12 Regions — ${metricLabel}`,
    subtitle: "Sorted descending · Hover any bar for exact value",
    orientation: "horizontal",
    sort: "desc",
    suffix,
    width: 680,
    height: 410,
    theme: "obsidian",
  });

  const a = regions.find((r) => r.code === cmpA) ?? regions[0]!;
  const b = regions.find((r) => r.code === cmpB) ?? regions[regions.length - 1]!;
  const maxOf = (fn: (r: RegionRow) => number) => Math.max(1, ...regions.map(fn));
  $("chart-radar").innerHTML = renderRadarChart(
    [
      {
        name: a.name.fr.split("-")[0]!,
        values: [
          a.population2024,
          a.growthPct + 5,
          a.economy.businesses,
          a.economy.jobs,
          a.localLanguages.darija ?? 0,
          100 - (a.illiteracyRate10Plus ?? 0),
        ],
      },
      {
        name: b.name.fr.split("-")[0]!,
        values: [
          b.population2024,
          b.growthPct + 5,
          b.economy.businesses,
          b.economy.jobs,
          b.localLanguages.darija ?? 0,
          100 - (b.illiteracyRate10Plus ?? 0),
        ],
      },
    ],
    {
      title: `Region Comparison Radar`,
      subtitle: `${a.name.fr} vs ${b.name.fr}`,
      axes: ["Pop 2024", "Growth", "Businesses", "Jobs", "Darija", "Literacy"],
      maxValues: [
        maxOf((r) => r.population2024),
        maxOf((r) => r.growthPct + 5),
        maxOf((r) => r.economy.businesses),
        maxOf((r) => r.economy.jobs),
        100,
        100,
      ],
      width: 520,
      height: 410,
      theme: "obsidian",
    }
  );

  // National economic sector donut
  let ind = 0, com = 0, srv = 0, con = 0;
  for (const r of regions) {
    ind += r.economy.sector.industry ?? 0;
    com += r.economy.sector.commerce ?? 0;
    srv += r.economy.sector.services ?? 0;
    con += r.economy.sector.construction ?? 0;
  }
  $("chart-donut").innerHTML = renderDonutChart(
    [
      { label: "Commerce", value: com },
      { label: "Services", value: srv },
      { label: "Industry", value: ind },
      { label: "Construction", value: con },
    ],
    {
      title: "National Economic Sector Mix",
      subtitle: "Verified HCP 2024 establishment distribution",
      centerLabel: "Total Units",
      width: 580,
      height: 360,
      theme: "obsidian",
    }
  );

  $("chart-lorenz").innerHTML = renderLorenzCurve(
    regions.map((r) => Math.max(0, getMetricValue(r, activeMetric))),
    {
      title: `Inequality Lorenz Curve — ${metricLabel}`,
      subtitle: "Closer to diagonal = balanced across regions",
      width: 480,
      height: 360,
      theme: "obsidian",
    }
  );
}

function currentRows(): Array<Record<string, string | number | null>> {
  const q = query.trim().toLowerCase();
  if (activeLevel === "regions") {
    return regions
      .filter((r) => !q || r.code.includes(q) || r.name.fr.toLowerCase().includes(q) || r.name.ar.includes(q))
      .map((r) => ({
        code: r.code,
        name_fr: r.name.fr,
        name_ar: r.name.ar,
        pop_2024: r.population2024,
        growth_pct: r.growthPct,
        businesses: r.economy.businesses,
        jobs: r.economy.jobs,
        unemp_pct: r.unemploymentRate ?? 0,
        deficit_pct: r.housing.deficitRate,
      }));
  }
  if (activeLevel === "provinces") {
    return provinces
      .filter((p) => !q || p.code.includes(q) || p.name.fr.toLowerCase().includes(q) || p.name.ar.includes(q))
      .map((p) => ({
        code: p.code,
        name_fr: p.name.fr,
        name_ar: p.name.ar,
        pop_2024: p.population2024,
        illiteracy_pct: p.illiteracyRate10Plus ?? 0,
        unemp_pct: p.unemploymentRate ?? 0,
        higher_ed_pct: p.higherEdPct ?? 0,
        darija_pct: p.localLanguages.darija ?? 0,
      }));
  }
  const matched = communes.filter(
    (c) => !q || c.code.includes(q) || c.name.fr.toLowerCase().includes(q) || c.name.ar.includes(q)
  );
  totalMatchedRows = matched.length;
  return matched.slice(0, communeLimit).map((c) => ({
    code: c.code,
    name_fr: c.name.fr,
    name_ar: c.name.ar,
    businesses: c.businesses,
    jobs: c.jobs,
    founded_2020: c.founded2020Plus,
    industry: c.industry,
    commerce: c.commerce,
    dwellings: c.dwellings === 0 && c.deficitRate === null ? "N/A" : c.dwellings,
  }));
}

function renderTable(): void {
  const rows = currentRows();
  if (activeLevel !== "communes") totalMatchedRows = rows.length;
  if (sortCol && rows.length > 0 && sortCol in rows[0]!) {
    const col = sortCol;
    const mul = sortDir === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      const va = a[col];
      const vb = b[col];
      if (typeof va === "number" && typeof vb === "number") return (va - vb) * mul;
      return String(va ?? "").localeCompare(String(vb ?? "")) * mul;
    });
  }
  $("table-title").textContent = `${activeLevel.toUpperCase()} — RGPH 2024`;
  $("table-count").textContent =
    activeLevel === "communes" && rows.length < totalMatchedRows
      ? `${rows.length.toLocaleString()} of ${totalMatchedRows.toLocaleString()} rows shown`
      : `${rows.length.toLocaleString()} rows shown`;
  const pager = $("table-pager");
  pager.hidden = !(activeLevel === "communes" && rows.length < totalMatchedRows);
  if (rows.length === 0) {
    $("thead").innerHTML = "";
    $("tbody").innerHTML = `<tr><td style="padding:18px;color:#94a3b8">No matching records</td></tr>`;
    return;
  }
  const cols = Object.keys(rows[0]!);
  $("thead").innerHTML = `<tr>${cols
    .map((c) => {
      const arrow = sortCol === c ? (sortDir === "asc" ? " ▲" : " ▼") : "";
      return `<th data-col="${esc(c)}" style="cursor:pointer" title="Click to sort">${esc(c.replace(/_/g, " "))}${arrow}</th>`;
    })
    .join("")}</tr>`;
  document.querySelectorAll<HTMLTableCellElement>("#thead th").forEach((th) => {
    th.addEventListener("click", () => {
      const c = th.dataset.col!;
      if (sortCol === c) sortDir = sortDir === "asc" ? "desc" : "asc";
      else { sortCol = c; sortDir = "desc"; }
      renderTable();
    });
  });
  $("tbody").innerHTML = rows
    .map(
      (r) =>
        `<tr>${cols
          .map((c) => {
            const v = r[c];
            if (c === "name_ar") return `<td class="ar-cell">${esc(String(v ?? ""))}</td>`;
            if (c === "dwellings" && v === "N/A") {
              return `<td class="num" title="Dwelling count not reported by upstream commune extract" style="color:var(--muted)">N/A</td>`;
            }
            if (typeof v === "number") return `<td class="num">${v.toLocaleString()}</td>`;
            return `<td>${esc(String(v ?? ""))}</td>`;
          })
          .join("")}</tr>`
    )
    .join("");
}

function downloadBlob(name: string, content: string, mime: string): void {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type: mime }));
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function boot(): Promise<void> {
  const [regs, provs, coms] = await Promise.all([
    fetch("/intel/regions-intel.json").then((r) => r.json()),
    fetch("/intel/provinces-indicators.json").then((r) => r.json()),
    fetch("/intel/communes-intel.json").then((r) => r.json()),
  ]);
  regions = regs;
  provinces = provs;
  communes = coms;

  const opts = regions.map((r) => `<option value="${r.code}">${r.code} · ${r.name.fr.split("-")[0]}</option>`).join("");
  const selA = $<HTMLSelectElement>("cmp-a");
  const selB = $<HTMLSelectElement>("cmp-b");
  selA.innerHTML = opts;
  selB.innerHTML = opts;
  selA.value = cmpA;
  selB.value = cmpB;

  for (const lvl of ["regions", "provinces", "communes"] as const) {
    $(`tab-${lvl}`).addEventListener("click", () => {
      activeLevel = lvl;
      communeLimit = 200;
      document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      $(`tab-${lvl}`).classList.add("active");
      renderTable();
    });
  }
  $("search").addEventListener("input", (e) => { query = (e.target as HTMLInputElement).value; communeLimit = 200; renderTable(); });
  $("btn-load-more").addEventListener("click", () => { communeLimit += 200; renderTable(); });
  $("btn-show-all").addEventListener("click", () => { communeLimit = communes.length; renderTable(); });
  $("metric").addEventListener("change", (e) => { activeMetric = (e.target as HTMLSelectElement).value; renderCharts(); });
  selA.addEventListener("change", () => { cmpA = selA.value; renderCharts(); });
  selB.addEventListener("change", () => { cmpB = selB.value; renderCharts(); });

  $("btn-export-json").addEventListener("click", () => {
    downloadBlob(`kharta-${activeLevel}-rgph2024.json`, JSON.stringify(currentRows(), null, 2), "application/json");
  });
  $("btn-export-csv").addEventListener("click", () => {
    const rows = currentRows();
    if (rows.length === 0) return;
    const cols = Object.keys(rows[0]!);
    const lines = [cols.join(",")];
    for (const r of rows) {
      lines.push(cols.map((c) => csvSafeCell(r[c] ?? "")).join(","));
    }
    downloadBlob(`kharta-${activeLevel}-rgph2024.csv`, "\uFEFF" + lines.join("\n"), "text/csv;charset=utf-8");
  });

  renderKpis();
  renderCharts();
  renderTable();
}

boot().catch((err) => {
  console.error("[kharta:explorer]", err);
  $("table-title").textContent = "Failed to load /intel datasets. Start via `node apps/explorer/serve.mjs`.";
});
