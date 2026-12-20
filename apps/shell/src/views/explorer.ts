import { renderLorenzCurve } from "@kharta/charts";
import { downloadFile, escapeHtml, formatNum, showToast } from "@kharta/design-system";
import type { ShellStore } from "@kharta/shell-core";
import {
  getCommunesIntel,
  getProvincesIntel,
  getRegionsIntel,
  type CommuneIntelRow,
  type ProvinceIntelRow,
  type RegionIntelRow,
} from "../data-cache.js";

function computeGini(values: readonly number[]): number {
  const arr = values.filter((v) => Number.isFinite(v) && v >= 0).sort((a, b) => a - b);
  const n = arr.length;
  const total = arr.reduce((s, v) => s + v, 0);
  if (n === 0 || total <= 0) return 0;
  let weighted = 0;
  for (let i = 0; i < n; i++) weighted += (i + 1) * arr[i]!;
  return (2 * weighted) / (n * total) - (n + 1) / n;
}

export function mountExplorerView(root: HTMLElement, store: ShellStore): void {
  root.classList.add("flush");
  root.innerHTML = `<div class="k-col" style="flex:1;min-height:0;gap:0">
    <div class="k-row-between" style="padding:12px 16px;border-bottom:1px solid var(--k-border);background:var(--k-bg-panel);flex-wrap:wrap">
      <div class="k-row">
        <div class="k-seg" id="ex-level">
          <button class="active" data-lvl="regions" id="ex-tab-reg">Regions (12)</button>
          <button data-lvl="provinces" id="ex-tab-prov">Provinces</button>
          <button data-lvl="communes" id="ex-tab-com">Communes</button>
        </div>
        <input id="ex-q" class="k-input" style="width:230px" placeholder="Search FR / AR / code..." />
      </div>
      <div class="k-row">
        <span class="k-dim mono" id="ex-count">—</span>
        <button id="ex-csv" class="k-btn k-btn-sm" disabled>Export CSV</button>
      </div>
    </div>

    <div class="k-view-scroll" style="max-width:none;padding:16px 20px;flex:1">
      <div id="ex-kpis" class="k-grid-4" style="margin-bottom:14px"></div>
      <div id="ex-chart-row" class="k-grid-2" style="margin-bottom:14px">
        <div class="k-card k-card-flush" id="ex-lorenz"></div>
        <div class="k-card" id="ex-summary"></div>
      </div>
      <div class="k-table-wrap" id="ex-table" style="max-height:calc(100vh - 280px)"></div>
    </div>
  </div>`;

  let level: "regions" | "provinces" | "communes" = "regions";
  let regions: readonly RegionIntelRow[] = [];
  let provinces: readonly ProvinceIntelRow[] = [];
  let communes: readonly CommuneIntelRow[] = [];
  let shownLimit = 200;
  const csvBtn = root.querySelector("#ex-csv") as HTMLButtonElement;

  const render = () => {
    const q = (root.querySelector("#ex-q") as HTMLInputElement).value.trim().toLowerCase();
    const chartRow = root.querySelector("#ex-chart-row") as HTMLElement;
    const kpiRow = root.querySelector("#ex-kpis") as HTMLElement;
    chartRow.hidden = level !== "regions";
    kpiRow.hidden = level !== "regions" || regions.length === 0;

    if (level === "regions") {
      const rows = q ? regions.filter((r) => r.code.includes(q) || r.name.fr.toLowerCase().includes(q) || r.name.ar.includes(q)) : regions;
      csvBtn.disabled = rows.length === 0;
      (root.querySelector("#ex-count") as HTMLElement).textContent = `${rows.length} regions`;
      const totPop = regions.reduce((s, r) => s + r.population2024, 0);
      const totBiz = regions.reduce((s, r) => s + r.economy.businesses, 0);
      const totJobs = regions.reduce((s, r) => s + r.economy.jobs, 0);
      const gini = computeGini(regions.map((r) => r.population2024));
      const largest = [...regions].sort((a, b) => b.population2024 - a.population2024)[0];
      root.querySelector("#ex-kpis")!.innerHTML = `
        <div class="k-kpi brass"><span class="k-kpi-label">Total Pop 2024</span><span class="k-kpi-value">${formatNum(totPop)}</span></div>
        <div class="k-kpi"><span class="k-kpi-label">Businesses</span><span class="k-kpi-value">${formatNum(totBiz)}</span></div>
        <div class="k-kpi accent"><span class="k-kpi-label">Formal Jobs</span><span class="k-kpi-value">${formatNum(totJobs)}</span></div>
        <div class="k-kpi"><span class="k-kpi-label">Gini Concentration</span><span class="k-kpi-value">${gini.toFixed(3)}</span></div>`;
      const theme = store.getState().theme === "atelier" ? "paper" : "obsidian";
      root.querySelector("#ex-lorenz")!.innerHTML = renderLorenzCurve(
        regions.map((r) => r.population2024),
        { title: "Regional Population Lorenz Curve", width: 480, height: 230, theme }
      );
      root.querySelector("#ex-summary")!.innerHTML = `<div class="k-section-title">Quick Insights</div>
        <div class="k-kv">
          <div class="k-kv-row"><span class="k-kv-key">Largest Region</span><span class="k-kv-val">${escapeHtml(largest?.name.fr ?? "—")}</span></div>
          <div class="k-kv-row"><span class="k-kv-key">Territory Coverage</span><span class="k-kv-val mono">35.922°N → 20.770°N</span></div>
          <div class="k-kv-row"><span class="k-kv-key">Official Source</span><span class="k-kv-val">HCP RGPH 2024</span></div>
          <div class="k-kv-row"><span class="k-kv-key">Census Units Note</span><span class="k-kv-val">75 prov. + 8 Casa arr.</span></div>
        </div>`;
      root.querySelector("#ex-table")!.innerHTML = `<table class="k-table"><thead><tr><th>Code</th><th>Region</th><th>Arabic</th><th class="num">Pop 2024</th><th class="num">Growth</th><th class="num">Businesses</th><th class="num">Jobs</th></tr></thead><tbody>${rows
        .map(
          (r) => `<tr data-code="${escapeHtml(r.code)}"><td class="mono">${escapeHtml(r.code)}</td><td><strong>${escapeHtml(r.name.fr)}</strong></td><td dir="rtl">${escapeHtml(r.name.ar)}</td><td class="num">${formatNum(r.population2024)}</td><td class="num">${r.growthPct.toFixed(1)}%</td><td class="num">${formatNum(r.economy.businesses)}</td><td class="num">${formatNum(r.economy.jobs)}</td></tr>`
        )
        .join("")}</tbody></table>`;
      root.querySelectorAll<HTMLTableRowElement>("#ex-table tbody tr").forEach((tr) =>
        tr.addEventListener("click", () => store.navigate("studio", { regionCode: tr.dataset.code! }))
      );
    } else if (level === "provinces") {
      const rows = q ? provinces.filter((r) => r.code.includes(q) || r.name.fr.toLowerCase().includes(q) || r.name.ar.includes(q)) : provinces;
      csvBtn.disabled = rows.length === 0;
      (root.querySelector("#ex-count") as HTMLElement).textContent = `${rows.length} provinces / arr.`;
      root.querySelector("#ex-table")!.innerHTML = `<table class="k-table"><thead><tr><th>Code</th><th>Province / Prefecture</th><th>Arabic</th><th class="num">Pop 2024</th><th class="num">Unemployment</th><th class="num">Higher Ed</th></tr></thead><tbody>${rows
        .map(
          (r) => `<tr><td class="mono">${escapeHtml(r.code)}</td><td><strong>${escapeHtml(r.name.fr)}</strong></td><td dir="rtl">${escapeHtml(r.name.ar)}</td><td class="num">${r.population2024 !== null ? formatNum(r.population2024) : "—"}</td><td class="num">${r.unemploymentRate !== null ? `${r.unemploymentRate.toFixed(1)}%` : "—"}</td><td class="num">${r.higherEdPct !== null ? `${r.higherEdPct.toFixed(1)}%` : "—"}</td></tr>`
        )
        .join("")}</tbody></table>`;
    } else {
      const rows = q ? communes.filter((r) => r.code.includes(q) || r.name.fr.toLowerCase().includes(q) || r.name.ar.includes(q)) : communes;
      csvBtn.disabled = rows.length === 0;
      (root.querySelector("#ex-count") as HTMLElement).textContent = `${Math.min(rows.length, shownLimit)} / ${rows.length} communes`;
      root.querySelector("#ex-table")!.innerHTML = `<table class="k-table"><thead><tr><th>Code</th><th>Commune</th><th>Arabic</th><th class="num">Businesses</th><th class="num">Jobs</th><th class="num">Dwellings</th></tr></thead><tbody>${rows
        .slice(0, shownLimit)
        .map(
          (r) => `<tr><td class="mono">${escapeHtml(r.code)}</td><td><strong>${escapeHtml(r.name.fr)}</strong></td><td dir="rtl">${escapeHtml(r.name.ar)}</td><td class="num">${formatNum(r.businesses)}</td><td class="num">${formatNum(r.jobs)}</td><td class="num">${r.dwellings > 0 ? formatNum(r.dwellings) : "N/A"}</td></tr>`
        )
        .join("")}</tbody></table>`;
    }
  };

  root.querySelectorAll<HTMLButtonElement>("#ex-level button").forEach((b) =>
    b.addEventListener("click", () => {
      level = b.dataset.lvl as typeof level;
      root.querySelectorAll("#ex-level button").forEach((x) => x.classList.toggle("active", x === b));
      if (regions.length || provinces.length || communes.length) render();
    })
  );
  root.querySelector("#ex-q")!.addEventListener("input", () => {
    if (regions.length || provinces.length || communes.length) render();
  });
  csvBtn.addEventListener("click", () => {
    const activeCount = level === "regions" ? regions.length : level === "provinces" ? provinces.length : communes.length;
    if (activeCount === 0) {
      showToast("No rows available to export", { tone: "warn" });
      return;
    }
    const csv =
      level === "regions"
        ? ["code,nameFr,pop2024,growthPct,businesses,jobs", ...regions.map((r) => `${r.code},"${r.name.fr}",${r.population2024},${r.growthPct},${r.economy.businesses},${r.economy.jobs}`)].join("\n")
        : level === "provinces"
        ? ["code,nameFr,pop2024,businesses,jobs", ...provinces.map((r) => `${r.code},"${r.name.fr}",${r.population2024 ?? ""},${r.businesses},${r.jobs}`)].join("\n")
        : ["code,nameFr,businesses,jobs,dwellings", ...communes.map((r) => `${r.code},"${r.name.fr}",${r.businesses},${r.jobs},${r.dwellings}`)].join("\n");
    downloadFile(`kharta-${level}.csv`, csv, "text/csv;charset=utf-8");
  });

  store.subscribe((s, p) => { if (s.theme !== p.theme && regions.length) render(); });

  const loadData = () => {
    csvBtn.disabled = true;
    root.querySelector("#ex-table")!.innerHTML = `<div class="k-empty"><div class="k-skel" style="width:100%;height:180px"></div></div>`;
    Promise.all([getRegionsIntel(), getProvincesIntel(), getCommunesIntel()])
      .then(([r, p, c]) => {
        regions = r; provinces = p; communes = c;
        (root.querySelector("#ex-tab-reg") as HTMLElement).textContent = `Regions (${r.length})`;
        (root.querySelector("#ex-tab-prov") as HTMLElement).textContent = `Provinces (${p.length})`;
        (root.querySelector("#ex-tab-com") as HTMLElement).textContent = `Communes (${c.length.toLocaleString("en-US")})`;
        render();
      })
      .catch((err) => {
        root.querySelector("#ex-table")!.innerHTML = `<div class="k-empty"><strong>Failed to load RGPH 2024 datasets</strong><span class="mono">${escapeHtml(err instanceof Error ? err.message : String(err))}</span><button id="ex-retry" class="k-btn k-btn-primary k-btn-sm" type="button">Retry</button></div>`;
        root.querySelector("#ex-retry")?.addEventListener("click", loadData);
      });
  };
  loadData();
}
