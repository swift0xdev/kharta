import type { LngLat } from "@kharta/core";
import type { Camera2D } from "./camera.js";

export interface MapLabelCandidate {
  readonly id: string;
  readonly text: string;
  readonly subtext?: string;
  readonly coord: LngLat;
  readonly priority: number;
  readonly fontSize?: number;
  readonly color?: string;
  readonly minZoom?: number;
}

export interface PlacedMapLabel {
  readonly id: string;
  readonly text: string;
  readonly subtext?: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly fontSize: number;
  readonly color: string;
}

interface Box2D {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
}

function boxesOverlap(a: Box2D, b: Box2D): boolean {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
}

/**
 * Pure deterministic priority-sorted collision-culled label placement engine.
 * Supports multilingual Arabic, French, and Tifinagh labels with RTL-safe width estimation.
 */
export function placeLabelsWithoutOverlap(
  candidates: readonly MapLabelCandidate[],
  camera: Camera2D,
  options: { paddingPx?: number; defaultColor?: string; measureFn?: (text: string, fontSize: number) => number } = {}
): PlacedMapLabel[] {
  const pad = options.paddingPx ?? 4;
  const defaultColor = options.defaultColor ?? "#f8fafc";
  const measure =
    options.measureFn ??
    ((text: string, fontSize: number) => {
      let units = 0;
      for (const ch of text) {
        const cp = ch.codePointAt(0)!;
        // Arabic/Tifinagh/uppercase take slightly wider average advance.
        units += cp >= 0x0600 ? 0.68 : /[A-Z]/.test(ch) ? 0.64 : 0.56;
      }
      return Math.max(fontSize, units * fontSize);
    });

  const sorted = [...candidates].sort((a, b) => b.priority - a.priority);
  const occupied: Box2D[] = [];
  const placed: PlacedMapLabel[] = [];

  for (const cand of sorted) {
    if (cand.minZoom !== undefined && camera.zoom < cand.minZoom) continue;
    const [sx, sy] = camera.lngLatToScreen(cand.coord);
    const fontSize = cand.fontSize ?? 12;
    const wMain = measure(cand.text, fontSize);
    const wSub = cand.subtext ? measure(cand.subtext, Math.max(9, fontSize - 2)) : 0;
    const w = Math.max(wMain, wSub);
    const h = cand.subtext ? fontSize * 2.1 : fontSize * 1.25;

    // Cull off-viewport labels early
    if (sx + w / 2 < 0 || sx - w / 2 > camera.width || sy + h / 2 < 0 || sy - h / 2 > camera.height) {
      continue;
    }

    const box: Box2D = {
      x0: sx - w / 2 - pad,
      y0: sy - h / 2 - pad,
      x1: sx + w / 2 + pad,
      y1: sy + h / 2 + pad,
    };

    let collided = false;
    for (let i = 0; i < occupied.length; i++) {
      if (boxesOverlap(box, occupied[i]!)) {
        collided = true;
        break;
      }
    }
    if (collided) continue;

    occupied.push(box);
    placed.push({
      id: cand.id,
      text: cand.text,
      ...(cand.subtext !== undefined ? { subtext: cand.subtext } : {}),
      x: sx,
      y: sy,
      width: w,
      height: h,
      fontSize,
      color: cand.color ?? defaultColor,
    });
  }

  return placed;
}

/** Paint placed collision-free labels onto a Canvas2D context with crisp stroke halos. */
export function drawPlacedLabels(
  ctx: CanvasRenderingContext2D,
  labels: readonly PlacedMapLabel[],
  options: { haloColor?: string; fontFamily?: string } = {}
): void {
  const halo = options.haloColor ?? "rgba(9, 11, 16, 0.9)";
  const family = options.fontFamily ?? "Inter, 'Segoe UI', system-ui, sans-serif";
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";

  for (const lbl of labels) {
    ctx.font = `700 ${lbl.fontSize}px ${family}`;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = halo;
    ctx.fillStyle = lbl.color;
    const mainY = lbl.subtext ? lbl.y - lbl.fontSize * 0.45 : lbl.y;
    ctx.strokeText(lbl.text, lbl.x, mainY);
    ctx.fillText(lbl.text, lbl.x, mainY);

    if (lbl.subtext) {
      const subSize = Math.max(9, lbl.fontSize - 2);
      ctx.font = `500 ${subSize}px ${family}`;
      ctx.lineWidth = 3;
      ctx.strokeText(lbl.subtext, lbl.x, lbl.y + subSize * 0.72);
      ctx.fillStyle = "rgba(226, 232, 240, 0.88)";
      ctx.fillText(lbl.subtext, lbl.x, lbl.y + subSize * 0.72);
    }
  }
  ctx.restore();
}
