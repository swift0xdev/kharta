import type { KhbFeature, KhbLayer, ProjectionId } from "@kharta/core";
import { renderSvg, type MapArc, type ScaleMode, type ThemeId } from "@kharta/renderer-svg";
import { isWebGL2Available, KhartaGL } from "@kharta/renderer-gl";

export interface KhartaActionParams {
  layer: KhbLayer;
  theme?: ThemeId;
  projection?: ProjectionId;
  values?: Record<string, number>;
  scaleMode?: ScaleMode;
  arcs?: readonly MapArc[];
  mode3D?: boolean;
  onHover?: (f: KhbFeature | null) => void;
  onClick?: (f: KhbFeature | null) => void;
}

/**
 * Svelte action: `<canvas use:kharta={{ layer, theme: 'zellige', mode3D: true }} />`
 * Falls back cleanly to SVG when attached to a `<div>` or when WebGL2 is unavailable.
 */
export function kharta(node: HTMLElement | HTMLCanvasElement, params: KhartaActionParams) {
  let gl: KhartaGL | null = null;

  const paintSvg = (p: KhartaActionParams) => {
    node.innerHTML = renderSvg(p.layer, {
      theme: p.theme ?? "obsidian",
      projection: p.projection ?? "albers-morocco",
      ...(p.values ? { values: p.values } : {}),
      ...(p.scaleMode ? { scaleMode: p.scaleMode } : {}),
      ...(p.arcs ? { arcs: p.arcs } : {}),
    });
  };

  if (node instanceof HTMLCanvasElement && isWebGL2Available()) {
    gl = new KhartaGL({
      canvas: node,
      layer: params.layer,
      theme: params.theme ?? "obsidian",
      projection: params.projection ?? "albers-morocco",
      extrusion: params.mode3D ? 1 : 0,
      ...(params.values ? { values: params.values } : {}),
      ...(params.scaleMode ? { scaleMode: params.scaleMode } : {}),
      ...(params.arcs ? { arcs: params.arcs } : {}),
      ...(params.onHover ? { onHover: params.onHover } : {}),
      ...(params.onClick ? { onClick: params.onClick } : {}),
    });
  } else {
    paintSvg(params);
  }

  return {
    update(next: KhartaActionParams) {
      if (gl) {
        gl.setTheme(next.theme ?? "obsidian");
        gl.setValues(next.values, next.scaleMode);
        gl.setArcs(next.arcs ?? []);
        gl.setMode3D(Boolean(next.mode3D));
      } else {
        paintSvg(next);
      }
    },
    destroy() {
      gl?.dispose();
      gl = null;
    },
  };
}
