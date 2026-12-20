export interface Vec2 {
  x: number;
  y: number;
}

export interface Segment2 {
  a: Vec2;
  b: Vec2;
  kind?: "star" | "petal" | "frame" | "ray";
}

export interface TileFace {
  id: string;
  role: "core" | "petal" | "kite" | "border" | "bg";
  points: Vec2[];
}

export interface ZelligePalette {
  id: ZelligePaletteId;
  name: string;
  city: string;
  mortar: string;
  background: string;
  core: string;
  petal: string;
  kite: string;
  border: string;
  stroke: string;
}

export type ZelligePaletteId =
  | "fez-cobalt"
  | "emerald-royal"
  | "marrakech-terracotta"
  | "ivory-brass"
  | "obsidian-cyan";

export type SymmetryFold = 6 | 8 | 10 | 12 | 16;

export interface ZelligeConfig {
  fold?: SymmetryFold;
  radius?: number;
  /** Hankin contact angle in degrees (typically 45°–75°). */
  contactAngleDeg?: number;
  /** Ratio of inner star valley radius to outer radius (0.25..0.75). */
  innerRatio?: number;
  /** Gap inset simulating glazed ceramic mortar joints (px / mm). */
  mortarGap?: number;
  palette?: ZelligePaletteId | ZelligePalette;
  rotationDeg?: number;
  includeOuterRing?: boolean;
  includeBackdrop?: boolean;
  tileCols?: number;
  tileRows?: number;
}

export interface ZelligeCell {
  fold: SymmetryFold;
  radius: number;
  faces: TileFace[];
  segments: Segment2[];
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
}

export const ZELLIGE_PALETTES: Record<ZelligePaletteId, ZelligePalette> = {
  "fez-cobalt": {
    id: "fez-cobalt",
    name: "Fez Cobalt",
    city: "Fès",
    mortar: "#e8e2d5",
    background: "#f4efe4",
    core: "#0e3b82",
    petal: "#1d5fa7",
    kite: "#0f7a68",
    border: "#162d50",
    stroke: "#d8cdb8",
  },
  "emerald-royal": {
    id: "emerald-royal",
    name: "Emerald Royal",
    city: "Rabat",
    mortar: "#e6dec8",
    background: "#0b241d",
    core: "#006233",
    petal: "#0e8a52",
    kite: "#d4af37",
    border: "#c1272d",
    stroke: "#081712",
  },
  "marrakech-terracotta": {
    id: "marrakech-terracotta",
    name: "Marrakech Terracotta",
    city: "Marrakech",
    mortar: "#f3e5d0",
    background: "#2b140d",
    core: "#b84324",
    petal: "#d97336",
    kite: "#e8b04b",
    border: "#6e2214",
    stroke: "#f3e5d0",
  },
  "ivory-brass": {
    id: "ivory-brass",
    name: "Ivory Brass",
    city: "Meknès",
    mortar: "#f7f3ea",
    background: "#ffffff",
    core: "#b58d2d",
    petal: "#d4af37",
    kite: "#1f2937",
    border: "#6b5420",
    stroke: "#e5dcc5",
  },
  "obsidian-cyan": {
    id: "obsidian-cyan",
    name: "Obsidian Cyan",
    city: "0xswift",
    mortar: "#050811",
    background: "#050811",
    core: "#0c76e0",
    petal: "#22d3ee",
    kite: "#10b981",
    border: "#1e293b",
    stroke: "#0b1426",
  },
};

export function resolvePalette(p: ZelligePaletteId | ZelligePalette | undefined): ZelligePalette {
  if (!p) return ZELLIGE_PALETTES["fez-cobalt"];
  return typeof p === "string" ? ZELLIGE_PALETTES[p] : p;
}
