import { renderBarChart, renderDonutChart } from "@kharta/charts";
import { downloadFile, escapeHtml, formatMad } from "@kharta/design-system";
import { estimateSolarPvYield, MOROCCO_SOLAR_PROFILES } from "@kharta/geo-sim";
import type { ShellStore } from "@kharta/shell-core";
import {
  comparePayrollYears,
  computeAcquisitionCosts,
  computeAutoEntrepreneurTax,
  computeCorporateIs,
  computePayroll,
  computeTpiResaleTax,
  renderBulletinDePaieHtml,
  solveGrossFromNet,
  type FiscalYearPackId,
  type PropertyKind,
} from "@kharta/tax-law-ma";

export function mountFiscalView(root: HTMLElement, store: ShellStore): void {
  root.classList.add("flush");
  root.innerHTML = `<div class="k-col" style="flex:1;min-height:0;gap:0">
    <div class="k-row-between" style="padding:12px 16px;border-bottom:1px solid var(--k-border);background:var(--k-bg-panel);flex-wrap:wrap">
      <div class="k-seg" id="fs-tabs">
        <button class="active" data-tab="payroll">Payroll &amp; Payslip</button>
        <button data-tab="corp">AE &amp; Corporate IS</button>
        <button data-tab="estate">Real Estate &amp; TPI</button>
        <button data-tab="solar">Solar PV</button>
      </div>
      <span class="k-badge brass">CGI 2024–2026 Packs</span>
    </div>

    <div id="fs-payroll" class="k-split">
      <aside class="k-split-side k-pad k-col">
        <div class="k-section-title" style="margin:0">Parameters</div>
        <div class="k-field"><label>Mode</label>
          <select id="fs-mode" class="k-select"><option value="gross">Gross → Net</option><option value="net">Net → Gross</option></select>
        </div>
        <div class="k-field"><label>Amount (MAD / mo)</label><input id="fs-amt" class="k-input mono" type="number" min="0" step="100" value="15000" /></div>
        <div class="k-field"><label>CGI Year</label>
          <select id="fs-year" class="k-select"><option value="2026" selected>LF 2026</option><option value="2025">LF 2025</option><option value="2024">LF 2024</option></select>
        </div>
        <div class="k-grid-2" style="gap:8px">
          <div class="k-field"><label>Dependents</label><input id="fs-deps" class="k-input mono" type="number" min="0" max="6" value="0" /></div>
          <div class="k-field"><label>CIMR %</label><input id="fs-cimr" class="k-input mono" type="number" min="0" max="10" step="0.5" value="3" /></div>
        </div>
        <div class="k-field"><label>Exempt Allow. (MAD)</label><input id="fs-exempt" class="k-input mono" type="number" min="0" step="100" value="1000" /></div>
        <div class="k-divider"></div>
        <button id="fs-slip-btn" class="k-btn k-btn-primary">Preview Bulletin de Paie</button>
        <button id="fs-slip-dl" class="k-btn">Download HTML Payslip</button>
      </aside>
      <div class="k-split-main k-view-scroll" style="max-width:none;padding:20px 24px">
        <div class="k-grid-4" id="fs-kpis" style="margin-bottom:14px"></div>
        <div class="k-card" id="fs-diff" style="margin-bottom:14px;padding:11px 14px;font-size:12.5px"></div>
        <div class="k-grid-2">
          <div class="k-card k-card-flush" id="fs-donut"></div>
          <div class="k-card k-card-flush" id="fs-table"></div>
        </div>
        <div class="k-card" id="fs-slip-wrap" style="margin-top:14px" hidden>
          <iframe id="fs-slip-frame" class="k-payslip-frame" sandbox="" title="Bulletin de Paie AR/FR"></iframe>
        </div>
      </div>
    </div>

    <div id="fs-corp" class="k-view-scroll" hidden>
      <div class="k-grid-2">
        <div class="k-card k-col">
          <h3 style="margin:0;font-size:15px">Auto-Entrepreneur Tracker</h3>
          <div class="k-grid-2">
            <div class="k-field"><label>Activity</label><select id="fs-ae-act" class="k-select"><option value="services">Services (1% · 200k)</option><option value="commerce_industry">Commerce (0.5% · 500k)</option></select></div>
            <div class="k-field"><label>Top Client (MAD)</label><input id="fs-ae-cli" class="k-input mono" type="number" value="95000" /></div>
            <div class="k-field"><label>Annual Revenue (MAD)</label><input id="fs-ae-rev" class="k-input mono" type="number" value="170000" /></div>
          </div>
          <div id="fs-ae-out" class="k-col"></div>
        </div>
        <div class="k-card k-col">
          <h3 style="margin:0;font-size:15px">Corporate Tax (IS LF 2026)</h3>
          <div class="k-grid-2">
            <div class="k-field"><label>Annual Revenue HT</label><input id="fs-is-rev" class="k-input mono" type="number" value="1800000" step="50000" /></div>
            <div class="k-field"><label>Taxable Profit</label><input id="fs-is-prof" class="k-input mono" type="number" value="420000" step="10000" /></div>
          </div>
          <div id="fs-is-out" class="k-col"></div>
        </div>
      </div>
    </div>

    <div id="fs-estate" class="k-view-scroll" hidden>
      <div class="k-grid-2">
        <div class="k-card k-col">
          <h3 style="margin:0;font-size:15px">Acquisition Fees (ANCFCC &amp; Notary)</h3>
          <div class="k-grid-2">
            <div class="k-field"><label>Purchase Price (MAD)</label><input id="fs-re-price" class="k-input mono" type="number" value="1200000" step="50000" /></div>
            <div class="k-field"><label>Property Type</label><select id="fs-re-kind" class="k-select"><option value="built_residential">Residential (4%)</option><option value="terrain_nu">Bare Land (5%)</option><option value="social_housing">Social Housing (3%)</option></select></div>
          </div>
          <div id="fs-re-out"></div>
        </div>
        <div class="k-card k-col">
          <h3 style="margin:0;font-size:15px">TPI Resale Tax Estimator</h3>
          <div class="k-grid-2">
            <div class="k-field"><label>Buy Price</label><input id="fs-tpi-buy" class="k-input mono" type="number" value="900000" step="50000" /></div>
            <div class="k-field"><label>Sale Price</label><input id="fs-tpi-sell" class="k-input mono" type="number" value="1450000" step="50000" /></div>
            <div class="k-field"><label>Years Held</label><input id="fs-tpi-yrs" class="k-input mono" type="number" value="4" min="0" /></div>
          </div>
          <div id="fs-tpi-out"></div>
        </div>
      </div>
    </div>

    <div id="fs-solar" class="k-view-scroll" hidden>
      <div class="k-grid-2">
        <div class="k-card k-col">
          <h3 style="margin:0;font-size:15px">Morocco Rooftop Solar PV Yield</h3>
          <div class="k-grid-2">
            <div class="k-field"><label>Region</label><select id="fs-sol-city" class="k-select">${MOROCCO_SOLAR_PROFILES.map((p) => `<option value="${p.regionCode}"${p.regionCode === "08" ? " selected" : ""}>${escapeHtml(p.city)}</option>`).join("")}</select></div>
            <div class="k-field"><label>System Size (kWp)</label><input id="fs-sol-kwp" class="k-input mono" type="number" value="5" min="0.5" step="0.5" /></div>
          </div>
          <div id="fs-sol-kpis" class="k-grid-2" style="gap:8px"></div>
        </div>
        <div class="k-card k-card-flush" id="fs-sol-chart"></div>
      </div>
    </div>
  </div>`;

  const num = (sel: string, fb = 0) => {
    const v = Number((root.querySelector(sel) as HTMLInputElement).value);
    return Number.isFinite(v) ? v : fb;
  };
  let lastPayroll = computePayroll({ grossMonthlyMad: 15000 });

  const renderPayroll = () => {
    const mode = (root.querySelector("#fs-mode") as HTMLSelectElement).value;
    const amt = Math.max(0, num("#fs-amt", 15000));
    const year = (root.querySelector("#fs-year") as HTMLSelectElement).value as FiscalYearPackId;
    const opts = { year, dependents: num("#fs-deps", 0), cimrEmployeePct: num("#fs-cimr", 0), exemptAllowancesMonthlyMad: num("#fs-exempt", 0) };
    const res = mode === "net" ? solveGrossFromNet(amt, opts) : computePayroll({ ...opts, grossMonthlyMad: amt });
    lastPayroll = res;
    const cmp = comparePayrollYears(res.grossMonthlyMad, opts);

    root.querySelector("#fs-kpis")!.innerHTML = `
      <div class="k-kpi"><span class="k-kpi-label">Gross / Mo</span><span class="k-kpi-value">${formatMad(res.grossMonthlyMad, 2)}</span></div>
      <div class="k-kpi accent"><span class="k-kpi-label">Net Take-Home</span><span class="k-kpi-value">${formatMad(res.netMonthlyMad, 2)}</span></div>
      <div class="k-kpi"><span class="k-kpi-label">IR Net / Mo</span><span class="k-kpi-value">${formatMad(res.irNetMonthlyMad, 2)}</span></div>
      <div class="k-kpi brass"><span class="k-kpi-label">Company Cost</span><span class="k-kpi-value">${formatMad(res.employer.totalCompanyCostMonthlyMad, 2)}</span></div>`;

    root.querySelector("#fs-diff")!.innerHTML = `<span class="k-badge ok" style="margin-right:8px">LF 2026 vs 2024</span>Employee keeps <strong>+${formatMad(cmp.monthlyNetGainVs2024Mad, 2)}/mo</strong> (${formatMad(cmp.annualIrSavingVs2024Mad, 0)}/yr lower IR).`;

    const chartTheme = store.getState().theme === "atelier" ? "paper" : "obsidian";
    root.querySelector("#fs-donut")!.innerHTML = renderDonutChart(
      [
        { label: "Net Salary", value: res.netMonthlyMad },
        { label: "IR Tax", value: res.irNetMonthlyMad },
        { label: "CNSS / AMO", value: res.cnssEmployeeMad + res.ipeEmployeeMad + res.amoEmployeeMad },
        { label: "CIMR", value: Math.max(0.01, res.cimrEmployeeMad) },
      ],
      { title: `Gross Breakdown (LF ${res.year})`, centerLabel: "Gross MAD", width: 460, height: 268, theme: chartTheme }
    );
    root.querySelector("#fs-table")!.innerHTML = `<table class="k-table"><thead><tr><th>Line</th><th class="num">Employee</th><th class="num">Employer</th></tr></thead><tbody>
      <tr><td>CNSS</td><td class="num">${formatMad(res.cnssEmployeeMad, 2)}</td><td class="num">${formatMad(res.employer.cnssSocialBenefitsMad + res.employer.cnssFamilyAllowanceMad, 2)}</td></tr>
      <tr><td>IPE</td><td class="num">${formatMad(res.ipeEmployeeMad, 2)}</td><td class="num">${formatMad(res.employer.cnssIpeMad, 2)}</td></tr>
      <tr><td>AMO</td><td class="num">${formatMad(res.amoEmployeeMad, 2)}</td><td class="num">${formatMad(res.employer.amoBaseMad + res.employer.amoSolidarityMad, 2)}</td></tr>
      <tr><td>CIMR</td><td class="num">${formatMad(res.cimrEmployeeMad, 2)}</td><td class="num">${formatMad(res.employer.cimrMad, 2)}</td></tr>
      <tr><td>IR Net (${res.irBracketRatePct}%)</td><td class="num">${formatMad(res.irNetMonthlyMad, 2)}</td><td class="num">—</td></tr>
    </tbody></table>`;
  };

  const buildSlip = () =>
    renderBulletinDePaieHtml(lastPayroll, {
      companyName: "Atlas Engineering SARL",
      companyNameAr: "شركة أطلس للهندسة",
      companyIce: "003976749 0000 84",
      employeeName: "Salarié Démo",
      employeeRole: "Software Engineer",
      periodLabel: new Date().toISOString().slice(0, 7),
    });

  const renderCorp = () => {
    const rev = Math.max(0, num("#fs-ae-rev", 170000));
    const q = rev / 4;
    const ae = computeAutoEntrepreneurTax({
      activity: (root.querySelector("#fs-ae-act") as HTMLSelectElement).value as "services" | "commerce_industry",
      quarterlyRevenuesMad: [q, q, q, q],
      largestClientAnnualMad: num("#fs-ae-cli", 0),
    });
    root.querySelector("#fs-ae-out")!.innerHTML = `<div class="k-grid-2" style="gap:8px">
      <div class="k-kpi"><span class="k-kpi-label">Cap Used</span><span class="k-kpi-value">${ae.utilizationPct.toFixed(1)}%</span></div>
      <div class="k-kpi accent"><span class="k-kpi-label">AE Tax</span><span class="k-kpi-value">${formatMad(ae.totalAnnualTaxMad)}</span></div>
    </div>${ae.alerts.map((a) => `<div class="k-badge warn" style="height:auto;padding:6px 10px;white-space:normal">${escapeHtml(a)}</div>`).join("")}`;

    const corp = computeCorporateIs({ annualRevenueHtMad: num("#fs-is-rev"), taxableProfitMad: num("#fs-is-prof"), year: "2026" });
    root.querySelector("#fs-is-out")!.innerHTML = `<div class="k-grid-2" style="gap:8px">
      <div class="k-kpi"><span class="k-kpi-label">IS Rate</span><span class="k-kpi-value">${corp.isRatePct}%</span></div>
      <div class="k-kpi accent"><span class="k-kpi-label">Payable (${corp.appliedRegime})</span><span class="k-kpi-value">${formatMad(corp.payableIsMad)}</span></div>
    </div>`;
  };

  const renderEstate = () => {
    const acq = computeAcquisitionCosts({ priceMad: num("#fs-re-price"), kind: (root.querySelector("#fs-re-kind") as HTMLSelectElement).value as PropertyKind });
    root.querySelector("#fs-re-out")!.innerHTML = `<div class="k-grid-2" style="gap:8px">
      <div class="k-kpi brass"><span class="k-kpi-label">Total Fees (${acq.totalFeesPctOfPrice.toFixed(1)}%)</span><span class="k-kpi-value">${formatMad(acq.totalAcquisitionFeesMad)}</span></div>
      <div class="k-kpi accent"><span class="k-kpi-label">Cash Needed</span><span class="k-kpi-value">${formatMad(acq.grandTotalCashMad)}</span></div>
    </div>`;
    const tpi = computeTpiResaleTax({ purchasePriceMad: num("#fs-tpi-buy"), salePriceMad: num("#fs-tpi-sell"), yearsHeld: num("#fs-tpi-yrs") });
    root.querySelector("#fs-tpi-out")!.innerHTML = `<div class="k-grid-2" style="gap:8px">
      <div class="k-kpi"><span class="k-kpi-label">Payable TPI</span><span class="k-kpi-value">${formatMad(tpi.payableTpiMad)}</span></div>
      <div class="k-kpi accent"><span class="k-kpi-label">Net Proceeds</span><span class="k-kpi-value">${formatMad(tpi.netProceedsMad)}</span></div>
    </div>`;
  };

  const renderSolar = () => {
    const cityCode = (root.querySelector("#fs-sol-city") as HTMLSelectElement).value;
    const kwp = Math.max(0.5, num("#fs-sol-kwp", 5));
    const res = estimateSolarPvYield({ cityOrRegionCode: cityCode, systemKwp: kwp });
    root.querySelector("#fs-sol-kpis")!.innerHTML = `
      <div class="k-kpi accent"><span class="k-kpi-label">Annual Yield</span><span class="k-kpi-value">${res.annualYieldKwh.toLocaleString()} kWh</span></div>
      <div class="k-kpi brass"><span class="k-kpi-label">Savings / Yr</span><span class="k-kpi-value">${formatMad(res.annualSavingsMad)}</span></div>
      <div class="k-kpi"><span class="k-kpi-label">Payback</span><span class="k-kpi-value">${res.paybackYears} yrs</span></div>
      <div class="k-kpi"><span class="k-kpi-label">Optimal Tilt</span><span class="k-kpi-value">${res.optimalTiltDeg}°</span></div>`;
    const chartTheme = store.getState().theme === "atelier" ? "paper" : "obsidian";
    root.querySelector("#fs-sol-chart")!.innerHTML = renderBarChart(
      MOROCCO_SOLAR_PROFILES.map((p) => ({ label: p.city.split("/")[0]!.trim(), value: estimateSolarPvYield({ cityOrRegionCode: p.regionCode, systemKwp: kwp }).annualYieldKwh })),
      { title: `Regional PV Yield (${kwp} kWp)`, orientation: "horizontal", sort: "desc", suffix: " kWh", width: 560, height: 360, theme: chartTheme }
    );
  };

  const panels: Record<string, HTMLElement> = {
    payroll: root.querySelector("#fs-payroll")!,
    corp: root.querySelector("#fs-corp")!,
    estate: root.querySelector("#fs-estate")!,
    solar: root.querySelector("#fs-solar")!,
  };
  root.querySelectorAll<HTMLButtonElement>("#fs-tabs button").forEach((b) =>
    b.addEventListener("click", () => {
      const t = b.dataset.tab!;
      root.querySelectorAll("#fs-tabs button").forEach((x) => x.classList.toggle("active", x === b));
      Object.entries(panels).forEach(([k, el]) => { el.hidden = k !== t; });
    })
  );

  ["#fs-mode", "#fs-amt", "#fs-year", "#fs-deps", "#fs-cimr", "#fs-exempt"].forEach((s) => root.querySelector(s)!.addEventListener("input", renderPayroll));
  ["#fs-ae-act", "#fs-ae-cli", "#fs-ae-rev", "#fs-is-rev", "#fs-is-prof"].forEach((s) => root.querySelector(s)!.addEventListener("input", renderCorp));
  ["#fs-re-price", "#fs-re-kind", "#fs-tpi-buy", "#fs-tpi-sell", "#fs-tpi-yrs"].forEach((s) => root.querySelector(s)!.addEventListener("input", renderEstate));
  ["#fs-sol-city", "#fs-sol-kwp"].forEach((s) => root.querySelector(s)!.addEventListener("input", renderSolar));

  root.querySelector("#fs-slip-btn")!.addEventListener("click", () => {
    (root.querySelector("#fs-slip-wrap") as HTMLElement).hidden = false;
    (root.querySelector("#fs-slip-frame") as HTMLIFrameElement).srcdoc = buildSlip();
  });
  root.querySelector("#fs-slip-dl")!.addEventListener("click", () => downloadFile("kharta-bulletin-de-paie.html", buildSlip(), "text/html;charset=utf-8"));

  store.subscribe((s, p) => {
    if (s.theme !== p.theme) { renderPayroll(); renderSolar(); }
    if (s.lastIntent !== p.lastIntent && s.lastIntent?.view === "fiscal") {
      const pl = s.lastIntent.payload ?? {};
      if (pl.tab === "solar") {
        if (pl.regionCode) (root.querySelector("#fs-sol-city") as HTMLSelectElement).value = String(pl.regionCode);
        root.querySelector<HTMLButtonElement>('#fs-tabs button[data-tab="solar"]')?.click();
        renderSolar();
      } else if (pl.amount) {
        (root.querySelector("#fs-amt") as HTMLInputElement).value = String(pl.amount);
        root.querySelector<HTMLButtonElement>('#fs-tabs button[data-tab="payroll"]')?.click();
        renderPayroll();
      }
    }
  });

  renderPayroll();
  renderCorp();
  renderEstate();
  renderSolar();
}
