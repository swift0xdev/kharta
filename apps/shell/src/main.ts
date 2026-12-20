import { escapeHtml, showToast } from "@kharta/design-system";
import { createShellStore, getViewMeta, KHARTA_VIEWS, type ViewId } from "@kharta/shell-core";
import { mountApiView } from "./views/api.js";
import { mountExplorerView } from "./views/explorer.js";
import { mountFiscalView } from "./views/fiscal.js";
import { mountHomeView } from "./views/home.js";
import { mountIntelView } from "./views/intel.js";
import { mountMobilityView } from "./views/mobility.js";
import { mountSettingsView } from "./views/settings.js";
import { mountStudioView } from "./views/studio.js";
import { mountZelligeView } from "./views/zellige.js";

interface KhartaDesktopBridge {
  readonly platform?: string;
  readonly version?: string;
  setTheme?: (theme: "obsidian" | "atelier") => void;
  onNavigate?: (cb: (view: string) => void) => void;
}

const bridge = (window as unknown as { khartaDesktop?: KhartaDesktopBridge }).khartaDesktop;
const platform = bridge?.platform ?? (navigator.userAgent.includes("Mac") ? "darwin" : "win32");
document.body.setAttribute("data-platform", bridge ? platform : "web");

const store = createShellStore();

const MOUNTERS: Record<ViewId, (el: HTMLElement, s: typeof store) => void> = {
  home: mountHomeView,
  studio: mountStudioView,
  intel: mountIntelView,
  mobility: mountMobilityView,
  fiscal: mountFiscalView,
  explorer: mountExplorerView,
  zellige: mountZelligeView,
  api: mountApiView,
  settings: mountSettingsView,
};

const appRoot = document.getElementById("app")!;
appRoot.innerHTML = `<div class="k-app">
  <header class="k-titlebar">
    <div class="k-title-left">
      <div class="k-brand k-no-drag" id="k-brand-home" title="Kharta Home">
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <polygon points="16,2 19.5,11 29,8 22.5,15.5 30,18 21,20 25,29 16,23 7,29 11,20 2,18 9.5,15.5 3,8 12.5,11" stroke="#c9a962" stroke-width="1.9" fill="rgba(201,169,98,0.18)"/>
          <circle cx="16" cy="16" r="3.6" fill="#10b981"/>
        </svg>
        <span class="k-brand-name">Kharta</span>
      </div>

      <div class="k-crumb">
        <span>/</span>
        <strong id="k-crumb-label">Home</strong>
      </div>
    </div>

    <div class="k-title-center k-no-drag">
      <button id="k-cmd-open" class="k-cmd-pill" type="button" aria-label="Open command palette">
        <span class="k-cmd-pill-left">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <span>Search views, regions, IDs, APIs…</span>
        </span>
        <span class="k-kbd">Ctrl+K</span>
      </button>
    </div>

    <div class="k-title-actions k-no-drag">
      <button id="k-tgl-rail" class="k-icon-btn" title="Toggle sidebar (Ctrl+B)" aria-label="Toggle sidebar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="9" y1="4" x2="9" y2="20"/></svg>
      </button>
      <button id="k-tgl-insp" class="k-icon-btn" title="Toggle inspector (Ctrl+I)" aria-label="Toggle inspector">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="15" y1="4" x2="15" y2="20"/></svg>
      </button>
      <button id="k-tgl-theme" class="k-icon-btn" title="Toggle theme (Ctrl+Shift+L)" aria-label="Toggle theme">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
      </button>
    </div>
  </header>

  <div class="k-body">
    <nav class="k-rail" id="k-rail" aria-label="Primary Workspace Navigation">
      ${KHARTA_VIEWS.filter((v) => v.group === "core")
        .map((v) => `<button class="k-nav-item" data-nav="${v.id}" title="${escapeHtml(v.label)} (Ctrl+${v.shortcut})">${v.iconSvg}<span class="k-nav-label">${escapeHtml(v.shortLabel)}</span><span class="k-nav-kbd">${v.shortcut}</span></button>`)
        .join("")}
      <div class="k-rail-sep"></div>
      ${KHARTA_VIEWS.filter((v) => v.group === "tools")
        .map((v) => `<button class="k-nav-item" data-nav="${v.id}" title="${escapeHtml(v.label)} (Ctrl+${v.shortcut})">${v.iconSvg}<span class="k-nav-label">${escapeHtml(v.shortLabel)}</span><span class="k-nav-kbd">${v.shortcut}</span></button>`)
        .join("")}
      <div class="k-rail-spacer"></div>
      <div class="k-rail-sep"></div>
      ${KHARTA_VIEWS.filter((v) => v.group === "system")
        .map((v) => `<button class="k-nav-item" data-nav="${v.id}" title="${escapeHtml(v.label)} (Ctrl+${v.shortcut})">${v.iconSvg}<span class="k-nav-label">${escapeHtml(v.shortLabel)}</span><span class="k-nav-kbd">${v.shortcut}</span></button>`)
        .join("")}
    </nav>

    <main class="k-workspace" id="k-workspace"></main>

    <aside class="k-inspector" id="k-inspector" hidden>
      <div class="k-inspector-head">
        <span id="k-insp-title">Inspector</span>
        <button id="k-insp-close" class="k-icon-btn" style="width:22px;height:22px" aria-label="Close inspector">×</button>
      </div>
      <div class="k-inspector-body" id="k-insp-body">
        <div class="k-empty"><strong>Nothing selected</strong><span>Click a region in Map Studio to inspect RGPH KPIs and jump between workspaces.</span></div>
      </div>
    </aside>
  </div>

  <footer class="k-statusbar">
    <div class="k-status-group">
      <span><i class="k-status-dot"></i>Offline · Local Engine</span>
      <span class="k-status-brass">12/75/1,502 Verified</span>
      <span id="k-st-coords">33.573°N 7.590°W</span>
    </div>
    <div class="k-status-group">
      <span id="k-st-lat">Ready</span>
      <span>Studio OS v1.0.1</span>
    </div>
  </footer>
</div>

<div id="k-palette-bd" class="k-palette-backdrop" role="dialog" aria-modal="true" aria-label="Command palette" aria-hidden="true" hidden>
  <div class="k-palette">
    <div class="k-palette-input-row">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <input id="k-palette-in" class="k-palette-input" type="text" placeholder="Jump to workspace, Moroccan ID, city, or action…" autocomplete="off" spellcheck="false" />
      <span class="k-kbd">Esc</span>
    </div>
    <div id="k-palette-list" class="k-palette-list"></div>
    <div class="k-palette-foot"><span>↑↓ Navigate</span><span>↵ Run</span><span>Esc Close</span></div>
  </div>
</div>`;

