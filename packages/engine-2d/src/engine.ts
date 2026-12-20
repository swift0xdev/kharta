import {
  mergeBBoxes,
  pointInMultiPolygon,
  StaticRTree,
  type BBox,
  type KhbFeature,
  type KhbLayer,
  type LngLat,
  type ProjectionId,
} from "@kharta/core";
import { Camera2D } from "./camera.js";
import { drawCartographicHud } from "./hud.js";
import { drawPlacedLabels, placeLabelsWithoutOverlap, type MapLabelCandidate } from "./labels.js";
import {
  createZelligeCanvasPattern,
  drawBubbleMarkers2D,
  drawChoroplethLayer,
  drawFlowArcs2D,
  drawHexbins2D,
  type BubbleMarker2D,
  type FlowArc2D,
  type HexbinCell2D,
} from "./layers.js";

export interface Kharta2DOptions {
  readonly projection?: ProjectionId;
  readonly backgroundColor?: string;
  readonly strokeColor?: string;
  readonly strokeWidth?: number;
  readonly highlightColor?: string;
  readonly showLabels?: boolean;
  readonly showHud?: boolean;
  readonly showMiniMap?: boolean;
  readonly zelligeOverlay?: boolean;
  readonly onHover?: (feature: KhbFeature | null, lngLat: LngLat) => void;
  readonly onClick?: (feature: KhbFeature | null, lngLat: LngLat) => void;
  readonly fillResolver?: (code: string, value: number | undefined, min: number, max: number) => string;
}

