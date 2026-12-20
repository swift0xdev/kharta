import type { ViewId } from "./router.js";

export type ShellTheme = "obsidian" | "atelier";

export interface SelectedTerritory {
  readonly code: string;
  readonly level: "region" | "province" | "commune" | "hub";
  readonly nameFr: string;
  readonly nameAr?: string;
  readonly regionCode?: string;
  readonly lon?: number;
  readonly lat?: number;
  readonly metrics?: ReadonlyArray<{ readonly label: string; readonly value: string }>;
}

export interface InspectorPayload {
  readonly title: string;
  readonly subtitle?: string;
  readonly badge?: string;
  readonly badgeTone?: "ok" | "brass" | "warn" | "bad" | "info";
  readonly html: string;
  readonly actions?: ReadonlyArray<{
    readonly label: string;
    readonly tone?: "primary" | "default";
    readonly onClick: () => void;
  }>;
}

export interface NavIntent {
  readonly view: ViewId;
  readonly payload?: Record<string, string | number | boolean>;
  readonly timestamp: number;
}

export interface ShellState {
  readonly activeView: ViewId;
  readonly breadcrumb: string;
  readonly theme: ShellTheme;
  readonly sidebarOpen: boolean;
  readonly inspectorOpen: boolean;
  readonly statusCoords: string;
  readonly statusLatencyMs: number;
  readonly recentQueries: readonly string[];
  readonly selectedTerritory: SelectedTerritory | null;
  readonly inspector: InspectorPayload | null;
  readonly lastIntent: NavIntent | null;
}

type Listener = (state: ShellState, prev: ShellState) => void;

const STORAGE_KEY = "kharta-studio-os-prefs-v1";

function loadPrefs(): Partial<Pick<ShellState, "theme" | "sidebarOpen" | "inspectorOpen" | "recentQueries">> {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return {
      ...(parsed.theme === "atelier" || parsed.theme === "obsidian" ? { theme: parsed.theme } : {}),
      ...(typeof parsed.sidebarOpen === "boolean" ? { sidebarOpen: parsed.sidebarOpen } : {}),
      ...(typeof parsed.inspectorOpen === "boolean" ? { inspectorOpen: parsed.inspectorOpen } : {}),
      ...(Array.isArray(parsed.recentQueries)
        ? { recentQueries: parsed.recentQueries.filter((x): x is string => typeof x === "string").slice(0, 10) }
        : {}),
    };
  } catch {
    return {};
  }
}

function savePrefs(state: ShellState): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
        inspectorOpen: state.inspectorOpen,
        recentQueries: state.recentQueries,
      })
    );
  } catch {
    // ignore storage quota errors
  }
}

export interface ShellStore {
  getState: () => ShellState;
  subscribe: (fn: Listener) => () => void;
  setState: (patch: Partial<ShellState>) => void;
  navigate: (view: ViewId, payload?: Record<string, string | number | boolean>) => void;
  setTheme: (theme: ShellTheme) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  toggleInspector: (force?: boolean) => void;
  setInspector: (payload: InspectorPayload | null, open?: boolean) => void;
  recordQuery: (q: string) => void;
}

export function createShellStore(initial: Partial<ShellState> = {}): ShellStore {
  const prefs = loadPrefs();
  let state: ShellState = {
    activeView: "home",
    breadcrumb: "Workspace",
    theme: prefs.theme ?? "obsidian",
    sidebarOpen: prefs.sidebarOpen ?? true,
    inspectorOpen: prefs.inspectorOpen ?? false,
    statusCoords: "33.573°N 7.590°W",
    statusLatencyMs: 0.8,
    recentQueries: prefs.recentQueries ?? ["0661234567", "12345-أ-26", "CMN", "Marrakech"],
    selectedTerritory: null,
    inspector: null,
    lastIntent: null,
    ...initial,
  };

  const listeners = new Set<Listener>();

  const setState = (patch: Partial<ShellState>) => {
    const prev = state;
    state = { ...state, ...patch };
    if (
      patch.theme !== undefined ||
      patch.sidebarOpen !== undefined ||
      patch.inspectorOpen !== undefined ||
      patch.recentQueries !== undefined
    ) {
      savePrefs(state);
    }
    listeners.forEach((fn) => fn(state, prev));
  };

  return {
    getState: () => state,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    setState,
    navigate: (view, payload) => {
      setState({
        activeView: view,
        ...(payload ? { lastIntent: { view, payload, timestamp: Date.now() } } : {}),
      });
    },
    setTheme: (theme) => setState({ theme }),
    toggleTheme: () => setState({ theme: state.theme === "obsidian" ? "atelier" : "obsidian" }),
    toggleSidebar: () => setState({ sidebarOpen: !state.sidebarOpen }),
    toggleInspector: (force) => setState({ inspectorOpen: force ?? !state.inspectorOpen }),
    setInspector: (inspector, open = true) => setState({ inspector, inspectorOpen: open && inspector !== null }),
    recordQuery: (raw) => {
      const q = raw.trim();
      if (!q) return;
      const next = [q, ...state.recentQueries.filter((x) => x !== q)].slice(0, 10);
      setState({ recentQueries: next });
    },
  };
}