const wsHost = document.getElementById("k-workspace")!;
const mountedViews = new Map<ViewId, HTMLElement>();

const ensureViewMounted = (id: ViewId) => {
  if (!mountedViews.has(id)) {
    const el = document.createElement("section");
    el.className = "k-view";
    el.id = `view-${id}`;
    wsHost.appendChild(el);
    mountedViews.set(id, el);
    MOUNTERS[id](el, store);
  }
  mountedViews.forEach((el, vid) => {
    const active = vid === id;
    el.hidden = !active;
    if (active && id === "home") el.scrollTop = 0;
  });
};

const VIEW_HINTS: Readonly<Record<ViewId, { title: string; body: string }>> = {
  home: { title: "Quick Tips", body: "Press Ctrl+K to jump anywhere, Ctrl+1…8 to switch views, or enter any Moroccan phone, plate, CNIE, or bank code." },
  studio: { title: "Map Studio", body: "Click any of Morocco's 12 verified regions to load RGPH 2024 KPIs, solar yield links, and Casablanca route actions." },
  intel: { title: "Intel Hub", body: "Select an Omni Search result card to inspect structured metadata, plate graphics, and CNDP Loi 09-08 notes." },
  mobility: { title: "Mobility Lab", body: "Compare Fastest, Cheapest, and Lowest CO₂ corridors or drag K (1–8) to optimize national fulfillment hubs." },
  fiscal: { title: "Fiscal & Solar Lab", body: "Switch CGI 2024–2026 packs live, preview sandboxed Bulletin de Paie, and compare regional solar PV outputs." },
  explorer: { title: "RGPH 2024 Atlas", body: "Browse 12 regions, 83 census units (75 provinces + 8 Casa arr.), and 1,503 communes. Click a region row to locate it on the map." },
  zellige: { title: "Zellige CAD", body: "Tune fold symmetry, Hankin contact angle, inner valley, and radius, then export SVG, CNC DXF, 3D OBJ, or GLSL." },
  api: { title: "API Console", body: "Test all 77 offline OpenAPI 3.1 endpoints directly against the embedded localhost server and copy ready-to-run cURL." },
  settings: { title: "Settings", body: "Switch Obsidian Dark / Atelier Light, inspect territory verification seals, and review keyboard shortcuts." },
};

