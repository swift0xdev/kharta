import type { ShellStore } from "@kharta/shell-core";

export function mountSettingsView(root: HTMLElement, store: ShellStore): void {
  root.innerHTML = `<div class="k-view-scroll" style="max-width:860px">
    <div class="k-page-head">
      <div>
        <h2 class="k-page-title">Settings &amp; Diagnostics</h2>
        <p class="k-page-sub">Appearance, local engine diagnostics, keyboard shortcuts, and privacy verification.</p>
      </div>
    </div>

    <div class="k-col">
      <div class="k-card k-col">
        <div class="k-section-title" style="margin:0">Appearance</div>
        <div class="k-row-between">
          <div><strong>Workspace Theme</strong><div class="k-dim">Syncs across all views, charts, and Electron window chrome</div></div>
          <div class="k-seg" id="set-theme">
            <button data-theme="obsidian">Obsidian Dark</button>
            <button data-theme="atelier">Atelier Light</button>
          </div>
        </div>
        <div class="k-divider"></div>
        <div class="k-row-between">
          <div><strong>Sidebar Default</strong><div class="k-dim">Expand or collapse navigation labels (Ctrl+B)</div></div>
          <button id="set-sb" class="k-switch" type="button" aria-label="Toggle sidebar"></button>
        </div>
      </div>

      <div class="k-card k-col">
        <div class="k-section-title" style="margin:0">Runtime Diagnostics</div>
        <div class="k-kv" id="set-diag">
          <div class="k-kv-row"><span class="k-kv-key">Shell Edition</span><span class="k-kv-val mono">Kharta Studio OS v1.0.1</span></div>
          <div class="k-kv-row"><span class="k-kv-key">Local Endpoint</span><span class="k-kv-val mono">${location.origin}</span></div>
          <div class="k-kv-row"><span class="k-kv-key">API Health</span><span class="k-kv-val mono" id="set-health">Checking…</span></div>
          <div class="k-kv-row"><span class="k-kv-key">Territory Seal</span><span class="k-kv-val"><span class="k-badge brass">12/12 Regions · 35.922°N → 20.770°N</span></span></div>
          <div class="k-kv-row"><span class="k-kv-key">Privacy Posture</span><span class="k-kv-val"><span class="k-badge ok">0 Cloud Calls · CNDP Loi 09-08</span></span></div>
        </div>
      </div>

      <div class="k-card k-col">
        <div class="k-section-title" style="margin:0">Keyboard Shortcuts</div>
        <div class="k-kv">
          <div class="k-kv-row"><span class="k-kv-key">Universal Command Palette</span><span class="k-kbd">Ctrl+K</span></div>
          <div class="k-kv-row"><span class="k-kv-key">Switch Workspace Views</span><span class="k-kbd">Ctrl+1 … 8</span></div>
          <div class="k-kv-row"><span class="k-kv-key">Toggle Left Rail</span><span class="k-kbd">Ctrl+B</span></div>
          <div class="k-kv-row"><span class="k-kv-key">Toggle Right Inspector</span><span class="k-kbd">Ctrl+I</span></div>
          <div class="k-kv-row"><span class="k-kv-key">Toggle Dark / Light Theme</span><span class="k-kbd">Ctrl+Shift+L</span></div>
          <div class="k-kv-row"><span class="k-kv-key">Open Settings</span><span class="k-kbd">Ctrl+,</span></div>
        </div>
      </div>
    </div>
  </div>`;

  const sync = () => {
    const s = store.getState();
    root.querySelectorAll<HTMLButtonElement>("#set-theme button").forEach((b) =>
      b.classList.toggle("active", b.dataset.theme === s.theme)
    );
    (root.querySelector("#set-sb") as HTMLElement).classList.toggle("on", s.sidebarOpen);
  };
  sync();
  store.subscribe(sync);

  root.querySelectorAll<HTMLButtonElement>("#set-theme button").forEach((b) =>
    b.addEventListener("click", () => store.setTheme(b.dataset.theme as "obsidian" | "atelier"))
  );
  root.querySelector("#set-sb")!.addEventListener("click", () => store.toggleSidebar());

  fetch("/v1/health")
    .then((r) => r.json())
    .then((j: { status: string; version: string }) => {
      (root.querySelector("#set-health") as HTMLElement).textContent = `${j.status.toUpperCase()} (API v${j.version})`;
    })
    .catch(() => {
      (root.querySelector("#set-health") as HTMLElement).textContent = "Unavailable";
    });
}
