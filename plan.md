# Kharta v1.0 — "Studio OS" Design System & Unified Desktop Architecture Plan

> **Why this rebuild exists:** Kharta `v0.9` already has a serious engine (`38` packages, `77` API endpoints, `1,502` communes, `36` MCP tools, `192` passing tests), but its UI feels like **6 separate HTTP web pages glued inside a thin Electron browser strip** — double topbars, heavy gold boxes, rainbow icon tiles, native OS form controls, bright scrollbars, page reloads on every click, and zero shared state.
>
> **`v1.0` replaces the entire presentation layer** with a single, cohesive, keyboard-first desktop application modeled on the craft bar of **Linear, Figma, Raycast, Mapbox Studio, and Cursor** — while keeping 100% of Kharta's offline engine, API, CLI, Python SDK, and verified Morocco boundaries untouched.

---

## 1. Visual Identity & Design System (`packages/design-system`)

### 1.1 Aesthetic Philosophy — "Obsidian Cartography"
- **Quiet chrome, vivid data.** 92% of the UI uses disciplined dark neutral obsidian surfaces so the **Morocco map, Zellige geometry, charts, routes, and Moroccan identifiers** pop naturally.
- **No "crypto-dashboard" borders or rainbow icon boxes.** Replace thick colored outlines with `1px` translucent hairlines (`rgba(255,255,255,0.065)`), crisp 4-step elevation layering, and soft ambient depth.
- **One primary brand accent + one heritage mark:**
  - Primary interactive accent: **Moroccan Emerald** `#10B981` (hover `#34D399`, subtle tint `rgba(16,185,129,0.12)`).
  - Heritage / verified seal accent (sparingly — badges, map verified lock, active star): **Warm Brass** `#C9A962`.
  - Semantic only: Success `#10B981`, Warning `#F59E0B`, Danger `#EF4444`, Info `#38BDF8`.

### 1.2 Surface Elevation & Color Tokens (`tokens.css`)
| Token | Dark (`obsidian`, default) | Light (`atelier`) | Purpose |
| --- | --- | --- | --- |
| `--k-bg-app` | `#08090C` | `#F6F7F9` | Root window frame, canvas backdrop |
| `--k-bg-rail` | `#0C0E13` | `#ECEEF2` | Left navigation rail & bottom status bar |
| `--k-bg-panel` | `#111319` | `#FFFFFF` | Sidebar, inspector, data panels |
| `--k-bg-elevated` | `#171A23` | `#FFFFFF` | Popovers, command palette, menus, tooltips |
| `--k-bg-control` | `#1C202B` | `#F1F3F6` | Inputs, segmented tabs, hover surfaces |
| `--k-border` | `rgba(255,255,255,0.065)` | `rgba(15,23,42,0.08)` | Default structural hairline |
| `--k-border-strong` | `rgba(255,255,255,0.13)` | `rgba(15,23,42,0.15)` | Focused/active controls, split dividers |
| `--k-text-1` | `#F2F4F8` | `#0F172A` | Primary text (contrast ≥ 13:1) |
| `--k-text-2` | `#9CA3B4` | `#475569` | Secondary labels & metadata (≥ 5.8:1) |
| `--k-text-3` | `#646C7E` | `#64748B` | Hints, kbd shortcuts, muted icons |
| `--k-accent` | `#10B981` | `#059669` | Primary CTA, active nav bar, focus rings |
| `--k-brass` | `#C9A962` | `#9A7424` | Verified seal & heritage Zellige highlights |

### 1.3 Typography (100% Offline, Crisp Multilingual)
- **Bundled local variable fonts** (zero CDN):
  - UI Sans: `Inter` (weights `400, 500, 600, 700`) with `letter-spacing: -0.011em`, headings `-0.024em`.
  - Monospace (IDs, coordinates, SQL, JSON, KPIs): `JetBrains Mono` (`400, 500, 600`).
  - Arabic / Tifinagh fallback stack: `"Noto Sans Arabic", "Noto Sans Tifinagh", "Segoe UI", Tahoma`.
