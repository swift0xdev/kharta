import {
  buildZelligeField,
  buildZelligeRosette,
  exportZelligeCss,
  exportZelligeDxf,
  exportZelligeGlsl,
  exportZelligeObj,
  exportZelligeSvg,
  ZELLIGE_PALETTES,
  type SymmetryFold,
  type ZelligeConfig,
  type ZelligePaletteId,
} from "@kharta/zellige";

interface LabState {
  fold: SymmetryFold;
  palette: ZelligePaletteId;
  contactAngleDeg: number;
  innerRatio: number;
  mortarGap: number;
  rotationDeg: number;
  grid: number;
  radius: number;
  includeOuterRing: boolean;
  showWire: boolean;
  previewKind: "css" | "glsl" | "dxf" | "obj";
}

const state: LabState = {
  fold: 8,
  palette: "fez-cobalt",
  contactAngleDeg: 60,
  innerRatio: 0.46,
  mortarGap: 1.4,
  rotationDeg: 0,
  grid: 3,
  radius: 72,
  includeOuterRing: true,
  showWire: false,
  previewKind: "glsl",
};

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

function toast(msg: string): void {
  const el = $("toast");
  el.textContent = msg;
  el.hidden = false;
  window.setTimeout(() => { el.hidden = true; }, 2200);
}

function downloadText(name: string, content: string, mime: string): void {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type: mime }));
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function currentConfig(): ZelligeConfig {
  return {
    fold: state.fold,
    radius: state.radius,
    contactAngleDeg: state.contactAngleDeg,
    innerRatio: state.innerRatio,
    mortarGap: state.mortarGap,
    palette: state.palette,
    rotationDeg: state.rotationDeg,
    includeOuterRing: state.includeOuterRing,
    tileCols: state.grid,
    tileRows: state.grid,
  };
}

function renderPresets(): void {
  const box = $("presets");
  box.innerHTML = "";
  for (const pal of Object.values(ZELLIGE_PALETTES)) {
    const btn = document.createElement("button");
    btn.className = `preset-card${pal.id === state.palette ? " active" : ""}`;
    btn.innerHTML =
      `<div class="dots">` +
      `<span class="dot" style="background:${pal.core}"></span>` +
      `<span class="dot" style="background:${pal.petal}"></span>` +
      `<span class="dot" style="background:${pal.kite}"></span>` +
      `<span class="dot" style="background:${pal.border}"></span>` +
      `</div><strong>${pal.name}</strong><small>${pal.city}</small>`;
    btn.addEventListener("click", () => {
      state.palette = pal.id;
      renderPresets();
      render();
    });
    box.appendChild(btn);
  }
}

function render(): void {
  const cfg = currentConfig();
  const cell = state.grid > 1 ? buildZelligeField(cfg) : buildZelligeRosette(cfg);
  let svg = exportZelligeSvg(cell, cfg);

  if (state.showWire) {
    const rays = cell.segments
      .map(
        (s) =>
          `<line x1="${s.a.x.toFixed(1)}" y1="${s.a.y.toFixed(1)}" x2="${s.b.x.toFixed(1)}" y2="${s.b.y.toFixed(1)}" stroke="#f8fafc" stroke-opacity="0.45" stroke-width="0.6" stroke-dasharray="2 2"/>`
      )
      .join("");
    svg = svg.replace("</svg>", `${rays}</svg>`);
  }

  $("stage").innerHTML = svg;
  $("st-faces").textContent = String(cell.faces.length);
  $("st-segs").textContent = String(cell.segments.length);
  $("st-pal").textContent = ZELLIGE_PALETTES[state.palette].city;

  const single = buildZelligeRosette(cfg);
  let preview = "";
  if (state.previewKind === "glsl") {
    $("code-title").textContent = `GLSL Fragment Shader (${state.fold}-fold · ${state.palette})`;
    preview = exportZelligeGlsl(cfg);
  } else if (state.previewKind === "css") {
    $("code-title").textContent = `CSS Data-URI Pattern (${state.fold}-fold)`;
    preview = exportZelligeCss(single, cfg);
  } else if (state.previewKind === "dxf") {
    $("code-title").textContent = `AutoCAD R12 DXF Preview (${cell.faces.length} closed polylines)`;
    preview = exportZelligeDxf(single, "mm").slice(0, 1400) + "\n…";
  } else {
    $("code-title").textContent = `Wavefront 3D .OBJ Preview`;
    preview = exportZelligeObj(single).slice(0, 1400) + "\n…";
  }
  $("code-preview").textContent = preview;
}

