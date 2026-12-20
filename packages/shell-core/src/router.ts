export type ViewId =
  | "home"
  | "studio"
  | "intel"
  | "mobility"
  | "fiscal"
  | "explorer"
  | "zellige"
  | "api"
  | "settings";

export interface ViewMeta {
  readonly id: ViewId;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly shortcut: string;
  readonly group: "core" | "tools" | "system";
  readonly iconSvg: string;
}

export const KHARTA_VIEWS: readonly ViewMeta[] = [
  {
    id: "home",
    label: "Workspace",
    shortLabel: "Home",
    description: "Launchpad, pinned Moroccan hubs & quick recipes",
    shortcut: "1",
    group: "core",
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>`,
  },
  {
    id: "studio",
    label: "Map Studio",
    shortLabel: "Studio",
    description: "Interactive 12-region & 75-province Morocco cartography",
    shortcut: "2",
    group: "core",
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
  },
  {
    id: "intel",
    label: "Intel Hub",
    shortLabel: "Intel",
    description: "Phones, plates (1–89), CNIE, banks/SWIFT, PII scanner & 24 registries",
    shortcut: "3",
    group: "core",
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  },
  {
    id: "mobility",
    label: "Mobility Lab",
    shortLabel: "Mobility",
    description: "Al Boraq LGV, ONCF, ADM tolls, ferry/air routing & K-hub optimizer",
    shortcut: "4",
    group: "tools",
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7.5 18H12a4 4 0 0 0 4-4V10a4 4 0 0 1 .6-2"/></svg>`,
  },
  {
    id: "fiscal",
    label: "Fiscal & Solar Lab",
    shortLabel: "Fiscal",
    description: "CGI 2024–2026 Gross↔Net payroll, Bulletin de Paie, AE/IS, TPI & solar PV",
    shortcut: "5",
    group: "tools",
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="12" y2="15"/></svg>`,
  },
  {
    id: "explorer",
    label: "RGPH 2024 Atlas",
    shortLabel: "Explorer",
    description: "12 regions, 83 provinces, 1,503 communes, Lorenz Gini & radar comparison",
    shortcut: "6",
    group: "tools",
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="20" x2="20" y2="20"/><rect x="6" y="10" width="3" height="10" rx="0.5"/><rect x="10.5" y="5" width="3" height="15" rx="0.5"/><rect x="15" y="12" width="3" height="8" rx="0.5"/></svg>`,
  },
  {
    id: "zellige",
    label: "Zellige CAD",
    shortLabel: "Zellige",
    description: "Parametric 6/8/10/12/16-fold rosette studio (SVG/CSS/DXF/OBJ/GLSL)",
    shortcut: "7",
    group: "tools",
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 14.8 8.8 22 9.3 16.5 14 18.2 21 12 17.2 5.8 21 7.5 14 2 9.3 9.2 8.8"/></svg>`,
  },
  {
    id: "api",
    label: "API Console",
    shortLabel: "API",
    description: "Offline OpenAPI 3.1 explorer across all 77 REST endpoints",
    shortcut: "8",
    group: "system",
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  },
  {
    id: "settings",
    label: "Settings",
    shortLabel: "Settings",
    description: "Theme, diagnostics, shortcuts & dataset integrity",
    shortcut: ",",
    group: "system",
    iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  },
];

export function getViewMeta(id: ViewId): ViewMeta {
  return KHARTA_VIEWS.find((v) => v.id === id) ?? KHARTA_VIEWS[0]!;
}