- **Mandatory `font-variant-numeric: tabular-nums`** on every KPI, table cell, price, toll, tax bracket, coordinate, and timer so numbers align vertically and never jitter during updates.
- **Type Scale (`4px` grid):** `11px` micro/status · `12px` metadata · `13px` UI control/table · `14px` body · `16px` panel title · `20px` view title · `28px` hero KPI.

### 1.4 Component Library (`packages/design-system`)
Custom-built, zero-dependency, accessible, **identical across Windows & macOS** (zero raw native `<select>` or bright scrollbars!):
- `CommandPalette` (`Ctrl/Cmd+K`) — fuzzy searches views, 12 regions, 75 provinces, 1,502 communes, identifiers (`0661...`, `12345-أ-26`, `BE123456`, `007`), and 77 API endpoints in `< 2ms`.
- `SidebarRail` + `ResizableSplitPane` — smooth drag handle between sidebar, workspace canvas, and right inspector.
- `DataTable` — virtualized rows (handles 1,503 communes at 60 FPS), sticky hairline header, sort arrows, inline search, density toggle (`compact / normal`), row selection synced to Inspector!
- `Select`, `SegmentedControl`, `Slider`, `ToggleSwitch`, `Input` (with BiDi `<bdi dir="ltr">` plate preview overlay), `Badge`, `Tooltip`, `ContextMenu`, `Modal`, `Drawer`.
- `Skeleton` loaders & `EmptyState` cards with actionable one-click samples.
- `ToastStack` — bottom-right, swipe/click dismiss, progress hairline, action buttons (`Copy`, `Open in Map`, `Undo`).
- `KpiTile` — crisp hairline metric cell with delta pill and sparkline slot.
- `Scrollbar` — globally themed `color-scheme: dark` / `light`, `6px` subtle rounded thumb everywhere.

### 1.5 Motion Language (GPU-Only, Quiet & Snappy)
- Easing: `--k-ease-out: cubic-bezier(0.16, 1, 0.3, 1)` (entrances), `--k-ease-micro: cubic-bezier(0.2, 0, 0, 1)` (presses).
- Durations: `90ms` press feedback (`scale(0.98)`) · `140ms` hover/tab indicator · `180ms` view crossfade (`opacity` + `translateY(4px)`) · `220ms` drawer/palette (`scale(0.985)` + `opacity`).
- **Sliding active pill/indicator** (`transform: translateY/X`) on Sidebar Rail and Segmented Tabs.
- **Zero spinning background gimmicks inside work views.** Reserve subtle ambient geometry strictly for the `Splash` and `Home / Welcome` empty state.
- Full `@media (prefers-reduced-motion: reduce)` compliance globally.

---

## 2. Unified Application Shell Architecture (`apps/shell` — Single-Page Desktop OS)

### 2.1 Before vs. After
- **Before (`v0.9`):** `BaseWindow` → separate `shell.html` strip (`42px`) + separate `WebContentsView` loading 6 disconnected multi-page HTML sites with full page reloads, inconsistent headers, duplicated CSS, and zero shared state.
- **After (`v1.0`):** **ONE unified Chromium app (`apps/shell`)** with **native single-row integrated titlebar**, persistent workspace shell, keep-alive view router, and typed cross-module store.

