# Kharta v0.9.0 — Desktop Suite, Motion Design & Cross-Platform Release Plan

## Scope
Deliver an installable, self-contained **Windows (`Setup.exe` + Portable `.exe`)** and **macOS (`.dmg` arm64 + x64 via GitHub Actions)** desktop edition of Kharta, paired with a GPU-accelerated Moroccan-Zellige motion system and animated GitHub repository visuals.

## Phases

1. **Motion & Design System (`@kharta/ui-kit` + Unified Launcher)**
   - Add GPU-only motion tokens (`cubic-bezier` easing curves, `prefers-reduced-motion` compliance, `transform`/`opacity`-only transitions) to `@kharta/ui-kit`.
   - Upgrade [scripts/serve-all.mjs](scripts/serve-all.mjs) launcher into a world-class glassmorphic Moroccan hub: ambient geometric Zellige canvas, cursor-tracking spotlight glow on bento cards, staggered reveal choreography (`<= 480ms`), `Ctrl+K` / `Cmd+K` universal quick-jump command palette across all 6 apps + `/v1/docs` + sample endpoints, live API health heartbeat pulse, and native desktop titlebar integration when hosted inside Electron.
   - Keep CSP strict (`default-src 'self'`), dark scrollbars, and zero external CDN requests.

2. **Native Desktop Shell (`apps/desktop` — Standalone Electron + `electron-builder`)**
   - Standalone `apps/desktop/package.json` (isolated from root workspaces so CI `npm test` stays fast and never pulls Chromium on Linux unit-test jobs).
   - `main.js`: single-instance lock, ephemeral `127.0.0.1:0` embedded Kharta server, frameless custom chrome (`titleBarStyle: 'hiddenInset'` on macOS), animated zero-flash splash screen, system tray menu jumping straight to all 6 apps + API Docs, `Ctrl/Cmd+1..6` shortcuts, graceful server shutdown, and strict security defaults (`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, allowlisted external URLs).
   - `preload.js`: minimal IPC bridge for window controls, maximize state, version/platform metadata, and safe external links.
   - `splash.html`: animated rotating 8-point Moroccan khatam rosette + progress shimmer + zero external assets.
   - `build/icon.png` (1024x1024), `build/icon.ico` (multi-resolution Windows icon), and macOS auto-conversion from `icon.png`.
   - `scripts/prepare-desktop.mjs`: stages a minimal, self-contained `apps/desktop/runtime/` (`extraResources`) containing compiled `packages/*/dist`, `packages/data/data`, `packages/data-intel/data`, all 6 `apps/*`, `scripts/serve-all.mjs`, and real `node_modules/@kharta/*` copies — zero devDeps, zero tests, zero `.git`.

3. **Windows Build & Live Verification**
   - Install `electron` + `electron-builder` inside `apps/desktop/`.
   - Build `Kharta-Setup-0.9.0-x64.exe` (NSIS installer with custom branding, install directory picker, Desktop & Start Menu shortcuts, uninstaller) and `Kharta-Portable-0.9.0.exe`.
   - Launch and visually inspect the real packaged Windows desktop executable (splash -> launcher -> Studio/Zellige/Intel Hub) and run automated checks on `Kharta` runtime server health inside the packaged build.

4. **Animated GitHub Repo Glow-Up & Cross-Platform Release CI**
   - Add `docs/assets/hero-animated.svg` (pure SVG/CSS animated Morocco corridor arcs + geometric khatam motif + crisp typography — zero heavy GIF bloat) and `docs/assets/divider-zellige.svg`.
   - Update `README.md` with animated hero, Download buttons for Windows `Setup.exe` & macOS `.dmg` (GitHub Releases), honest SmartScreen/Gatekeeper notice, and Desktop shortcuts guide.
   - Add `.github/workflows/release.yml` building `windows-latest` (`.exe` NSIS + portable) and `macos-latest` (`arm64` + `x64` `.dmg`) with SHA-256 checksums, attaching artifacts directly to GitHub Releases on `v*` tags or manual dispatch (with optional signing secret hooks).

5. **Publish & Verify**
   - Update `.gitignore` for `apps/desktop/node_modules`, `apps/desktop/runtime`, `apps/desktop/release`.
   - Run full `bun test` + `git status` check + commit & push `v0.9.0`.
   - Tag `v0.9.0`, push tag to trigger `release.yml` for macOS `.dmg` + Windows binaries, and verify release artifacts.

## Constraints
- Never touch verified Morocco boundaries (`packages/data/data/regions.geojson`, `12/12` regions, `35.922°N → 20.770°N`).
- Zero cloud runtime dependencies, zero API keys, CNDP Loi 09-08 safe.
- Do not commit large binaries (`*.exe`, `*.dmg`, `node_modules`) to git history; publish binaries through GitHub Releases.
