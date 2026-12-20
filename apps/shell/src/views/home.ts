import { escapeHtml, renderPlateInlineHtml } from "@kharta/design-system";
import { KHARTA_VIEWS, type ShellStore, type ViewId } from "@kharta/shell-core";

export function mountHomeView(root: HTMLElement, store: ShellStore): void {
  const apps = KHARTA_VIEWS.filter((v) => v.id !== "home");

  root.innerHTML = `<div class="k-view-scroll">
    <section class="h-hero">
      <div class="h-hero-top">
        <div>
          <h1 class="h-hero-title">Kharta Studio OS <span class="ar" dir="rtl">خريطة</span></h1>
          <p class="h-hero-sub">Offline Morocco cartography, identifier intelligence, tax law, mobility routing &amp; parametric Zellige CAD — unified in one workspace.</p>
        </div>
        <div class="k-row">
          <span class="k-badge ok">● 100% Offline</span>
          <span class="k-badge brass">12/12 Verified</span>
        </div>
      </div>

      <form id="h-omni" class="h-omni-bar" autocomplete="off">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input id="h-omni-input" type="text" placeholder="Inspect any Moroccan phone (0661...), plate (12345-أ-26), CNIE (BE123456), bank (007), airport (CMN), or city..." />
        <button class="k-btn k-btn-primary k-btn-sm" type="submit">Inspect</button>
      </form>

      <div class="h-recipe-row">
        <button class="k-btn k-btn-sm" data-recipe="plate">Decode Plate 26</button>
        <button class="k-btn k-btn-sm" data-recipe="route">Route Tanger → Dakhla</button>
        <button class="k-btn k-btn-sm" data-recipe="payroll">LF 2026 Payroll (15k MAD)</button>
        <button class="k-btn k-btn-sm" data-recipe="hubs">Optimize 3 Warehouses</button>
        <button class="k-btn k-btn-sm" data-recipe="zellige">12-Fold Zellige CAD</button>
        <a class="k-btn k-btn-sm k-btn-ghost" href="/studio/" target="_blank" rel="noopener">Open WebGL2 3D Canvas ↗</a>
      </div>
    </section>

    <div class="k-section-title">Verified National Dataset</div>
    <section class="k-grid-6" style="margin-bottom:22px">
      <div class="k-kpi brass"><span class="k-kpi-label">Regions</span><span class="k-kpi-value">12</span><span class="k-kpi-sub">35.9°N → 20.8°N</span></div>
      <div class="k-kpi"><span class="k-kpi-label">Provinces</span><span class="k-kpi-value">75</span><span class="k-kpi-sub">83 census units</span></div>
      <div class="k-kpi"><span class="k-kpi-label">Communes</span><span class="k-kpi-value">1,502</span><span class="k-kpi-sub">1,503 eco records</span></div>
      <div class="k-kpi accent"><span class="k-kpi-label">Quarters</span><span class="k-kpi-value">10,471</span><span class="k-kpi-sub">Multi-script search</span></div>
      <div class="k-kpi"><span class="k-kpi-label">API Routes</span><span class="k-kpi-value">77</span><span class="k-kpi-sub">OpenAPI 3.1 local</span></div>
      <div class="k-kpi accent"><span class="k-kpi-label">Cloud Calls</span><span class="k-kpi-value">0</span><span class="k-kpi-sub">CNDP Loi 09-08</span></div>
    </section>

    <div class="k-section-title">Workspaces</div>
    <section class="k-grid-4" id="h-apps">
      ${apps
        .map(
          (v) => `<div class="k-card k-card-interactive h-app-card" data-view="${escapeHtml(v.id)}" role="button" tabindex="0">
            <div class="h-app-head">
              <span class="h-app-icon">${v.iconSvg}</span>
              <span class="k-kbd">Ctrl+${escapeHtml(v.shortcut)}</span>
            </div>
            <h3>${escapeHtml(v.label)}</h3>
            <p>${escapeHtml(v.description)}</p>
          </div>`
        )
        .join("")}
    </section>

    <div class="k-section-title" style="margin-top:22px">Recent Queries</div>
    <div class="k-row-wrap" id="h-recent"></div>
  </div>`;

  const renderRecent = () => {
    const host = root.querySelector("#h-recent")!;
    host.innerHTML = store
      .getState()
      .recentQueries.map((q) => `<button class="k-btn k-btn-sm" data-recent="${escapeHtml(q)}">${renderPlateInlineHtml(q)}</button>`)
      .join("");
    host.querySelectorAll<HTMLButtonElement>("[data-recent]").forEach((btn) =>
      btn.addEventListener("click", () => {
        store.navigate("intel", { query: btn.dataset.recent! });
      })
    );
  };
  renderRecent();
  store.subscribe((s, p) => {
    if (s.recentQueries !== p.recentQueries) renderRecent();
  });

  root.querySelector("#h-omni")!.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = (root.querySelector("#h-omni-input") as HTMLInputElement).value.trim();
    if (!val) return;
    store.recordQuery(val);
    store.navigate("intel", { query: val });
  });

  root.querySelectorAll<HTMLElement>("[data-view]").forEach((card) => {
    const go = () => store.navigate(card.dataset.view as ViewId);
    card.addEventListener("click", go);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go();
      }
    });
  });

  root.querySelectorAll<HTMLButtonElement>("[data-recipe]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const r = btn.dataset.recipe;
      if (r === "plate") store.navigate("intel", { query: "12345-أ-26" });
      else if (r === "route") store.navigate("mobility", { from: "tanger", to: "dakhla", tab: "route" });
      else if (r === "payroll") store.navigate("fiscal", { amount: 15000, tab: "payroll" });
      else if (r === "hubs") store.navigate("mobility", { tab: "hubs", k: 3 });
      else if (r === "zellige") store.navigate("zellige", { fold: 12 });
    });
  });
}