### 2.2 Desktop Layout Grid
```
┌──────────────────────────────────────────────────────────────────────┐
│ [۞ Kharta]  Studio / Casablanca-Settat   [🔍 Search or Ctrl+K...]  [_][□][×] │  44px integrated titlebar (drag)
├────┬───────────────────────────────────────────────────┬─────────────┤
│ ◈  │                                                   │ Inspector   │
│ ⌖  │                                                   │ (320px,     │
│ ⌕  │           Active Workspace Canvas                 │ collapsible │
│ ⇄  │       (Full-bleed Map / Split Lab / CAD /         │ Ctrl+I)     │
│ ▤  │         Virtualized Atlas / API Console)          │             │
│ ▦  │                                                   │ Contextual  │
│ ✦  │                                                   │ details,    │
│ ⌘  │                                                   │ actions &   │
│────│                                                   │ JSON/Export │
│ ⚙  │                                                   │             │
├────┴───────────────────────────────────────────────────┴─────────────┤
│ ● Offline · 12/75/1,502 · 33.573°N 7.590°W · 1.2ms · v1.0.0   ⌘K Help│  26px status bar
└──────────────────────────────────────────────────────────────────────┘
 56px icon rail (expands to 220px via Ctrl+B)
```

### 2.3 Persistent Shared State & Cross-Workspace Actions (`packages/shell-core`)
A tiny (`~150 LOC`), zero-dependency reactive store (`subscribe / dispatch / select`) connecting EVERY view:
- `activeView`: `"home" | "studio" | "intel" | "mobility" | "fiscal" | "explorer" | "zellige" | "api" | "settings"`
- `selectedPlace`: `{ regionCode?, provinceCode?, communeCode?, label, lon?, lat? }`
- `theme`: `"obsidian" | "atelier"` (persisted, instantly syncs maps, charts, SVG exports & titlebar overlay!)
- `locale`: `"fr" | "en" | "ar"` + map script `"fr+ar" | "fr" | "ar" | "zgh"`
- `sidebarOpen`, `inspectorOpen`, `recentQueries[]`, `pinnedItems[]`
- **Cross-app magic (impossible before!):**
  - Decode plate `12345-أ-26` in **Intel Hub** → click **"Open in Map"** → **Studio** flies smoothly to Marrakech (`0ms` reload!).
  - Click **Dakhla** on the map → Inspector shows one-click actions: **"Route from Casablanca" (Mobility)**, **"Solar PV Yield" (Fiscal)**, **"RGPH 2024 Profile" (Explorer)**.
  - **Keep-Alive WebGL2 canvas:** switching Studio → Fiscal → Studio preserves camera position, selected region, loaded CSV, and 3D zoom instantaneously!

### 2.4 Keyboard-First Productivity Map
- `Ctrl/Cmd + K` — Universal Omni-Command Palette (search places, IDs, views, actions, API routes)
- `Ctrl/Cmd + 1..8` — Jump straight to view (`1` Home, `2` Studio, `3` Intel, `4` Mobility, `5` Fiscal, `6` Explorer, `7` Zellige, `8` API Console)
- `Ctrl/Cmd + B` — Toggle sidebar expand/collapse
- `Ctrl/Cmd + I` — Toggle contextual right Inspector
- `Ctrl/Cmd + Shift + L` — Toggle Obsidian ↔ Atelier Light theme
- `Esc` — Close palette / modal / clear selection
- `Ctrl/Cmd + /` — Keyboard shortcuts cheat sheet

---

## 3. View-by-View Redesign Blueprint