const renderInspector = () => {
  const s = store.getState();
  const insp = s.inspector;
  const host = document.getElementById("k-insp-body")!;
  const titleEl = document.getElementById("k-insp-title")!;
  if (!insp) {
    const hint = VIEW_HINTS[s.activeView];
    titleEl.textContent = "Inspector";
    host.innerHTML = `<div class="k-empty"><strong>${escapeHtml(hint.title)}</strong><span>${escapeHtml(hint.body)}</span></div>`;
    return;
  }
  titleEl.textContent = insp.title;
  host.innerHTML = `
    <div class="k-row-between">
      <div>${insp.subtitle ? `<div dir="rtl" style="color:var(--k-brass);font-size:14px;font-weight:600">${escapeHtml(insp.subtitle)}</div>` : ""}</div>
      ${insp.badge ? `<span class="k-badge ${insp.badgeTone ?? "info"}">${escapeHtml(insp.badge)}</span>` : ""}
    </div>
    ${insp.html}
    ${insp.actions?.length ? `<div class="k-divider"></div><div class="k-col" style="gap:6px">${insp.actions.map((a, i) => `<button class="k-btn${a.tone === "primary" ? " k-btn-primary" : ""}" data-act="${i}">${escapeHtml(a.label)}</button>`).join("")}</div>` : ""}`;
  host.querySelectorAll<HTMLButtonElement>("[data-act]").forEach((btn) =>
    btn.addEventListener("click", () => insp.actions?.[Number(btn.dataset.act)]?.onClick())
  );
};

const syncShell = () => {
  const s = store.getState();
  document.documentElement.setAttribute("data-theme", s.theme);
  bridge?.setTheme?.(s.theme);
  document.getElementById("k-rail")!.classList.toggle("open", s.sidebarOpen);
  document.getElementById("k-inspector")!.hidden = !s.inspectorOpen;
  document.getElementById("k-tgl-rail")!.classList.toggle("active", s.sidebarOpen);
  document.getElementById("k-tgl-insp")!.classList.toggle("active", s.inspectorOpen);
  document.getElementById("k-st-coords")!.textContent = s.statusCoords;
  document.getElementById("k-st-lat")!.textContent = s.statusLatencyMs > 0 ? `${s.statusLatencyMs.toFixed(1)}ms` : "Ready";
  document.getElementById("k-crumb-label")!.textContent =
    s.activeView === "studio" && s.selectedTerritory ? s.breadcrumb : getViewMeta(s.activeView).label;
  document.querySelectorAll<HTMLButtonElement>("[data-nav]").forEach((b) =>
    b.classList.toggle("active", b.dataset.nav === s.activeView)
  );
  ensureViewMounted(s.activeView);
};

store.subscribe((s, p) => {
  syncShell();
  if (s.inspector !== p.inspector || (s.activeView !== p.activeView && !s.inspector)) renderInspector();
});

// Wire controls
document.getElementById("k-brand-home")!.addEventListener("click", () => store.navigate("home"));
document.getElementById("k-tgl-rail")!.addEventListener("click", () => store.toggleSidebar());
document.getElementById("k-tgl-insp")!.addEventListener("click", () => store.toggleInspector());
document.getElementById("k-insp-close")!.addEventListener("click", () => store.toggleInspector(false));
document.getElementById("k-tgl-theme")!.addEventListener("click", () => {
  store.toggleTheme();
  showToast(`Switched to ${store.getState().theme === "obsidian" ? "Obsidian Dark" : "Atelier Light"}`, { tone: "info", durationMs: 1400 });
});
document.querySelectorAll<HTMLButtonElement>("[data-nav]").forEach((b) =>
  b.addEventListener("click", () => store.navigate(b.dataset.nav as ViewId))
);

// Universal Command Palette
interface PaletteEntry {
  readonly group: string;
  readonly label: string;
  readonly meta: string;
  readonly run: () => void;
}
const STATIC_CMDS: readonly PaletteEntry[] = [
  ...KHARTA_VIEWS.map((v) => ({ group: "Workspaces", label: v.label, meta: `Ctrl+${v.shortcut}`, run: () => store.navigate(v.id) })),
  { group: "Actions", label: "Toggle Obsidian / Atelier Theme", meta: "Ctrl+Shift+L", run: () => store.toggleTheme() },
  { group: "Actions", label: "Toggle Left Rail", meta: "Ctrl+B", run: () => store.toggleSidebar() },
  { group: "Actions", label: "Toggle Inspector", meta: "Ctrl+I", run: () => store.toggleInspector() },
  { group: "Quick Recipes", label: "Decode Plate 12345-أ-26 (Marrakech)", meta: "Intel Hub", run: () => store.navigate("intel", { query: "12345-أ-26" }) },
  { group: "Quick Recipes", label: "Route Tanger → Dakhla", meta: "Mobility", run: () => store.navigate("mobility", { from: "tanger", to: "dakhla", tab: "route" }) },
  { group: "Quick Recipes", label: "Optimize 3 National Warehouses", meta: "P-Median", run: () => store.navigate("mobility", { tab: "hubs", k: 3 }) },
  { group: "Quick Recipes", label: "Compute LF 2026 Payroll (15,000 MAD)", meta: "Fiscal", run: () => store.navigate("fiscal", { amount: 15000, tab: "payroll" }) },
  { group: "Quick Recipes", label: "Open 12-Fold Zellige CAD", meta: "CAD", run: () => store.navigate("zellige", { fold: 12 }) },
];

