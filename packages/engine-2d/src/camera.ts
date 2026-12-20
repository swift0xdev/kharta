import { getProjection, type BBox, type LngLat, type Point2D, type Projection, type ProjectionId } from "@kharta/core";

export interface CameraState {
  cx: number;
  cy: number;
  zoom: number;
  minZoom: number;
  maxZoom: number;
  width: number;
  height: number;
  dpr: number;
}

export interface FlyToAnimation {
  readonly startCx: number;
  readonly startCy: number;
  readonly startZoom: number;
  readonly targetCx: number;
  readonly targetCy: number;
  readonly targetZoom: number;
  readonly startTime: number;
  readonly durationMs: number;
}

/**
 * Pure math 2D cartographic camera supporting Mercator/Albers/Merchich projections,
 * screen<->geographic coordinate round-trips, inertia damping, fitBounds, and flyTo easing.
 */
export class Camera2D {
  public cx = 0;
  public cy = 0;
  public zoom = 1;
  public minZoom = 0.00001;
  public maxZoom = 100;
  public width = 960;
  public height = 640;
  public dpr = 1;
  public vx = 0;
  public vy = 0;
  public readonly projection: Projection;
  private flyAnim: FlyToAnimation | null = null;
  private readonly baseScale: number;

  constructor(projectionId: ProjectionId = "mercator", width = 960, height = 640, dpr = 1) {
    this.projection = getProjection(projectionId);
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.dpr = Math.max(1, dpr);
    // Equirectangular / Merchich / Albers output meters (~1e6 scale), so normalize world units per pixel via baseScale.
    this.baseScale = 1 / 1000;
    const center = this.projection.project([-8.2, 29.0]);
    this.cx = center[0] * this.baseScale;
    this.cy = center[1] * this.baseScale;
    this.zoom = 0.25;
  }

  public setViewport(width: number, height: number, dpr = this.dpr): void {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.dpr = Math.max(1, dpr);
  }

  public projectToWorld(coord: LngLat): Point2D {
    const p = this.projection.project(coord);
    return [p[0] * this.baseScale, p[1] * this.baseScale];
  }

  public worldToScreen(wx: number, wy: number): [number, number] {
    return [
      (wx - this.cx) * this.zoom + this.width / 2,
      (wy - this.cy) * this.zoom + this.height / 2,
    ];
  }

  public lngLatToScreen(coord: LngLat): [number, number] {
    const [wx, wy] = this.projectToWorld(coord);
    return this.worldToScreen(wx, wy);
  }

  public screenToWorld(sx: number, sy: number): [number, number] {
    return [
      (sx - this.width / 2) / this.zoom + this.cx,
      (sy - this.height / 2) / this.zoom + this.cy,
    ];
  }

  public screenToLngLat(sx: number, sy: number): LngLat {
    const [wx, wy] = this.screenToWorld(sx, sy);
    return this.projection.unproject([wx / this.baseScale, wy / this.baseScale]);
  }

  public panByScreen(dx: number, dy: number): void {
    this.flyAnim = null;
    this.cx -= dx / this.zoom;
    this.cy -= dy / this.zoom;
    this.vx = dx;
    this.vy = dy;
  }

  public zoomAtScreen(sx: number, sy: number, factor: number): void {
    this.flyAnim = null;
    const before = this.screenToWorld(sx, sy);
    const nextZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoom * factor));
    this.zoom = nextZoom;
    const after = this.screenToWorld(sx, sy);
    this.cx += before[0] - after[0];
    this.cy += before[1] - after[1];
  }

  public fitBounds(bbox: BBox, paddingPx = 42): void {
    const sw = this.projectToWorld([bbox[0], bbox[1]]);
    const ne = this.projectToWorld([bbox[2], bbox[3]]);
    const nw = this.projectToWorld([bbox[0], bbox[3]]);
    const se = this.projectToWorld([bbox[2], bbox[1]]);
    const minX = Math.min(sw[0], ne[0], nw[0], se[0]);
    const maxX = Math.max(sw[0], ne[0], nw[0], se[0]);
    const minY = Math.min(sw[1], ne[1], nw[1], se[1]);
    const maxY = Math.max(sw[1], ne[1], nw[1], se[1]);
    const spanX = Math.max(1e-6, maxX - minX);
    const spanY = Math.max(1e-6, maxY - minY);
    const availW = Math.max(16, this.width - paddingPx * 2);
    const availH = Math.max(16, this.height - paddingPx * 2);
    this.cx = (minX + maxX) / 2;
    this.cy = (minY + maxY) / 2;
    this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, Math.min(availW / spanX, availH / spanY)));
    this.vx = 0;
    this.vy = 0;
    this.flyAnim = null;
  }

  public flyTo(target: LngLat, zoom: number, durationMs = 650, nowMs = performance.now()): void {
    const [tx, ty] = this.projectToWorld(target);
    this.flyAnim = {
      startCx: this.cx,
      startCy: this.cy,
      startZoom: this.zoom,
      targetCx: tx,
      targetCy: ty,
      targetZoom: Math.max(this.minZoom, Math.min(this.maxZoom, zoom)),
      startTime: nowMs,
      durationMs: Math.max(1, durationMs),
    };
    this.vx = 0;
    this.vy = 0;
  }

  /** Advance active flyTo animation or inertia decay. Returns true while still moving. */
  public tick(nowMs = performance.now()): boolean {
    if (this.flyAnim) {
      const tRaw = (nowMs - this.flyAnim.startTime) / this.flyAnim.durationMs;
      const t = Math.max(0, Math.min(1, tRaw));
      // Cubic ease-in-out
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      this.cx = this.flyAnim.startCx + (this.flyAnim.targetCx - this.flyAnim.startCx) * e;
      this.cy = this.flyAnim.startCy + (this.flyAnim.targetCy - this.flyAnim.startCy) * e;
      this.zoom = this.flyAnim.startZoom + (this.flyAnim.targetZoom - this.flyAnim.startZoom) * e;
      if (t >= 1) this.flyAnim = null;
      return true;
    }

    if (Math.abs(this.vx) > 0.15 || Math.abs(this.vy) > 0.15) {
      this.cx -= this.vx / this.zoom;
      this.cy -= this.vy / this.zoom;
      this.vx *= 0.88;
      this.vy *= 0.88;
      return true;
    }
    this.vx = 0;
    this.vy = 0;
    return false;
  }

  public getState(): CameraState {
    return {
      cx: this.cx,
      cy: this.cy,
      zoom: this.zoom,
      minZoom: this.minZoom,
      maxZoom: this.maxZoom,
      width: this.width,
      height: this.height,
      dpr: this.dpr,
    };
  }
}