| View | Layout & Craft Upgrade |
| --- | --- |
| **Home (Workspace Launchpad)** | Calm editorial workspace hub (not a boxy marketing landing page!): live greeting/quick search bar, compact recent items & pinned regions, clean 6-app hairline bento cards with subtle hover border illumination, live dataset health row, and "Quick Recipes" (e.g., *Map a CSV*, *Decode Plate*, *Compute LF 2026 Payroll*, *Route Tanger → Dakhla*). |
| **Map Studio** | **Full-bleed canvas** (zero wasted margin!). Left collapsible layer/data drawer (Regions / Provinces / Choropleth metric / CSV dropzone / Theme / Script). Floating bottom pill toolbar (`2D/3D`, `Fit`, `Zoom`, `Measure`, `Arcs`). Right Inspector shows selected territory KPIs, RGPH mini-sparkline, economy bars, and cross-app buttons. |
| **Intel Hub** | **Master-detail split** (like Raycast / Linear Issues): instant Omni-Search bar at top, structured clean list of detected cards on left (telecom badge, bank logo monogram, realistic styled Moroccan license plate `12345 \| أ \| 26`, CNDP shield), full inspectable dossier + CNDP redacted preview + Copy/Export actions on right. Text Scanner, Batch CSV, Registries (24 tables), and SLA live as clean segmented sub-views with custom dark table & inline sorting. |
| **Mobility Lab** | **Map-first split:** interactive corridor & hub SVG/WebGL map occupying 60% width on left, clean route composer + comparison cards (`Fastest` / `Cheapest` / `Lowest CO2` with crisp mode chips: Al Boraq / ONCF / ADM / Air / Ferry) on right. Bottom/tabbed timeline showing leg-by-leg stops, toll booths, and carbon bar. Isochrone ring slider & K-Hub optimizer animate directly on the map. |
| **Fiscal Lab** | **Clean financial workbench** (Stripe / Mercury caliber): left compact parameter rail (sliders + synced numeric inputs, CGI `2024/2025/2026` segmented switch, Gross↔Net toggle), center executive summary KPI row + crisp SVG donut/bar charts + comparison callout (`+X MAD/mo vs LF 2024`), right live Bulletin de Paie preview drawer with instant Print/HTML download (`sandbox=""`). Clean tabs for Payroll, AE/IS, Real Estate/TPI, Solar PV. |
| **RGPH Explorer** | **Linear/Airtable-grade data grid:** virtualized table smoothly scrolling all `1,503` communes at 60 FPS, multi-filter chips (Region / Urban-Rural / Sort), pin-to-compare bar (select 2 regions → instant side-by-side Radar + Lorenz Gini `0.396` drawer), one-click CSV/JSON export. |
| **Zellige CAD** | **Figma-inspired canvas:** dark dot-grid infinite viewport centering the crisp vector rosette, slim left layer/heritage preset panel, right Figma-style Properties Inspector (Fold `6/8/10/12/16`, Angle, Valley Ratio, Mortar, Grid, Radius, Rotation with scrubbable sliders), floating bottom export bar (`SVG`, `CSS`, `DXF`, `OBJ`, `GLSL` code drawer). |
| **API Console** | **Postman / Scalar-tier offline OpenAPI 3.1 explorer:** grouped sidebar (`Tax`, `Transport`, `Darija`, `Geo-Sim`, `Open-Data`, `Directory`, `Standards`, `Core`), live request builder with editable query/JSON body, syntax-highlighted response viewer, HTTP status badge, latency (`ms`), `Copy cURL`, `Copy Fetch`, and live `Try Request` button. |
| **Settings & Diagnostics** | Global theme (`Obsidian / Atelier`), language/script defaults, font scale, local server status & port, RAM usage, dataset checksums (`regions.geojson` strict audit badge!), keyboard shortcut map, privacy audit guarantee, and About/Version info. |

---

