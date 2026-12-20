import type { KhbFeature, KhbLayer, ProjectionId } from "@kharta/core";
import { renderSvg, type MapArc, type ScaleMode, type ThemeId } from "@kharta/renderer-svg";
import { isWebGL2Available, KhartaGL } from "@kharta/renderer-gl";

export interface KhartaVueOptions {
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
 * Vue 3 composable controller for mounting Kharta onto any canvas/container ref.
 * Works cleanly inside Vue `onMounted` / `onBeforeUnmount` hooks with SSR SVG helper.
 */
export function useKhartaMap(options: KhartaVueOptions) {
  let gl: KhartaGL | null = null;

  return {
    renderSSR(): string {
      return renderSvg(options.layer, {
        theme: options.theme ?? "obsidian",
        projection: options.projection ?? "albers-morocco",
        ...(options.values ? { values: options.values } : {}),
        ...(options.scaleMode ? { scaleMode: options.scaleMode } : {}),
        ...(options.arcs ? { arcs: options.arcs } : {}),
      });
    },
    mount(target: HTMLElement | HTMLCanvasElement): void {
      if (target instanceof HTMLCanvasElement && isWebGL2Available()) {
        gl = new KhartaGL({
          canvas: target,
          layer: options.layer,
          theme: options.theme ?? "obsidian",
          projection: options.projection ?? "albers-morocco",
          extrusion: options.mode3D ? 1 : 0,
          ...(options.values ? { values: options.values } : {}),
          ...(options.scaleMode ? { scaleMode: options.scaleMode } : {}),
          ...(options.arcs ? { arcs: options.arcs } : {}),
          ...(options.onHover ? { onHover: options.onHover } : {}),
          ...(options.onClick ? { onClick: options.onClick } : {}),
        });
      } else {
        target.innerHTML = this.renderSSR();
      }
    },
    setTheme(theme: ThemeId): void {
      gl?.setTheme(theme);
    },
    setMode3D(enabled: boolean): void {
      gl?.setMode3D(enabled);
    },
    dispose(): void {
      gl?.dispose();
      gl = null;
    },
  };
}
