import { copyText, downloadFile, escapeHtml } from "@kharta/design-system";
import type { ShellStore } from "@kharta/shell-core";
import {
  buildZelligeRosette,
  exportZelligeDxf,
  exportZelligeGlsl,
  exportZelligeObj,
  exportZelligeSvg,
  ZELLIGE_PALETTES,
  type SymmetryFold,
  type ZelligePaletteId,
} from "@kharta/zellige";

const PALETTE_LIST: readonly { id: ZelligePaletteId; label: string; city: string; dots: readonly string[] }[] = [
  { id: "fez-cobalt", label: "Fez Cobalt", city: "Fès", dots: ["#003875", "#008060", "#d4af37"] },
  { id: "emerald-royal", label: "Emerald Royal", city: "Rabat", dots: ["#006233", "#0b3d2e", "#d4af37"] },
  { id: "marrakech-terracotta", label: "Terracotta", city: "Marrakech", dots: ["#a8442a", "#d97742", "#e8c49a"] },
  { id: "ivory-brass", label: "Ivory Brass", city: "Meknès", dots: ["#c9a962", "#f5f0e1", "#2b2518"] },
  { id: "obsidian-cyan", label: "Obsidian Cyan", city: "0xswift", dots: ["#0ea5e9", "#10b981", "#0f172a"] },
];