## 4. Electron Native Integration Upgrade (`apps/desktop`)
- **Single integrated titlebar:** Drop the detached `shell.html` + dual `WebContentsView` split! Render `apps/shell` directly inside a single `BrowserWindow` with `titleBarStyle: 'hidden'` + theme-synced `titleBarOverlay` (Windows) and `hiddenInset` (macOS).
- **Window state persistence:** Save/restore `width`, `height`, `x`, `y`, and `isMaximized` cleanly to `app.getPath("userData")/window-state.json` (clamped safely to active display `workAreaSize`).
- **Real desktop polish:**
  - Keep `vendor-kharta → runtime/node_modules/@kharta` packaging + post-build existence assertion (proven fix from `v0.9.1`).
  - Zero-flash splash fading smoothly out over `200ms` once the single shell mounts.
  - System tray menu jumping straight to any view via IPC (`shell:navigate`).
  - Live theme sync IPC (`shell:set-theme`) updating Windows titlebar overlay color `#0C0E13` ↔ `#ECEEF2` instantaneously!
  - Native `kharta://` deep-link readiness + About panel.
  - Keep `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, strict CSP, and allowlisted external hosts.

---

## 5. Phased Implementation Roadmap (Clean, Zero-Risk Migration)

| Phase | Deliverable | Exit Gate |
| --- | --- | --- |
| **Phase 1 — Foundation** | Create `packages/design-system` (`tokens.css`, `base.css`, `components.ts`, `palette.ts`, bundled offline `Inter` + `JetBrains Mono` woff2 or system fallbacks) + `packages/shell-core` (typed reactive store, router, keyboard manager, event bus). | Typecheck + unit tests pass; tokens verified in both `Obsidian` and `Atelier` themes. |
| **Phase 2 — Unified Shell (`apps/shell`)** | Build single-page app frame: integrated `44px` draggable titlebar, collapsible `56px↔220px` rail, `Ctrl+K` Omni-Command Palette, dockable `320px` right Inspector, `26px` live status bar, Home launchpad, Settings & Diagnostics view. | Zero white scrollbars, `< 180ms` view switch, full keyboard navigation, `prefers-reduced-motion` clean. |
| **Phase 3 — Flagship Views (Studio, Intel, Mobility)** | Mount **Map Studio** (full-bleed keep-alive WebGL2 canvas + floating controls), **Intel Hub** (master-detail split + stylized plate card + virtualized registries), and **Mobility Lab** (map-first route composer + K-Hub optimizer) inside `apps/shell`. | Cross-view jumps work instantaneously (`Intel -> Studio -> Mobility`) with zero reloads. |
| **Phase 4 — Workbench Views (Fiscal, Explorer, Zellige, API)** | Mount **Fiscal Lab** (Stripe-grade financial UI + sandboxed payslip drawer), **RGPH Explorer** (virtualized 1,503-commune grid), **Zellige CAD** (Figma-style properties panel + dot-grid canvas), and **API Console** (Scalar-grade OpenAPI 3.1 runner). | All `77` API routes testable inline; all `192+` Bun tests green. |
| **Phase 5 — Electron Single-Window Integration** | Upgrade `apps/desktop/main.js` to load `apps/shell` natively (single `BrowserWindow`, persisted bounds, live titlebar theme sync, tray IPC). Keep legacy standalone `/studio/`, `/intel-hub/` routes working in `serve-all.mjs` for backward compatibility. | Build `Kharta-Setup-1.0.0-x64.exe` + verify isolated install outside repo (`%TEMP%` / `AppData\Local\Programs\Kharta`). |
| **Phase 6 — Visual Audit, Docs & `v1.0.0` Release** | Capture crisp `1440×900` dark & light screenshots of every redesigned view, update `README.md` with new gallery + animated hero + `v1.0.0` downloads, run full strict territory audit + tests, push tag `v1.0.0`, verify green Windows + macOS GitHub Release! | All CI workflows green, all screenshots inspected visually, zero console/layout defects. |

---

## 6. Hard Quality Gates (Non-Negotiable)
1. **Zero territory drift:** `packages/data/data/regions.geojson` untouched (`12/12` regions, `35.922°N → 20.770°N`, strict audit `0 errors`).
2. **Zero external runtime calls:** bundled fonts/icons/styles only; strict CSP; CNDP Loi 09-08 safe.
3. **Zero broken visual polish:** no bright default scrollbars, no raw unstyled `<select>`, no double topbars, no clipping at `1280×720` or `1440×900` or `144 DPI (1.5×)`.
4. **Performance budget:** cold launch `< 2.5s`, view switch `< 16ms` (DOM toggle / keep-alive), `Ctrl+K` fuzzy filter `< 2ms`, RAM `< 220 MB` in Electron including WebGL2.
5. **Test parity:** existing `192` Bun tests + `28` Pytest stay green + new shell/store/component/palette tests.
6. **Clean packaging:** automated check verifying `runtime/node_modules/@kharta/core/dist/index.js` + isolated non-repo install smoke test before every release.
