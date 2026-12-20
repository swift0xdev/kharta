export type ThemeId = "obsidian" | "zellige" | "atlas" | "sahara" | "light" | "print";

export interface KhartaTheme {
  id: ThemeId;
  name: string;
  background: string;
  backgroundAccent: string;
  gridColor: string;
  landFill: string;
  landHover: string;
  stroke: string;
  strokeWidth: number;
  labelColor: string;
  labelHalo: string;
  mutedText: string;
  arcColor: string;
  arcGlow: string;
  markerColor: string;
  ramp: readonly [string, string, string, string, string, string];
  diverging: readonly [string, string, string, string, string];
  /** RGB 0..1 equivalents for WebGL2 3D rendering. */
  gl: {
    clear: readonly [number, number, number];
    base: readonly [number, number, number];
    border: readonly [number, number, number];
    arc: readonly [number, number, number];
    hover: readonly [number, number, number];
  };
}

export const KHARTA_THEMES: Record<ThemeId, KhartaTheme> = {
  obsidian: {
    id: "obsidian",
    name: "Obsidian",
    background: "#050811",
    backgroundAccent: "#0b1426",
    gridColor: "#142038",
    landFill: "#0f192d",
    landHover: "#22d3ee",
    stroke: "#233554",
    strokeWidth: 0.9,
    labelColor: "#e2e8f0",
    labelHalo: "#050811",
    mutedText: "#64748b",
    arcColor: "#22d3ee",
    arcGlow: "#0c76e0",
    markerColor: "#10b981",
    ramp: ["#0c1f3d", "#0e3b68", "#026996", "#0599b2", "#22d3ee", "#99f6e4"],
    diverging: ["#ef4444", "#f59e0b", "#1e293b", "#0ea5e9", "#10b981"],
    gl: {
      clear: [0.02, 0.031, 0.067],
      base: [0.059, 0.098, 0.176],
      border: [0.16, 0.28, 0.45],
      arc: [0.133, 0.827, 0.933],
      hover: [0.063, 0.725, 0.506],
    },
  },
  zellige: {
    id: "zellige",
    name: "Zellige",
    background: "#09172e",
    backgroundAccent: "#102a52",
    gridColor: "#193a6b",
    landFill: "#13315c",
    landHover: "#d4af37",
    stroke: "#d4af37",
    strokeWidth: 1.0,
    labelColor: "#f7f1e3",
    labelHalo: "#09172e",
    mutedText: "#a9b7cc",
    arcColor: "#f0c954",
    arcGlow: "#c1272d",
    markerColor: "#c1272d",
    ramp: ["#0d2e5c", "#0e5148", "#006233", "#2b8a57", "#d4af37", "#f7f1e3"],
    diverging: ["#c1272d", "#e07a5f", "#f7f1e3", "#0e7c5b", "#006233"],
    gl: {
      clear: [0.035, 0.09, 0.18],
      base: [0.075, 0.192, 0.361],
      border: [0.831, 0.686, 0.216],
      arc: [0.941, 0.788, 0.329],
      hover: [0.757, 0.153, 0.176],
    },
  },
  atlas: {
    id: "atlas",
    name: "Atlas",
    background: "#0c1218",
    backgroundAccent: "#16212c",
    gridColor: "#22303c",
    landFill: "#1c2a36",
    landHover: "#38bdf8",
    stroke: "#364b5c",
    strokeWidth: 0.85,
    labelColor: "#e6edf3",
    labelHalo: "#0c1218",
    mutedText: "#8b9eb0",
    arcColor: "#f59e0b",
    arcGlow: "#fb923c",
    markerColor: "#38bdf8",
    ramp: ["#1e2d3b", "#2a4759", "#3f6a77", "#6f8d72", "#c29958", "#f3d59b"],
    diverging: ["#2563eb", "#60a5fa", "#273545", "#e09f3e", "#c1272d"],
    gl: {
      clear: [0.047, 0.071, 0.094],
      base: [0.11, 0.165, 0.212],
      border: [0.27, 0.38, 0.46],
      arc: [0.961, 0.62, 0.043],
      hover: [0.22, 0.741, 0.973],
    },
  },
  sahara: {
    id: "sahara",
    name: "Sahara",
    background: "#1c120d",
    backgroundAccent: "#2c1b13",
    gridColor: "#3e271c",
    landFill: "#331f16",
    landHover: "#fbbf24",
    stroke: "#6b422e",
    strokeWidth: 0.9,
    labelColor: "#fef3c7",
    labelHalo: "#1c120d",
    mutedText: "#c2a38a",
    arcColor: "#fbbf24",
    arcGlow: "#ef4444",
    markerColor: "#f97316",
    ramp: ["#422014", "#6e2e19", "#9e431f", "#c96a28", "#e59a3a", "#fde68a"],
    diverging: ["#0f766e", "#5eead4", "#44281d", "#f59e0b", "#c1272d"],
    gl: {
      clear: [0.11, 0.071, 0.051],
      base: [0.2, 0.122, 0.086],
      border: [0.49, 0.31, 0.21],
      arc: [0.984, 0.749, 0.141],
      hover: [0.976, 0.451, 0.086],
    },
  },
  light: {
    id: "light",
    name: "Minimal Light",
    background: "#f8fafc",
    backgroundAccent: "#f1f5f9",
    gridColor: "#e2e8f0",
    landFill: "#e2e8f0",
    landHover: "#0f766e",
    stroke: "#ffffff",
    strokeWidth: 1.0,
    labelColor: "#0f172a",
    labelHalo: "#f8fafc",
    mutedText: "#64748b",
    arcColor: "#c1272d",
    arcGlow: "#006233",
    markerColor: "#006233",
    ramp: ["#d1fae5", "#6ee7b7", "#10b981", "#059669", "#047857", "#064e3b"],
    diverging: ["#c1272d", "#f87171", "#e2e8f0", "#34d399", "#006233"],
    gl: {
      clear: [0.973, 0.98, 0.988],
      base: [0.85, 0.88, 0.92],
      border: [1, 1, 1],
      arc: [0.757, 0.153, 0.176],
      hover: [0, 0.384, 0.2],
    },
  },
  print: {
    id: "print",
    name: "High-Contrast Print",
    background: "#ffffff",
    backgroundAccent: "#ffffff",
    gridColor: "#d4d4d8",
    landFill: "#f4f4f5",
    landHover: "#000000",
    stroke: "#18181b",
    strokeWidth: 0.9,
    labelColor: "#09090b",
    labelHalo: "#ffffff",
    mutedText: "#52525b",
    arcColor: "#09090b",
    arcGlow: "#52525b",
    markerColor: "#09090b",
    ramp: ["#f4f4f5", "#d4d4d8", "#a1a1aa", "#71717a", "#3f3f46", "#09090b"],
    diverging: ["#09090b", "#71717a", "#e4e4e7", "#71717a", "#09090b"],
    gl: {
      clear: [1, 1, 1],
      base: [0.93, 0.93, 0.94],
      border: [0.1, 0.1, 0.1],
      arc: [0.05, 0.05, 0.05],
      hover: [0.25, 0.25, 0.25],
    },
  },
};

export function getTheme(id: ThemeId | KhartaTheme): KhartaTheme {
  return typeof id === "string" ? KHARTA_THEMES[id] : id;
}