export function mountZelligeView(root: HTMLElement, store: ShellStore): void {
  root.classList.add("flush");
  root.innerHTML = `<div class="k-split">
    <aside class="k-split-side k-pad k-col" style="width:236px">
      <div class="k-section-title" style="margin:0">Heritage Palettes</div>
      <div class="k-col" style="gap:6px" id="zl-palettes">
        ${PALETTE_LIST.map(
          (p) => `<button class="zl-preset${p.id === "fez-cobalt" ? " active" : ""}" data-pal="${p.id}">
            <div><div style="font-size:12px;font-weight:600">${escapeHtml(p.label)}</div><div class="k-dim">${escapeHtml(p.city)}</div></div>
            <span class="zl-swatches">${p.dots.map((c) => `<i style="background:${c}"></i>`).join("")}</span>
          </button>`
        ).join("")}
      </div>
      <div class="k-divider"></div>
      <div class="k-section-title" style="margin:0">Geometry Metrics</div>
      <div class="k-kv">
        <div class="k-kv-row"><span class="k-kv-key">Faces</span><span class="k-kv-val mono" id="zl-faces">—</span></div>
        <div class="k-kv-row"><span class="k-kv-key">Segments</span><span class="k-kv-val mono" id="zl-segs">—</span></div>
        <div class="k-kv-row"><span class="k-kv-key">Symmetry</span><span class="k-kv-val mono" id="zl-sym">12-fold</span></div>
      </div>
    </aside>

    <div class="k-split-main k-dot-canvas">
      <div class="zl-stage" id="zl-stage"></div>
      <div class="k-floating-bar">
        <button class="k-btn k-btn-sm" id="zl-svg">SVG</button>
        <button class="k-btn k-btn-sm" id="zl-dxf">CNC DXF</button>
        <button class="k-btn k-btn-sm" id="zl-obj">3D OBJ</button>
        <button class="k-btn k-btn-sm k-btn-primary" id="zl-glsl">Copy GLSL</button>
      </div>
    </div>

    <aside class="k-split-side right k-pad k-col" style="width:264px">
      <div class="k-section-title" style="margin:0">Rosette Properties</div>
      <div class="k-field">
        <label>Symmetry Fold</label>
        <div class="k-seg" id="zl-folds" style="display:grid;grid-template-columns:repeat(5,1fr)">
          ${[6, 8, 10, 12, 16].map((f) => `<button data-fold="${f}" class="${f === 12 ? "active" : ""}">${f}</button>`).join("")}
        </div>
      </div>
      <div class="k-field">
        <label>Contact Angle <strong class="mono" id="zl-v-angle">60°</strong></label>
        <input id="zl-angle" class="k-range" type="range" min="35" max="80" value="60" />
      </div>
      <div class="k-field">
        <label>Inner Valley <strong class="mono" id="zl-v-inner">0.46</strong></label>
        <input id="zl-inner" class="k-range" type="range" min="25" max="72" value="46" />
      </div>
      <div class="k-field">
        <label>Radius <strong class="mono" id="zl-v-rad">96 mm</strong></label>
        <input id="zl-rad" class="k-range" type="range" min="48" max="150" value="96" />
      </div>
      <div class="k-divider"></div>
      <div class="k-section-title" style="margin:0">GLSL Fragment Preview</div>
      <pre class="k-code" id="zl-code" style="flex:1;max-height:260px"></pre>
    </aside>
  </div>`;

  let fold: SymmetryFold = 12;
  let palette: ZelligePaletteId = "fez-cobalt";
  let angle = 60;
  let inner = 0.46;
  let radius = 96;

  // Ensure palette typing stays valid
  void ZELLIGE_PALETTES;

  const render = () => {
    const cell = buildZelligeRosette({ fold, radius, palette, contactAngleDeg: angle, innerRadiusRatio: inner });
    const svg = exportZelligeSvg(cell, { palette });
    root.querySelector("#zl-stage")!.innerHTML = svg;
    (root.querySelector("#zl-faces") as HTMLElement).textContent = String(cell.polygons.length);
    (root.querySelector("#zl-segs") as HTMLElement).textContent = String(cell.segments.length);
    (root.querySelector("#zl-sym") as HTMLElement).textContent = `${fold}-fold`;
    (root.querySelector("#zl-code") as HTMLElement).textContent = exportZelligeGlsl({ fold, palette }).slice(0, 900);
  };

  root.querySelectorAll<HTMLButtonElement>("#zl-palettes button").forEach((b) =>
    b.addEventListener("click", () => {
      palette = b.dataset.pal as ZelligePaletteId;
      root.querySelectorAll("#zl-palettes button").forEach((x) => x.classList.toggle("active", x === b));
      render();
    })
  );
  root.querySelectorAll<HTMLButtonElement>("#zl-folds button").forEach((b) =>
    b.addEventListener("click", () => {
      fold = Number(b.dataset.fold) as SymmetryFold;
      root.querySelectorAll("#zl-folds button").forEach((x) => x.classList.toggle("active", x === b));
      render();
    })
  );
  root.querySelector("#zl-angle")!.addEventListener("input", (e) => {
    angle = Number((e.target as HTMLInputElement).value);
    (root.querySelector("#zl-v-angle") as HTMLElement).textContent = `${angle}°`;
    render();
  });
  root.querySelector("#zl-inner")!.addEventListener("input", (e) => {
    inner = Number((e.target as HTMLInputElement).value) / 100;
    (root.querySelector("#zl-v-inner") as HTMLElement).textContent = inner.toFixed(2);
    render();
  });
  root.querySelector("#zl-rad")!.addEventListener("input", (e) => {
    radius = Number((e.target as HTMLInputElement).value);
    (root.querySelector("#zl-v-rad") as HTMLElement).textContent = `${radius} mm`;
    render();
  });

  root.querySelector("#zl-svg")!.addEventListener("click", () => {
    const cell = buildZelligeRosette({ fold, radius, palette, contactAngleDeg: angle, innerRadiusRatio: inner });
    downloadFile(`kharta-zellige-${fold}fold.svg`, exportZelligeSvg(cell, { palette }), "image/svg+xml");
  });
  root.querySelector("#zl-dxf")!.addEventListener("click", () => {
    const cell = buildZelligeRosette({ fold, radius, palette, contactAngleDeg: angle, innerRadiusRatio: inner });
    downloadFile(`kharta-zellige-${fold}fold.dxf`, exportZelligeDxf(cell), "application/dxf");
  });
  root.querySelector("#zl-obj")!.addEventListener("click", () => {
    const cell = buildZelligeRosette({ fold, radius, palette, contactAngleDeg: angle, innerRadiusRatio: inner });
    downloadFile(`kharta-zellige-${fold}fold.obj`, exportZelligeObj(cell), "text/plain");
  });
  root.querySelector("#zl-glsl")!.addEventListener("click", () => copyText(exportZelligeGlsl({ fold, palette }), "GLSL shader copied"));

  store.subscribe((s, p) => {
    if (s.lastIntent !== p.lastIntent && s.lastIntent?.view === "zellige" && s.lastIntent.payload?.fold) {
      fold = Number(s.lastIntent.payload.fold) as SymmetryFold;
      root.querySelectorAll("#zl-folds button").forEach((x) => x.classList.toggle("active", Number((x as HTMLElement).dataset.fold) === fold));
      render();
    }
  });

  render();
}
