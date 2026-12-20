import { renderLorenzCurve } from "@kharta/charts";
import { downloadFile, escapeHtml, formatNum } from "@kharta/design-system";
import type { ShellStore } from "@kharta/shell-core";
import {
  getCommunesIntel,
  getProvincesIntel,
  getRegionsIntel,
  type CommuneIntelRow,
  type ProvinceIntelRow,
  type RegionIntelRow,
} from "../data-cache.js";

export function mountExplorerView(root: HTMLElement, store: ShellStore): void {
  root.classList.add("flush");
  root.innerHTML = `<div class="k-col" style="flex:1;min-height:0;gap:0">
    <div class="k-row-between" style="padding:12px 16px;border-bottom:1px solid var(--k-border);background:var(--k-bg-panel);flex-wrap:wrap">
      <div class="k-row">
        <div class="k-seg" id="ex-level">
          <button class="active" data-lvl="regions">Regions (12)</button>
          <button data-lvl="provinces">Provinces (83)</button>
          <button data-lvl="communes">Communes (1,503)</button>
        </div>
        <input id="ex-q" class="k-input" style="width:230px" placeholder="Search FR / AR / code..." />
      </div>
      <div class="k-row">
        <span class="k-dim mono" id="ex-count">—</span>
        <button id="ex-csv" class="k-btn k-btn-sm">Export CSV</button>
      </div>
    </div>

    <div class="k-view-scroll" style="max-width:none;padding:16px 20px;flex:1">
      <div id="ex-kpis" class="k-grid-4" style="margin-bottom:14px"></div>
      <div id="ex-chart-row" class="k-grid-2" style="margin-bottom:14px">
        <div class="k-card" id="ex-lorenz"></div>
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

  const render = () => {
    const q = (root.querySelector("#ex-q") as HTMLInputElement).value.trim().toLowerCase();
    const chartRow = root.querySelector("#ex-chart-row") as HTMLElement;
    chartRow.hidden = level !== "regions";

    if (level === "regions") {
      const rows = q ? regions.filter((r) => r.code.includes(q) || r.name.fr.toLowerCase().includes(q) || r.name.ar.includes(q)) : regions;
      (root.querySelector("#ex-count") as HTMLElement).textContent = `${rows.length} regions`;
      const totPop = regions.reduce((s, r) => s + r.population2024, 0);
      const totBiz = regions.reduce((s, r) => s + r.economy.businesses, 0);
      const totJobs = regions.reduce((s, r) => s + r.economy.jobs, 0);
      root.querySelector("#ex-kpis")!.innerHTML = `
        <div class="k-kpi brass"><span class="k-kpi-label">Total Pop 2024</span><span class="k-kpi-value">${formatNum(totPop)}</span></div>
        <div class="k-kpi"><span class="k-kpi-label">Businesses</span><span class="k-kpi-value">${formatNum(totBiz)}</span></div>
        <div class="k-kpi accent"><span class="k-kpi-label">Formal Jobs</span><span class="k-kpi-value">${formatNum(totJobs)}</span></div>
        <div class="k-kpi"><span class="k-kpi-label">Gini Concentration</span><span class="k-kpi-value">0.396</span></div>`;
      const theme = store.getState().theme === "atelier" ? "light" : "obsidian";
      root.querySelector("#ex-lorenz")!.innerHTML = renderLorenzCurve(
        regions.map((r) => r.population2024),
        { title: "Regional Population Lorenz Curve", width: 460, height: 220, theme }
      );
      root.querySelector("#ex-summary")!.innerHTML = `<div class="k-section-title">Quick Insights</div>
        <div class="k-kv">
          <div class="k-kv-row"><span class="k-kv-key">Largest Region</span><span class="k-kv-val">Casablanca-Settat</span></div>
          <div class="k-kv-row"><span class="k-kv-key">Territory Coverage</span><span class="k-kv-val mono">35.922°N → 20.770°N</span></div>
          <div class="k-kv-row"><span class="k-kv-key">Official Source</span><span class="k-kv-val">HCP RGPH 2024</span></div>
          <div class="k-kv-row"><span class="k-kv-key">Click any row</span><span class="k-kv-val">Inspect &amp; open on Map</span></div>
        </div>`;
      root.querySelector("#ex-table")!.innerHTML = `<table class="k-table"><thead><tr><th>Code</th><th>Region</th><th>Arabic</th><th class="num">Pop 2024</th><th class="num">Growth</th><th class="num">Businesses</th><th class="num">Jobs</th></tr></thead><tbody>${rows
        .map(
          (r) => `<tr data-code="${escapeHtml(r.code)}"><td class="mono">${escapeHtml(r.code)}</td><td><strong>${escapeHtml(r.name.fr)}</strong></td><td dir="rtl">${escapeHtml(r.name.ar)}</td><td class="num">${formatNum(r.population2024)}</td><td class="num">${r.growthPct.toFixed(1)}%</td><td class="num">${formatNum(r.economy.businesses)}</td><td class="num">${formatNum(r.economy.jobs)}</td></tr>`
        )
        .join("")}</tbody></table>`;
      root.querySelectorAll<HTMLTableRowElement>("#ex-table tbody tr").forEach((tr) =>
        tr.addEventListener("click", () => {
          const code = tr.dataset.code!;
          store.navigate("studio", { regionCode: code });
        })
      );
    } else if (level === "provinces") {
      const rows = q ? provinces.filter((r) => r.code.includes(q) || r.name.fr.toLowerCase().includes(q) || r.name.ar.includes(q)) : provinces;
      (root.querySelector("#ex-count") as HTMLElement).textContent = `${rows.length} provinces`;
      root.querySelector("#ex-table")!.innerHTML = `<table class="k-table"><thead><tr><th>Code</th><th>Province / Prefecture</th><th>Arabic</th><th class="num">Pop 2024</th><th class="num">Unemployment</th><th class="num">Higher Ed</th></tr></thead><tbody>${rows
        .map(
          (r) => `<tr><td class="mono">${escapeHtml(r.code)}</td><td><strong>${escapeHtml(r.name.fr)}</strong></td><td dir="rtl">${escapeHtml(r.name.ar)}</td><td class="num">${formatNum(r.population2024)}</td><td class="num">${r.unemploymentRate?.toFixed(1) ?? "—"}%</td><td class="num">${r.higherEdPct?.toFixed(1) ?? "—"}%</td></tr>`
        )
        .join("")}</tbody></table>`;
    } else {
      const rows = q ? communes.filter((r) => r.code.includes(q) || r.name.fr.toLowerCase().includes(q) || r.name.ar.includes(q)) : communes;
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
      render();
    })
  );
  root.querySelector("#ex-q")!.addEventListener("input", render);
  root.querySelector("#ex-csv")!.addEventListener("click", () => {
    const csv =
      level === "regions"
        ? ["code,nameFr,pop2024,growthPct,businesses,jobs", ...regions.map((r) => `${r.code},"${r.name.fr}",${r.population2024},${r.growthPct},${r.economy.businesses},${r.economy.jobs}`)].join("\n")
        : level === "provinces"
        ? ["code,nameFr,pop2024", ...provinces.map((r) => `${r.code},"${r.name.fr}",${r.population2024}`)].join("\n")
        : ["code,nameFr,businesses,jobs,dwellings", ...communes.map((r) => `${r.code},"${r.name.fr}",${r.businesses},${r.jobs},${r.dwellings}`)].join("\n");
    downloadFile(`kharta-${level}.csv`, csv, "text/csv;charset=utf-8");
  });

  store.subscribe((s, p) => { if (s.theme !== p.theme && regions.length) render(); });

  Promise.all([getRegionsIntel(), getProvincesIntel(), getCommunesIntel()]).then(([r, p, c]) => {
    regions = r; provinces = p; communes = c;
    render();
  });
}