function defaultRampColor(code: string, value: number | undefined, min: number, max: number): string {
  void code;
  if (value === undefined || !Number.isFinite(value)) return "#1e293b";
  const t = max === min ? 0.5 : Math.max(0, Math.min(1, (value - min) / (max - min)));
  const r = Math.round(14 + (212 - 14) * t);
  const g = Math.round(59 + (175 - 59) * t);
  const b = Math.round(130 + (55 - 130) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * High-DPI interactive Canvas2D map engine powered by @kharta/core R-tree hit testing,
 * inertia pan/zoom, animated flow arcs, Zellige patterns, multilingual labels, and ruler HUD.
 */
export class Kharta2DEngine {
  public readonly canvas: HTMLCanvasElement;
  public readonly ctx: CanvasRenderingContext2D;
  public camera: Camera2D;
  private layer: KhbLayer | null = null;
  private rtree: StaticRTree | null = null;
  private worldBBox: BBox = [-17.2, 20.7, -0.9, 36.0];
  private values: Record<string, number> = {};
  private minVal = 0;
  private maxVal = 1;
  private arcs: FlowArc2D[] = [];
  private bubbles: BubbleMarker2D[] = [];
  private hexbins: HexbinCell2D[] = [];
  private rulerPoints: LngLat[] = [];
  private rulerMode = false;
  private hoveredCode: string | null = null;
  private selectedCode: string | null = null;
  private cursorLngLat: LngLat | null = null;
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private downX = 0;
  private downY = 0;
  private rafId: number | null = null;
  private disposed = false;
  private zelligePattern: CanvasPattern | null = null;
  private readonly options: Kharta2DOptions;
  private readonly listeners: Array<() => void> = [];

  constructor(canvas: HTMLCanvasElement, options: Kharta2DOptions = {}) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Kharta2DEngine: failed to acquire 2D canvas context");
    this.ctx = ctx;
    this.options = options;
    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width || canvas.width || 960));
    const h = Math.max(200, Math.round(rect.height || canvas.height || 640));
    this.camera = new Camera2D(options.projection ?? "mercator", w, h, dpr);
    this.resize(w, h, dpr);
    if (options.zelligeOverlay) {
      this.zelligePattern = createZelligeCanvasPattern(this.ctx, { palette: "obsidian-cyan", fold: 8, radius: 22 });
    }
    this.bindEvents();
    this.startLoop();
  }

  public resize(width: number, height: number, dpr = 1): void {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.camera.setViewport(w, h, dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public setLayer(layer: KhbLayer, fit = true): void {
    this.layer = layer;
    this.rtree = new StaticRTree(layer.features.map((f) => f.bbox));
    if (layer.features.length > 0) {
      this.worldBBox = mergeBBoxes(layer.features.map((f) => f.bbox));
      if (fit) this.camera.fitBounds(this.worldBBox, 36);
    }
  }

  public setValues(values: Record<string, number>): void {
    this.values = { ...values };
    const nums = Object.values(values).filter((v) => Number.isFinite(v));
    this.minVal = nums.length ? Math.min(...nums) : 0;
    this.maxVal = nums.length ? Math.max(...nums) : 1;
  }

  public setArcs(arcs: readonly FlowArc2D[]): void {
    this.arcs = [...arcs];
  }

  public setBubbles(bubbles: readonly BubbleMarker2D[]): void {
    this.bubbles = [...bubbles];
  }

  public setHexbins(cells: readonly HexbinCell2D[]): void {
    this.hexbins = [...cells];
  }

  public setRulerMode(enabled: boolean): void {
    this.rulerMode = enabled;
    if (!enabled) this.rulerPoints = [];
  }

  public clearRuler(): void {
    this.rulerPoints = [];
  }

  public fitMorocco(): void {
    this.camera.fitBounds(this.worldBBox, 36);
  }

  public flyTo(coord: LngLat, zoom = 1.1, durationMs = 600): void {
    this.camera.flyTo(coord, zoom, durationMs);
  }

  public hitTest(sx: number, sy: number): { feature: KhbFeature | null; lngLat: LngLat } {
    const lngLat = this.camera.screenToLngLat(sx, sy);
    if (!this.layer || !this.rtree) return { feature: null, lngLat };
    const candidates = this.rtree.searchPoint(lngLat[0], lngLat[1]);
    for (const idx of candidates) {
      const f = this.layer.features[idx];
      if (f && pointInMultiPolygon(lngLat[0], lngLat[1], f.polygons, f.bbox)) {
        return { feature: f, lngLat };
      }
    }
    return { feature: null, lngLat };
  }

  public renderFrame(timeMs = performance.now()): void {
    const ctx = this.ctx;
    const w = this.camera.width;
    const h = this.camera.height;
    ctx.fillStyle = this.options.backgroundColor ?? "#090b10";
    ctx.fillRect(0, 0, w, h);

    if (this.layer) {
      const resolver = this.options.fillResolver ?? defaultRampColor;
      drawChoroplethLayer(ctx, this.layer, this.values, this.camera, {
        fillResolver: (code, val) => resolver(code, val, this.minVal, this.maxVal),
        strokeColor: this.options.strokeColor ?? "#0f172a",
        strokeWidth: this.options.strokeWidth ?? 0.9,
        hoveredCode: this.hoveredCode,
        selectedCode: this.selectedCode,
        highlightColor: this.options.highlightColor ?? "#d4af37",
        pattern: this.zelligePattern,
      });
    }

    if (this.hexbins.length > 0) drawHexbins2D(ctx, this.hexbins, this.camera);
    if (this.arcs.length > 0) drawFlowArcs2D(ctx, this.arcs, this.camera, timeMs / 1000);
    if (this.bubbles.length > 0) drawBubbleMarkers2D(ctx, this.bubbles, this.camera);

    if (this.options.showLabels !== false && this.layer) {
      const candidates: MapLabelCandidate[] = this.layer.features
        .filter((f) => f.meta.centroid !== undefined)
        .map((f) => ({
          id: f.meta.code,
          text: f.meta.name.fr.split("-")[0]!,
          ...(f.meta.name.ar ? { subtext: f.meta.name.ar } : {}),
          coord: f.meta.centroid!,
          priority: f.meta.population2024 ?? 1,
          fontSize: this.layer?.level === "region" ? 11.5 : 10,
        }));
      const placed = placeLabelsWithoutOverlap(candidates, this.camera);
      drawPlacedLabels(ctx, placed);
    }

    if (this.options.showHud !== false) {
      drawCartographicHud(ctx, this.camera, {
        cursorLngLat: this.cursorLngLat,
        worldBBox: this.worldBBox,
        showMiniMap: this.options.showMiniMap ?? true,
        rulerPoints: this.rulerPoints,
      });
    }
  }

  public toPngDataUrl(): string {
    return this.canvas.toDataURL("image/png");
  }

  private startLoop(): void {
    const tick = (now: number) => {
      if (this.disposed) return;
      this.camera.tick(now);
      this.renderFrame(now);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private bindEvents(): void {
    const on = <K extends keyof HTMLElementEventMap>(
      type: K,
      fn: (ev: HTMLElementEventMap[K]) => void,
      opts?: AddEventListenerOptions
    ) => {
      this.canvas.addEventListener(type, fn, opts);
      this.listeners.push(() => this.canvas.removeEventListener(type, fn, opts));
    };

    on("pointerdown", (ev) => {
      this.dragging = true;
      this.lastX = ev.offsetX;
      this.lastY = ev.offsetY;
      this.downX = ev.offsetX;
      this.downY = ev.offsetY;
      this.canvas.setPointerCapture(ev.pointerId);
    });

    on("pointermove", (ev) => {
      if (this.dragging && !this.rulerMode) {
        const dx = ev.offsetX - this.lastX;
        const dy = ev.offsetY - this.lastY;
        this.camera.panByScreen(dx, dy);
        this.lastX = ev.offsetX;
        this.lastY = ev.offsetY;
      }
      const hit = this.hitTest(ev.offsetX, ev.offsetY);
      this.cursorLngLat = hit.lngLat;
      const nextCode = hit.feature?.meta.code ?? null;
      if (nextCode !== this.hoveredCode) {
        this.hoveredCode = nextCode;
        this.options.onHover?.(hit.feature, hit.lngLat);
      }
    });

    on("pointerup", (ev) => {
      this.dragging = false;
      const moved = Math.hypot(ev.offsetX - this.downX, ev.offsetY - this.downY);
      if (moved < 5) {
        const hit = this.hitTest(ev.offsetX, ev.offsetY);
        if (this.rulerMode) {
          this.rulerPoints.push(hit.lngLat);
        } else {
          this.selectedCode = hit.feature?.meta.code ?? null;
          this.options.onClick?.(hit.feature, hit.lngLat);
        }
      }
    });

    on(
      "wheel",
      (ev) => {
        ev.preventDefault();
        const factor = ev.deltaY < 0 ? 1.18 : 1 / 1.18;
        this.camera.zoomAtScreen(ev.offsetX, ev.offsetY, factor);
      },
      { passive: false }
    );
  }

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    for (const off of this.listeners) off();
    this.listeners.length = 0;
  }
}