const palBd = document.getElementById("k-palette-bd")!;
const palIn = document.getElementById("k-palette-in") as HTMLInputElement;
const palList = document.getElementById("k-palette-list")!;
let palFiltered: PaletteEntry[] = [...STATIC_CMDS];
let palIdx = 0;

const renderPalette = () => {
  const q = palIn.value.trim().toLowerCase();
  const base = q
    ? STATIC_CMDS.filter((c) => `${c.group} ${c.label} ${c.meta}`.toLowerCase().includes(q))
    : [...STATIC_CMDS];
  if (q) {
    base.push({
      group: "Direct Lookup",
      label: `Inspect "${palIn.value.trim()}" in Intel Hub`,
      meta: "Omni",
      run: () => { store.recordQuery(palIn.value.trim()); store.navigate("intel", { query: palIn.value.trim() }); },
    });
  }
  palFiltered = base;
  palIdx = Math.min(palIdx, Math.max(0, palFiltered.length - 1));
  let lastGroup = "";
  palList.innerHTML = palFiltered
    .map((c, i) => {
      const head = c.group !== lastGroup ? `<div class="k-palette-group">${escapeHtml(c.group)}</div>` : "";
      lastGroup = c.group;
      return `${head}<div class="k-palette-item${i === palIdx ? " active" : ""}" data-pi="${i}"><span>${escapeHtml(c.label)}</span><span class="k-palette-meta">${escapeHtml(c.meta)}</span></div>`;
    })
    .join("");
  palList.querySelectorAll<HTMLElement>("[data-pi]").forEach((el) =>
    el.addEventListener("click", () => {
      const cmd = palFiltered[Number(el.dataset.pi)];
      closePalette();
      cmd?.run();
    })
  );
};

const openPalette = () => {
  palBd.hidden = false;
  palBd.setAttribute("aria-hidden", "false");
  requestAnimationFrame(() => palBd.classList.add("open"));
  palIn.value = "";
  palIdx = 0;
  renderPalette();
  requestAnimationFrame(() => palIn.focus());
};
const closePalette = () => {
  palBd.classList.remove("open");
  palBd.setAttribute("aria-hidden", "true");
  window.setTimeout(() => {
    if (!palBd.classList.contains("open")) palBd.hidden = true;
  }, 150);
};

document.getElementById("k-cmd-open")!.addEventListener("click", openPalette);
palBd.addEventListener("click", (e) => { if (e.target === palBd) closePalette(); });
palIn.addEventListener("input", () => { palIdx = 0; renderPalette(); });

document.addEventListener("keydown", (e) => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (palBd.classList.contains("open")) closePalette(); else openPalette();
  } else if (e.key === "Escape" && palBd.classList.contains("open")) {
    closePalette();
  } else if (palBd.classList.contains("open")) {
    if (e.key === "ArrowDown") { e.preventDefault(); palIdx = Math.min(palFiltered.length - 1, palIdx + 1); renderPalette(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); palIdx = Math.max(0, palIdx - 1); renderPalette(); }
    else if (e.key === "Enter" && palFiltered[palIdx]) { e.preventDefault(); const cmd = palFiltered[palIdx]; closePalette(); cmd?.run(); }
  } else if (mod && e.shiftKey && e.key.toLowerCase() === "l") {
    e.preventDefault(); store.toggleTheme();
  } else if (mod && e.key.toLowerCase() === "b") {
    e.preventDefault(); store.toggleSidebar();
  } else if (mod && e.key.toLowerCase() === "i") {
    e.preventDefault(); store.toggleInspector();
  } else if (mod && e.key === ",") {
    e.preventDefault(); store.navigate("settings");
  } else if (mod && !e.shiftKey && !e.altKey) {
    const n = Number(e.key);
    const match = KHARTA_VIEWS.find((v) => v.shortcut === String(n));
    if (match && n >= 1 && n <= 8) {
      e.preventDefault();
      store.navigate(match.id);
    }
  }
});

// Electron tray deep-link listener
bridge?.onNavigate?.((v) => {
  if (KHARTA_VIEWS.some((x) => x.id === v)) store.navigate(v as ViewId);
});

syncShell();