function wire(): void {
  renderPresets();
  document.querySelectorAll<HTMLButtonElement>("#folds .seg").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#folds .seg").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.fold = Number(btn.dataset.fold) as SymmetryFold;
      render();
    });
  });

  const bindRange = (id: string, onVal: (v: number) => void) => {
    $(id).addEventListener("input", (e) => {
      onVal(Number((e.target as HTMLInputElement).value));
      render();
    });
  };
  bindRange("sl-angle", (v) => { state.contactAngleDeg = v; $("v-angle").textContent = `${v}°`; });
  bindRange("sl-inner", (v) => { state.innerRatio = v / 100; $("v-inner").textContent = (v / 100).toFixed(2); });
  bindRange("sl-mortar", (v) => { state.mortarGap = v / 10; $("v-mortar").textContent = `${(v / 10).toFixed(1)} px`; });
  bindRange("sl-rot", (v) => { state.rotationDeg = v; $("v-rot").textContent = `${v}°`; });
  bindRange("sl-cols", (v) => { state.grid = v; $("v-cols").textContent = `${v}×${v}`; });
  bindRange("sl-radius", (v) => { state.radius = v; $("v-radius").textContent = `${v} mm`; });

  $("chk-ring").addEventListener("change", (e) => { state.includeOuterRing = (e.target as HTMLInputElement).checked; render(); });
  $("chk-wire").addEventListener("change", (e) => { state.showWire = (e.target as HTMLInputElement).checked; render(); });

  $("exp-svg").addEventListener("click", () => {
    const cfg = currentConfig();
    const cell = state.grid > 1 ? buildZelligeField(cfg) : buildZelligeRosette(cfg);
    downloadText(`zellige-${state.fold}fold-${state.palette}.svg`, exportZelligeSvg(cell, cfg), "image/svg+xml");
    toast("Exported vector SVG");
  });
  $("exp-css").addEventListener("click", () => {
    state.previewKind = "css";
    render();
    const cfg = currentConfig();
    downloadText(`zellige-${state.fold}fold.css`, exportZelligeCss(buildZelligeRosette(cfg), cfg), "text/css");
    toast("Exported CSS data-URI");
  });
  $("exp-dxf").addEventListener("click", () => {
    state.previewKind = "dxf";
    render();
    const cfg = currentConfig();
    const cell = state.grid > 1 ? buildZelligeField(cfg) : buildZelligeRosette(cfg);
    downloadText(`zellige-${state.fold}fold-cnc.dxf`, exportZelligeDxf(cell, "mm"), "application/dxf");
    toast("Exported CNC AutoCAD R12 DXF");
  });
  $("exp-obj").addEventListener("click", () => {
    state.previewKind = "obj";
    render();
    const cfg = currentConfig();
    downloadText(`zellige-${state.fold}fold-3d.obj`, exportZelligeObj(buildZelligeRosette(cfg)), "text/plain");
    toast("Exported 3D Wavefront OBJ");
  });
  $("exp-glsl").addEventListener("click", () => {
    state.previewKind = "glsl";
    render();
    downloadText(`zellige-${state.fold}fold.frag`, exportZelligeGlsl(currentConfig()), "text/plain");
    toast("Exported GLSL shader");
  });
  $("btn-copy-code").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("code-preview").textContent ?? "");
      toast("Copied preview code");
    } catch {
      toast("Clipboard blocked — copy manually from preview box");
    }
  });

  render();
}

wire();
