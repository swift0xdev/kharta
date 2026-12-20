import type { KhbFeature, KhbLayer, ProjectionId } from "@kharta/core";
import { renderSvg, type MapArc, type MapMarker, type ScaleMode, type ThemeId } from "@kharta/renderer-svg";
import { isWebGL2Available, KhartaGL } from "@kharta/renderer-gl";

/**
 * Framework-agnostic React hook/factory signature allowing zero-bloat builds
 * against React 18 & 19 without forcing bundled React copies.
 */
export interface ReactLike {
  createElement(type: string, props: Record<string, unknown> | null, ...children: unknown[]): unknown;
  useRef<T>(initial: T): { current: T };
  useEffect(effect: () => void | (() => void), deps?: readonly unknown[]): void;
  useMemo<T>(factory: () => T, deps: readonly unknown[]): T;
}

export interface KhartaMapProps {
  layer: KhbLayer;
  theme?: ThemeId;
  projection?: ProjectionId;
  mode?: "auto" | "svg" | "webgl3d" | "webgl2d";
  values?: Record<string, number>;
  scaleMode?: ScaleMode;
  arcs?: readonly MapArc[];
  markers?: readonly MapMarker[];
  title?: string;
  subtitle?: string;
  showLabels?: boolean;
  labelLang?: "fr" | "ar" | "zgh";
  showLegend?: boolean;
  width?: number;
  height?: number;
  className?: string;
  onHover?: (feature: KhbFeature | null) => void;
  onClick?: (feature: KhbFeature | null) => void;
}

/**
 * Create a `<KhartaMap />` React component bound to the host app's `React` module.
 * Automatically renders SSR-safe SVG on the server and upgrades to WebGL2 3D on the client.
 */
export function createKhartaMapComponent(React: ReactLike) {
  return function KhartaMap(props: KhartaMapProps): unknown {
    const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
    const glRef = React.useRef<KhartaGL | null>(null);
    const useGL =
      (props.mode === "webgl3d" || props.mode === "webgl2d" || props.mode === "auto") &&
      isWebGL2Available();

    const svgMarkup = React.useMemo(
      () =>
        useGL
          ? ""
          : renderSvg(props.layer, {
              width: props.width ?? 900,
              height: props.height ?? 760,
              projection: props.projection ?? "albers-morocco",
              theme: props.theme ?? "obsidian",
              ...(props.values ? { values: props.values } : {}),
              ...(props.scaleMode ? { scaleMode: props.scaleMode } : {}),
              ...(props.arcs ? { arcs: props.arcs } : {}),
              ...(props.markers ? { markers: props.markers } : {}),
              ...(props.title ? { title: props.title } : {}),
              ...(props.subtitle ? { subtitle: props.subtitle } : {}),
              ...(props.showLabels !== undefined ? { showLabels: props.showLabels } : {}),
              ...(props.labelLang ? { labelLang: props.labelLang } : {}),
              ...(props.showLegend !== undefined ? { showLegend: props.showLegend } : {}),
            }),
      [
        useGL,
        props.layer,
        props.width,
        props.height,
        props.projection,
        props.theme,
        props.values,
        props.scaleMode,
        props.arcs,
        props.markers,
        props.title,
        props.subtitle,
        props.showLabels,
        props.labelLang,
        props.showLegend,
      ]
    );

    React.useEffect(() => {
      if (!useGL || !canvasRef.current) return;
      const engine = new KhartaGL({
        canvas: canvasRef.current,
        layer: props.layer,
        theme: props.theme ?? "obsidian",
        projection: props.projection ?? "albers-morocco",
        extrusion: props.mode === "webgl3d" ? 1 : 0,
        ...(props.values ? { values: props.values } : {}),
        ...(props.scaleMode ? { scaleMode: props.scaleMode } : {}),
        ...(props.arcs ? { arcs: props.arcs } : {}),
        ...(props.onHover ? { onHover: props.onHover } : {}),
        ...(props.onClick ? { onClick: props.onClick } : {}),
      });
      glRef.current = engine;
      return () => {
        engine.dispose();
        glRef.current = null;
      };
    }, [useGL, props.layer]);

    React.useEffect(() => {
      const engine = glRef.current;
      if (!engine) return;
      engine.setTheme(props.theme ?? "obsidian");
      engine.setValues(props.values, props.scaleMode);
      engine.setArcs(props.arcs ?? []);
      engine.setMode3D(props.mode === "webgl3d");
    }, [props.theme, props.values, props.scaleMode, props.arcs, props.mode]);

    if (useGL) {
      return React.createElement("canvas", {
        ref: canvasRef,
        className: props.className,
        role: "img",
        "aria-label": props.title ?? "Kharta interactive Morocco map",
        style: {
          width: props.width ? `${props.width}px` : "100%",
          height: props.height ? `${props.height}px` : "100%",
          display: "block",
        },
      });
    }

    return React.createElement("div", {
      className: props.className,
      dangerouslySetInnerHTML: { __html: svgMarkup },
    });
  };
}

export { renderSvg, isWebGL2Available, KhartaGL };
